import test from "node:test";
import assert from "node:assert/strict";
import { createCloudSave, readSave } from "../src/systems/cloudSave.js";

const payload = xp => JSON.stringify({
  version: 3, characters: { knight: { xp }, wizard: {}, ranger: {}, sentinel: {} },
  exploration: { drops: [], mount: null }
});
const record = revision => ({ revision, payload: payload(revision), updatedAt: revision });
const deleted = revision => ({ revision, updatedAt: revision, deleted: true });
const tick = () => new Promise(resolve => setImmediate(resolve));

function mockClock(t) {
  t.mock.timers.enable({ apis: ["Date", "setTimeout"] });
  t.mock.method(performance, "now", () => Date.now());
  return t.mock.timers;
}

function setup(initial = record(1)) {
  const stored = [], applied = [], writes = [];
  let playing = false;
  const sync = createCloudSave({ initial, store: r => stored.push(r), notify() {},
    apply: save => applied.push(save), canApply: () => !playing });
  const send = (revision, data) => new Promise((resolve,reject) => {
    writes.push({ revision, data, resolve, reject });
    sync.receive({ revision, payload: data, updatedAt: Date.now() });
  });
  return { sync, stored, applied, writes, send, play: value => { playing = value; } };
}

test("offline changes wait for the remote checkpoint, then coalesce behind a single pending write", async t => {
  const clock = mockClock(t);
  const { sync, stored, writes, send } = setup();
  sync.save(payload(2));
  assert.equal(stored.at(-1).dirty, true);
  sync.connect(send);
  assert.equal(writes.length, 0);
  sync.receive(record(1));
  assert.equal(sync.status(), "saving");
  sync.save(payload(3));
  sync.save(payload(4));
  assert.equal(writes.length, 1);
  clock.tick(15_000);
  writes[0].resolve();
  await tick();
  assert.equal(sync.status(), "pending");
  clock.tick(44_999);
  assert.equal(writes.length, 1);
  clock.tick(1);
  assert.equal(writes[1].revision, 3);
  assert.equal(writes[1].data, payload(4));
  writes[1].resolve();
  await tick();
  assert.equal(sync.status(), "synced");
  assert.equal(stored.at(-1).dirty, false);
  assert.deepEqual(readSave(stored.at(-1)).exploration, { drops: [], mount: null });
});

test("frequent saves persist locally and upload only the latest progress each minute", async t => {
  const clock = mockClock(t);
  const { sync, stored, writes, send } = setup();
  sync.connect(send);
  sync.receive(record(1));
  sync.save(payload(2));
  writes[0].resolve();
  await tick();

  for (let i = 1; i <= 14; i++) {
    clock.tick(4_000);
    sync.save(payload(2 + i));
    assert.equal(stored.at(-1).payload, payload(2 + i));
    assert.equal(stored.at(-1).dirty, true);
    assert.equal(writes.length, 1);
  }
  clock.tick(3_999);
  sync.save(payload(17));
  assert.equal(sync.status(), "pending");
  clock.tick(1);
  assert.equal(writes.length, 2);
  assert.equal(writes[1].data, payload(17));
  writes[1].resolve();
  await tick();

  sync.save(payload(18));
  clock.tick(59_999);
  assert.equal(writes.length, 2);
  clock.tick(1);
  assert.equal(writes[2].data, payload(18));
  writes[2].resolve();
  await tick();
  assert.equal(sync.status(), "synced");
  clock.tick(180_000);
  assert.equal(writes.length, 3);
});

test("reconnecting keeps the deadline and uploads overdue local changes once", async t => {
  const clock = mockClock(t);
  const { sync, writes, send } = setup();
  sync.connect(send);
  sync.receive(record(1));
  sync.save(payload(2));
  writes[0].resolve();
  await tick();
  sync.save(payload(3));
  sync.disconnect();
  clock.tick(20_000);
  sync.connect(send);
  assert.equal(writes.length, 1);
  sync.disconnect();
  sync.save(payload(4));
  clock.tick(50_000);
  assert.equal(writes.length, 1);
  sync.connect(send);
  assert.equal(writes.length, 2);
  assert.equal(writes[1].data, payload(4));
});

