import test from "node:test";
import assert from "node:assert/strict";
import { createRoomConnection } from "../src/systems/roomConnection.js";

const code = "0123";
const room = "coop/" + code;
const settle = () => new Promise(resolve => setImmediate(resolve));
const welcome = targetId => ({ kind: "welcome", targetId, state: { name: "Host" } });

// Share Firebase-shaped snapshots across isolated connections. Rules and
// real anonymous tokens are exercised separately in database.rules.mjs.
function setup(t) {
  const tree = {}, watches = new Set(), clients = [];
  let now = 0;
  const timers = new Set();
  function schedule(callback, ms, repeat) {
    const task = { callback, at: now + ms, interval: repeat ? ms : 0 };
    timers.add(task);
    return task;
  }
  const clock = {
    setTimeout: (cb, ms) => schedule(cb, ms, false),
    setInterval: (cb, ms) => schedule(cb, ms, true),
    clearTimeout: task => timers.delete(task),
    clearInterval: task => timers.delete(task)
  };
  async function advance(ms) {
    const until = now + ms;
    while (timers.size) {
      const next = [...timers].sort((a,b) => a.at - b.at)[0];
      if (next.at > until) break;
      now = next.at;
      if (next.interval) next.at += next.interval;
      else timers.delete(next);
      next.callback();
      await settle();
    }
    now = until;
  }
  const read = path => path.split("/").reduce((node, key) => node?.[key], tree) ?? null;
  function snapshot({ db, path }) {
    const value = path === ".info/connected" ? db.connected : structuredClone(read(path));
    return { val: () => value, exists: () => value !== null };
  }
  function notify(watch) {
    const snap = snapshot(watch);
    queueMicrotask(() => {
      if (watches.has(watch)) watch.listener(snap);
    });
  }
  function apply(updates) {
    for (const [path, value] of Object.entries(updates)) {
      const keys = path.split("/"), leaf = keys.pop();
      const node = keys.reduce((parent, key) => parent[key] ??= {}, tree);
      if (value !== null) node[leaf] = structuredClone(value);
      else {
        delete node[leaf];
        while (keys.length && !Object.keys(read(keys.join("/"))).length) {
          const key = keys.pop();
          delete (keys.length ? read(keys.join("/")) : tree)[key];
        }
      }
    }
    for (const watch of watches) {
      if (Object.keys(updates).some(path => path === watch.path
          || path.startsWith(watch.path + "/") || watch.path.startsWith(path + "/"))) notify(watch);
    }
  }
  const sdk = {
    ref: (db, path) => ({ db, path }),
    get: async ref => snapshot(ref),
    serverTimestamp: () => Date.now(),
    async set({ path }, value) { apply({ [path]: value }); },
    async remove({ path }) { apply({ [path]: null }); },
    async update({ path }, updates) {
      apply(Object.fromEntries(Object.entries(updates).map(([key, value]) => [path + "/" + key, value])));
    },
    onValue(ref, listener) {
      const watch = { ...ref, listener };
      watches.add(watch);
      notify(watch);
      return () => watches.delete(watch);
    },
    onDisconnect({ db, path }) {
      return {
        async remove() { db.removals.add(path); },
        async cancel() { db.removals.delete(path); }
      };
    }
  };

  async function player(uid) {
    const db = { connected: true, removals: new Set() };
    const peer = {
      uid, ready: 0, statuses: [], messages: [], leaves: [], links: [], db,
      publish(body) { peer.client.publish(JSON.stringify({ id: uid, ...body })); },
      connected(value) {
        db.connected = value;
        for (const watch of watches) if (watch.db === db && watch.path === ".info/connected") notify(watch);
        if (!value) {
          for (const path of db.removals) apply({ [path]: null });
          db.removals.clear();
        }
      }
    };
    peer.client = createRoomConnection({
      service: { uid, db, sdk }, code, clock, host: uid === "host",
      hello: () => JSON.stringify({ id: uid, kind: "hello", state: { name: uid } }),
      onReady: () => peer.ready++,
      onStatus: (text, canRetry = false) => peer.statuses.push({ text, canRetry }),
      onMessage: message => peer.messages.push(message),
      onLeave: id => peer.leaves.push(id),
      onRoute: () => {},
      createLink({ onData, onChange, signal }) {
        const link = {
          open: false, congested: false, sent: [], onData, signal,
          start() {}, accept(packet) { link.receivedSignal = packet; },
          connect(value) { link.open = value; onChange(value); },
          send(raw, transient) {
            if (!link.open || (transient && link.congested)) return false;
            link.sent.push({ raw, transient });
            queueMicrotask(() => link.other.onData(raw));
            return true;
          },
          close() { link.closed = true; link.open = false; }
        };
        peer.links.push(link);
        return link;
      }
    });
    clients.push(peer.client);
    peer.client.start();
    await settle();
    return peer;
  }

  async function play() {
    const host = await player("host"), guest = await player("guest");
    host.publish(welcome("guest"));
    await settle();
    assert.equal(guest.ready, 1);
    return { host, guest };
  }

  t.after(async () => {
    for (const client of clients.reverse()) client.end();
    await settle();
  });
  return { player, play, watches, read, apply, sdk, advance, timers };
}

