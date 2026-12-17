import test from "node:test";
import assert from "node:assert/strict";
import { createCloudSave, readSave } from "../src/systems/cloudSave.js";

const payload = xp => JSON.stringify({
  version: 3, characters: { knight: { xp }, wizard: {}, ranger: {}, sentinel: {} },
  exploration: { drops: [], mount: null }
});
const record = revision => ({ revision, payload: payload(revision), updatedAt: revision });
const tick = () => new Promise(resolve => setImmediate(resolve));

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

test("offline changes wait for the remote checkpoint, then coalesce behind a single pending write", async () => {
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
  writes[0].resolve();
  await tick();
  assert.equal(writes[1].revision, 3);
  assert.equal(writes[1].data, payload(4));
  writes[1].resolve();
  await tick();
  assert.equal(sync.status(), "synced");
  assert.equal(stored.at(-1).dirty, false);
  assert.deepEqual(readSave(stored.at(-1)).exploration, { drops: [], mount: null });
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