test("a queued upload cannot overwrite another device or survive sign-out", async t => {
  const clock = mockClock(t);
  const { sync, writes, send } = setup();
  sync.connect(send);
  sync.receive(record(1));
  sync.save(payload(2));
  writes[0].resolve();
  await tick();
  sync.save(payload(7));
  sync.receive(record(3));
  clock.tick(60_000);
  assert.equal(sync.status(), "conflict");
  assert.equal(writes.length, 1);
  sync.resolve(false);
  sync.save(payload(8));
  writes[1].resolve();
  await tick();
  sync.save(payload(9));
  sync.stop();
  clock.tick(60_000);
  assert.equal(writes.length, 2);
  assert.equal(sync.local.dirty, true);

  const resumed = setup(sync.local);
  resumed.sync.connect(resumed.send);
  assert.equal(resumed.writes.length, 0);
  resumed.sync.receive(sync.remote);
  assert.equal(resumed.writes.length, 1);
  assert.equal(resumed.writes[0].data, payload(9));
  resumed.writes[0].resolve();
  await tick();
  assert.equal(resumed.sync.status(), "synced");
});

test("new progress loads in the menu and never swaps characters during a run", () => {
  const { sync, applied, send, play } = setup();
  sync.connect(send);
  play(true);
  sync.receive(record(2));
  assert.equal(applied.length, 0);
  play(false);
  sync.reconcile();
  assert.equal(applied[0].characters.knight.xp, 2);
  assert.equal(sync.local.revision, 2);
});

test("cloud wins only by choice after offline play, even on reload", () => {
  const { sync, applied, writes, send } = setup({ ...record(1), payload: payload(7), dirty: true });
  sync.receive(record(2));
  sync.connect(send);
  assert.equal(sync.status(), "conflict");
  assert.equal(writes.length, 0);
  assert.equal(applied.length, 0);
  sync.resolve(false);
  assert.equal(sync.status(), "synced");
  assert.equal(applied[0].characters.knight.xp, 2);
});

test("concurrent denial offers a choice and a device win advances the new revision", async () => {
  const { sync, writes, send } = setup();
  sync.connect(send);
  sync.receive(record(1));
  sync.save(payload(8));
  sync.receive(record(2));
  writes[0].reject();
  await tick();
  assert.equal(sync.status(), "conflict");
  sync.resolve(true);
  assert.equal(writes[1].revision, 3);
  assert.equal(writes[1].data, payload(8));
  writes[1].resolve();
  await tick();
  assert.equal(sync.local.dirty, false);
});

test("an acknowledged upload after tab close does not prompt or upload twice", () => {
  const { sync, writes, send } = setup({ ...record(1), payload: payload(2), dirty: true });
  sync.receive(record(2));
  sync.connect(send);
  assert.equal(sync.status(), "synced");
  assert.equal(writes.length, 0);
});

test("missing, damaged and newer-format records cannot erase a known journey", () => {
  for (const remote of [null, {revision: 2, payload: "{"}, {revision: 2, payload: '{"version":4}'}]) {
    const { sync, applied, writes, send } = setup();
    sync.receive(remote);
    sync.connect(send);
    sync.save(payload(3));
    assert.equal(sync.status(), "error");
    assert.equal(writes.length, 0);
    assert.equal(applied.length, 0);
  }
});

test("idle autosaves do not spend a new revision on the clock alone", () => {
  const { sync, writes, send } = setup();
  sync.connect(send);
  sync.receive(record(1));
  const data = {...readSave(record(1)), activeGame: { updatedAt: 100 } };
  sync.save(JSON.stringify(data));
  data.activeGame.updatedAt = 200;
  sync.save(JSON.stringify(data));
  assert.equal(sync.local.payload, writes[0].data);
});