test("joining waits for a live welcome targeted at this membership", async t => {
  const { player, read, apply } = setup(t);
  const host = await player("host");
  assert.equal(host.ready, 1);
  assert.equal(read(room + "/host"), "host");
  assert.ok(host.db.removals.has(room));
  const guest = await player("guest");
  assert.equal(guest.ready, 0);
  const { nonce } = JSON.parse(read(room + "/members/guest"));
  assert.ok(guest.db.removals.has(room + "/members/guest"));
  assert.equal(host.messages[0].kind, "hello");
  assert.equal(host.messages[0].id, "guest");
  const mailbox = room + "/links/guest/toGuest/event";
  for (const [key, body] of [
    ["old", welcome("guest")],
    [nonce, welcome("someone-else")],
    [nonce, { kind: "welcome", targetId: "guest" }],
    [nonce, { kind: "state", state: {} }]
  ]) {
    apply({ [mailbox]: JSON.stringify({ nonce: key, seq: 1, body: { ...body, id: "host" } }) });
    await settle();
    assert.equal(guest.ready, 0);
  }
  host.publish(welcome("guest"));
  await settle();
  assert.equal(guest.ready, 1);
  assert.equal(guest.messages.at(-1).kind, "welcome");
});

test("the host binds incoming actions to the member and ignores stale or malformed frames", async t => {
  const { play, read, apply } = setup(t);
  const { host, guest } = await play();
  const path = room + "/links/guest/toHost/frame";
  guest.publish({ kind: "state", state: { x: 9 } });
  await settle();
  const frame = JSON.parse(read(path));
  assert.equal(host.messages.at(-1).state.x, 9);
  const count = host.messages.length;
  for (const invalid of ["{", JSON.stringify({ ...frame, nonce: "old" }), JSON.stringify(frame)]) {
    apply({ [path]: invalid });
    await settle();
  }
  for (const state of [{ x: "invalid" }, { character: "other" }, { passage: { kind: "warp" } }]) {
    guest.publish({ kind: "state", state });
    await settle();
  }
  assert.equal(host.messages.length, count);
  guest.publish({ kind: "action", action: "bash" });
  await settle();
  assert.equal(host.messages.at(-1).action, "bash");
  const event = room + "/links/guest/toHost/event";
  const packet = JSON.parse(read(event));
  const forged = { kind: "action", id: "host", action: "slash", state: { id: "witness" } };
  apply({ [event]: JSON.stringify({ ...packet, seq: packet.seq + 1, body: forged }) });
  await settle();
  assert.equal(host.messages.at(-1).action, "slash");
  assert.equal(host.messages.at(-1).id, "guest");
  assert.equal(host.messages.at(-1).state.id, "guest");
  const reward = { kind: "enemyReward", id: "host", xp: 500 };
  guest.publish(reward);
  guest.publish({ kind: "state", state: {}, recent: [reward, forged] });
  await settle();
  assert.ok(!host.messages.some(message => message.kind === "enemyReward"));
  assert.deepEqual(host.messages.at(-1).recent.map(event => event.kind), ["action"]);
});

test("only a bounded seal request travels from a guest to the host, including retries", async t => {
  const {play} = setup(t);
  const {host,guest} = await play();
  const seal = {kind:"delveSeal",site:"rimehornSanctum",index:1};
  const forged = {...seal,index:3};
  const before = host.messages.length;
  guest.publish(forged);
  await settle();
  assert.equal(host.messages.length,before);
  guest.publish(seal);
  await settle();
  assert.equal(host.messages.at(-1).id,"guest");
  assert.equal(host.messages.at(-1).site,seal.site);
  guest.publish({kind:"state",state:{},recent:[forged,seal]});
  await settle();
  assert.deepEqual(host.messages.at(-1).recent,[seal]);
});

test("the host relays movement and chat with the original sender across guests", async t => {
  const { player, play } = setup(t);
  const { host, guest } = await play();
  const witness = await player("witness");
  host.publish(welcome("witness"));
  await settle();
  assert.equal(witness.ready, 1);
  guest.publish({ kind: "state", state: { x: 5 } });
  guest.publish({ kind: "chat", text: "North gate" });
  await settle();
  host.publish({ kind: "state", state: { x: 7 } });
  await settle();
  const positions = witness.messages.filter(message => message.kind === "state");
  assert.deepEqual(positions.map(message => [message.id, message.state.x]), [["guest", 5], ["host", 7]]);
  assert.equal(witness.messages.find(message => message.kind === "chat")?.id, "guest");
  assert.ok(!guest.messages.some(message => message.id === "guest"));
  host.publish({ kind: "enemyReward", targetId: "guest", xp: 15 });
  await settle();
  assert.equal(guest.messages.at(-1).xp, 15);
  assert.ok(!witness.messages.some(message => message.kind === "enemyReward"));
  host.publish({ kind: "kick", targetId: "guest" });
  await settle();
  assert.deepEqual(witness.leaves, ["guest"]);
  assert.ok(guest.statuses.at(-1).canRetry);
  assert.equal(guest.statuses.at(-1).text, "Removed by host");
});

test("a direct connection carries frames and reliable events, then falls back without rejoining", async t => {
  const { play, read } = setup(t);
  const { host, guest } = await play();
  const [a] = host.links, [b] = guest.links;
  const offer = { type: "offer", session: "one", sdp: "sdp" };
  await a.signal(offer);
  await settle();
  assert.deepEqual(b.receivedSignal, offer);
  a.other = b;
  b.other = a;
  a.connect(true);
  b.connect(true);
  assert.ok(host.client.direct && guest.client.direct);
  assert.equal(host.client.route, "Direct");
  const path = room + "/links/guest/toGuest/frame";
  const old = read(path);
  host.publish({ kind: "world", world: { wave: 3 } });
  await settle();
  assert.equal(guest.messages.at(-1).world.wave, 3);
  assert.equal(read(path), old);
  assert.ok(a.sent.at(-1).transient);
  b.congested = true;
  assert.ok(guest.client.congested);
  guest.publish({ kind: "action", action: "slash" });
  await settle();
  assert.equal(host.messages.at(-1).action, "slash");
  assert.ok(!b.sent.at(-1).transient);
  b.congested = false;
  a.connect(false);
  b.connect(false);
  assert.ok(!guest.client.direct);
  assert.equal(guest.client.route, "Firebase");
  host.publish({ kind: "world", world: { wave: 4 } });
  await settle();
  assert.equal(guest.messages.at(-1).world.wave, 4);
  assert.ok(read(path));
  assert.equal(guest.ready, 1);
});

test("disconnect cleans the stale seat and the new session rejects old packets", async t => {
  const { play, read, apply } = setup(t);
  const { guest, host } = await play();
  const path = room + "/links/guest/toGuest/event";
  const old = read(path);
  guest.connected(false);
  await settle();
  assert.deepEqual(host.leaves, ["guest"]);
  assert.equal(read(room + "/members/guest"), null);
  assert.ok(!Object.values(read(room + "/seats") || {}).includes("guest"));
  assert.ok(host.links[0].closed);
  guest.connected(true);
  await settle();
  assert.equal(host.messages.filter(message => message.kind === "hello").length, 2);
  apply({ [path]: old });
  await settle();
  assert.equal(guest.ready, 1);
  host.publish(welcome("guest"));
  await settle();
  assert.equal(guest.ready, 2);
});

test("leaving closes links, cancels disconnect handlers and unsubscribes all listeners", async t => {
  const { play, read, watches, timers } = setup(t);
  const { host, guest } = await play();
  guest.client.end();
  await settle();
  assert.equal(read(room + "/members/guest"), null);
  assert.deepEqual(host.leaves, ["guest"]);
  assert.equal(guest.db.removals.size, 0);
  host.client.end();
  await settle();
  assert.equal(host.db.removals.size, 0);
  assert.equal(read(room), null);
  assert.equal(watches.size, 0);
  assert.equal(timers.size, 0);
  assert.ok([...guest.links, ...host.links].every(link => link.closed));
});