test("Save to cloud sends the newest checkpoint now and restarts the minute", async t => {
  const clock = mockClock(t);
  const { sync, writes, send } = setup();
  sync.connect(send);
  sync.receive(record(1));
  sync.save(payload(2));
  writes[0].resolve();
  await tick();
  clock.tick(5000);
  sync.save(payload(3));
  sync.save(payload(4));
  sync.saveNow();
  sync.saveNow();
  assert.equal(writes.length, 2);
  assert.equal(writes[1].data, payload(4));
  assert.equal(sync.status(), "saving");
  writes[1].resolve();
  await tick();
  assert.equal(sync.status(), "synced");
  sync.saveNow();
  sync.save(payload(5));
  clock.tick(59999);
  assert.equal(writes.length, 2);
  clock.tick(1);
  assert.equal(writes.length, 3);
});

test("a manual save behind an active upload waits for its revision", async t => {
  mockClock(t);
  const { sync, writes, send } = setup();
  sync.connect(send);
  sync.receive(record(1));
  sync.save(payload(2));
  sync.save(payload(3));
  sync.saveNow();
  assert.equal(writes.length, 1);
  writes[0].resolve();
  await tick();
  assert.equal(writes[1].revision, 3);
  assert.equal(writes[1].data, payload(3));
  writes[1].resolve();
  await tick();
  assert.equal(sync.status(), "synced");
});

test("manual saves respect offline state and unresolved device conflicts", async t => {
  mockClock(t);
  const { sync, writes, send } = setup();
  sync.connect(send);
  sync.receive(record(1));
  sync.save(payload(2));
  writes[0].resolve();
  await tick();
  sync.disconnect();
  sync.save(payload(4));
  sync.saveNow();
  assert.equal(sync.status(), "offline");
  sync.receive(record(3));
  sync.connect(send);
  sync.saveNow();
  assert.equal(sync.status(), "conflict");
  assert.equal(writes.length, 1);
  assert.equal(sync.local.dirty, true);
});

test("only an exact revisioned deletion record represents an empty cloud slot", () => {
  const tombstone = deleted(2);
  assert.equal(readSave(tombstone), null);
  for (const override of [
    { revision: 0 }, { revision: 2.5 }, { updatedAt: null }, { deleted: false },
    { payload: payload(1) }, { extra: true }
  ]) {
    assert.throws(() => readSave({ ...tombstone, ...override }), /Invalid save/);
  }
});

test("a deleted slot cannot revive stale offline progress and can hold a new journey", async () => {
  const { sync, applied, stored, writes, send, play } = setup({ ...record(1), payload: payload(7), dirty: true });
  play(true);
  sync.connect(send);
  sync.receive(deleted(2));
  assert.equal(sync.status(), "deleted");
  assert.equal(sync.hasPendingDeletion(), true);
  assert.deepEqual(stored.at(-1), deleted(2));
  sync.save(payload(8));
  sync.saveNow();
  sync.resolve(true);
  assert.equal(writes.length, 0);
  assert.equal(applied.length, 0);

  play(false);
  sync.reconcile();
  assert.equal(sync.hasPendingDeletion(), false);
  assert.equal(sync.status(), "synced");
  assert.deepEqual(applied, [null]);
  assert.deepEqual(sync.local, deleted(2));
  sync.save(payload(9));
  assert.equal(writes[0].revision, 3);
  assert.equal(writes[0].data, payload(9));
  writes[0].resolve();
  await tick();
  assert.equal(sync.status(), "synced");
  assert.equal(Object.hasOwn(sync.local, "deleted"), false);
});

test("an in-flight save cannot restore deleted progress after another device reuses the slot", async () => {
  const { sync, stored, applied, writes, send, play } = setup();
  sync.connect(send);
  sync.receive(record(1));
  play(true);
  sync.save(payload(8));
  assert.equal(writes[0].revision, 2);
  sync.receive(deleted(3));
  sync.receive(record(4));
  assert.equal(sync.hasPendingDeletion(), true);
  assert.equal(!!sync.hasConflict(), false);
  play(false);
  sync.resolve(true);
  assert.equal(applied.length, 0);
  sync.reconcile();
  assert.equal(applied[0].characters.knight.xp, 4);
  writes[0].resolve();
  await tick();
  assert.equal(writes.length, 1);
  assert.equal(sync.status(), "synced");
  assert.equal(sync.local.revision, 4);
  assert.equal(stored.at(-1).payload, payload(4));
});