test("missing, full and silent rooms never open and eventually allow retry", async t => {
  for (const kind of ["missing", "full", "silent"]) {
    const { player, apply, advance } = setup(t);
    if (kind !== "missing") apply({ [room]: { host: "host", heartbeat: Date.now() } });
    if (kind === "full") apply({ [room + "/seats"]: Array.from({ length: 7 }, (_, i) => "player" + i) });
    const guest = await player("guest");
    if (kind === "silent") await advance(16000);
    assert.equal(guest.ready, 0, kind);
    assert.equal(guest.statuses.at(-1)?.canRetry, true, kind);
    guest.client.end();
  }
});

test("canceling a pending host lookup cannot join after leaving the menu", async t => {
  const { player, sdk, watches, timers, read } = setup(t);
  let answer;
  sdk.get = () => new Promise(resolve => { answer = resolve; });
  const guest = await player("guest");
  guest.client.end();
  answer({ val: () => "host", exists: () => true });
  await settle();
  assert.equal(guest.ready, 0);
  assert.equal(read(room + "/members/guest"), null);
  assert.equal(watches.size, 0);
  assert.equal(timers.size, 0);
});

test("slow Firebase writes keep only the latest waiting frame and never hold up a reward", async t => {
  const { play, sdk } = setup(t);
  const { host, guest } = await play();
  const writes = [], ack = [], original = sdk.set;
  sdk.set = async (ref, data) => {
    await original(ref, data);
    if (!ref.path.endsWith("/toGuest/frame")) return;
    writes.push(JSON.parse(data).body.world.tick);
    return new Promise(resolve => ack.push(resolve));
  };
  for (let tick = 1; tick <= 12; tick++) host.publish({ kind: "world", world: { tick } });
  host.publish({ kind: "enemyReward", targetId: "guest", xp: 20 });
  await settle();
  assert.ok(host.client.congested);
  assert.deepEqual(writes, [1, 2]);
  assert.equal(guest.messages.at(-1).xp, 20);
  ack.shift()();
  await settle();
  assert.deepEqual(writes, [1, 2, 12]);
  assert.equal(guest.messages.at(-1).world.tick, 12);
  for (const done of ack) done();
  await settle();
  assert.equal(host.client.congested, false);
});

test("a mixed room keeps a fast teammate moving when another peer stalls", async t => {
  const { play, player } = setup(t);
  const { host, guest } = await play();
  const witness = await player("witness");
  host.publish(welcome("witness"));
  await settle();
  host.links[0].other = guest.links[0];
  host.links[0].connect(true);
  host.links[0].congested = true;
  assert.equal(host.client.route, "Mixed");
  assert.equal(host.client.congested, false);
  host.publish({ kind: "world", world: { tick: 31 } });
  await settle();
  assert.equal(witness.messages.at(-1).world.tick, 31);
  assert.ok(!guest.messages.some(message => message.kind === "world"));
  host.publish({ kind: "playerDamage", targetId: "guest", damage: 6 });
  await settle();
  assert.equal(guest.messages.at(-1).damage, 6);
  assert.ok(!witness.messages.some(message => message.kind === "playerDamage"));
});

test("a late world still arrives after a newer pose, but cannot rewind a newer world", async t => {
  const { play, read } = setup(t);
  const { host, guest } = await play();
  const nonce = JSON.parse(read(room + "/members/guest")).nonce;
  const frame = (seq, kind) => guest.links[0].onData(JSON.stringify({
    nonce, seq, body: { kind, id: "host", seq, state: {} }
  }));
  const before = guest.messages.length;
  frame(32, "state");
  frame(31, "world");
  frame(30, "world");
  frame(29, "state");
  assert.deepEqual(guest.messages.slice(before).map(m => m.seq), [32, 31]);
});

test("guest knockout reports are seat-bound, bounded and recoverable without accepting guest standings", async t => {
  const { play } = setup(t);
  const { host, guest } = await play();
  const valid = { kind: "pvpDefeat", hit: 3, assists: [1, 2], id: "host" };
  const invalid = { ...valid, assists: Array.from({ length: 25 }, (_, i) => i + 1) };
  const standings = { kind: "pvpBoard", pvpBoard: { version: 500 } };
  const before = host.messages.length;
  guest.publish(invalid);
  guest.publish(standings);
  await settle();
  assert.equal(host.messages.length, before);
  guest.publish(valid);
  await settle();
  assert.deepEqual(host.messages.at(-1), { ...valid, id: "guest" });
  guest.publish({ kind: "state", state: {}, recent: [invalid, standings, valid] });
  await settle();
  assert.deepEqual(host.messages.at(-1).recent, [valid]);
});
