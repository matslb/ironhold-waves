import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { createRoomConnection } from "../src/systems/roomConnection.js";

const topic = "ironhold-waves/v3/rooms/1234";
const localId = "local-player";
const grant = [{ topic, qos: 0 }];
const settle = () => new Promise(resolve => setImmediate(resolve));

function setup(host = true) {
  const clients = [], statuses = [], messages = [];
  let ready = 0, now = 0, serial = 0;
  const timers = new Map();
  const clock = {
    setTimeout(fn, delay = 0) {
      timers.set(++serial, { fn, at: now + delay });
      return serial;
    },
    clearTimeout(id) { timers.delete(id); }
  };
  async function until(done) {
    for (let n = 0; !done(); n++) {
      assert.ok(timers.size && n < 30, "expected a pending timer and bounded retries");
      const [id, timer] = [...timers].sort((a, b) => a[1].at - b[1].at)[0];
      timers.delete(id);
      now = timer.at;
      timer.fn();
      await settle();
    }
  }
  const mqtt = {
    connect() {
      const client = new EventEmitter();
      client.sent = [];
      client.publish = (to, payload, opts) => client.sent.push({ to, payload, opts });
      client.end = () => { client.ended = true; };
      client.subscribeAsync = to => {
        client.topic = to;
        return new Promise((resolve, reject) => {
          client.accept = () => resolve(grant);
          client.reject = () => reject(new Error("Subscription denied"));
          client.invalid = () => resolve([{ topic, qos: 128 }]);
        });
      };
      client.receive = (message, retain = false) =>
        client.emit("message", topic, Buffer.from(JSON.stringify(message)), { retain });
      clients.push(client);
      return client;
    }
  };
  const room = createRoomConnection({
    mqtt, topic, localId, host, clock,
    hello: () => JSON.stringify({ kind: "hello", id: localId, state: {} }),
    onReady: () => ready++,
    onStatus: (text, canRetry = false) => statuses.push({ text, canRetry }),
    onMessage: message => messages.push(message)
  });
  room.start();
  async function connect(index = 0) {
    await until(() => clients.length > index);
    const client = clients[index];
    client.emit("connect");
    await settle();
    assert.equal(client.topic, topic);
    return client;
  }
  return { room, clients, timers, connect, until, messages, ready: () => ready,
    canRetry: () => statuses.at(-1)?.canRetry };
}

test("host waits for the room subscription before opening and publishing", async () => {
  const f = setup(), client = await f.connect();
  f.room.publish("early");
  assert.equal(f.ready(), 0);
  assert.equal(client.sent.length, 0);
  client.accept();
  await settle();
  assert.equal(f.ready(), 1);
  f.room.publish("presence", true);
  assert.equal(client.sent.at(-1).to, topic);
  assert.equal(client.sent.at(-1).opts.retain, true);
  f.room.end();
});

test("rejected or invalid grants stop after three attempts and allow manual retry", async () => {
  const f = setup();
  for (const [i, result] of ["reject", "invalid", "reject"].entries()) {
    const client = await f.connect(i);
    client[result]();
    await settle();
    assert.equal(f.ready(), 0);
    assert.ok(client.ended);
  }
  await f.until(f.canRetry);
  assert.equal(f.clients.length, 3);
  assert.equal(f.timers.size, 0);
});

test("a late SUBACK after close cannot open the room or displace the retry", async () => {
  const f = setup(), stale = await f.connect();
  stale.emit("close");
  const fresh = await f.connect(1);
  stale.accept();
  await settle();
  assert.equal(f.ready(), 0);
  fresh.accept();
  await settle();
  assert.equal(f.ready(), 1);
  f.room.end();
});

test("back cancels both pending subscriptions and scheduled retries", async () => {
  for (const closeFirst of [false, true]) {
    const f = setup(), client = await f.connect();
    if (closeFirst) client.emit("close");
    f.room.end();
    client.accept();
    await settle();
    assert.equal(f.timers.size, 0);
    assert.equal(f.ready(), 0);
    assert.equal(f.clients.length, 1);
  }
});

test("a missing SUBACK times out and a fresh client can open the room", async () => {
  const f = setup(), stalled = await f.connect();
  const retry = await f.connect(1);
  assert.ok(stalled.ended);
  assert.equal(f.ready(), 0);
  retry.accept();
  await settle();
  assert.equal(f.ready(), 1);
  f.room.end();
});

test("guests need a live welcome with host identity and state", async () => {
  const f = setup(false), client = await f.connect();
  client.accept();
  await settle();
  assert.ok(client.sent.some(p => p.to === topic && JSON.parse(p.payload).kind === "hello"));
  const welcome = { kind: "welcome", id: "host-player", state: { name: "Host" } };
  client.receive({ ...welcome, kind: "host" }, true);
  client.receive({ ...welcome, id: localId });
  client.receive({ ...welcome, kind: "state", id: "other-guest" });
  client.receive({ kind: "welcome", id: welcome.id });
  client.receive({ kind: "welcome", state: welcome.state });
  assert.equal(f.ready(), 0);
  assert.equal(f.messages.length, 0);
  client.receive(welcome);
  await settle();
  assert.equal(f.ready(), 1);
  assert.deepEqual(f.messages, [welcome]);
  f.room.end();
});

test("joining a room with no responding host eventually offers retry", async () => {
  const f = setup(false);
  for (let i = 0; i < 3 && !f.canRetry(); i++) {
    const client = await f.connect(i);
    client.accept();
    await settle();
    await f.until(() => f.canRetry() || f.clients.length > i + 1);
  }
  assert.equal(f.ready(), 0);
  assert.ok(f.canRetry());
  assert.equal(f.timers.size, 0);
});

test("a broken host connection must subscribe again before sending state", async () => {
  const f = setup(), first = await f.connect();
  first.accept();
  await settle();
  first.emit("error", new Error("dropped"));
  first.emit("close");
  const second = await f.connect(1);
  f.room.publish("state");
  assert.equal(second.sent.length, 0);
  second.accept();
  await settle();
  assert.equal(f.ready(), 2);
  first.receive({ kind: "hello", id: "old" });
  assert.equal(f.messages.length, 0);
  f.room.end();
  assert.deepEqual(second.sent, [{ to: topic, payload: "", opts: { qos: 1, retain: true } }]);
  assert.equal(f.timers.size, 0);
});

test("guests wait for the same host after a brief outage", async () => {
  const f = setup(false), client = await f.connect();
  client.accept();
  await settle();
  const welcome = { kind: "welcome", id: "friend", state: {} };
  client.receive(welcome, true);
  client.receive({ ...welcome, targetId: "another guest" });
  assert.equal(f.ready(), 0);
  client.receive(welcome);
  client.emit("message", topic, Buffer.alloc(0));
  client.receive({ ...welcome, id: "another host" });
  assert.equal(f.ready(), 1);
  assert.equal(JSON.parse(client.sent.at(-1).payload).kind, "hello");
  client.receive(welcome);
  assert.equal(f.ready(), 2);
  assert.equal(f.timers.size, 0);
  f.room.end();
});

test("a backed-up native socket signals the sender to skip replaceable frames", async () => {
  const f = setup(), client = await f.connect();
  client.accept();
  await settle();
  assert.equal(f.room.congested, false);
  client.stream = { socket: { bufferedAmount: 64000 } };
  assert.equal(f.room.congested, true);
  f.room.publish("impact");
  assert.equal(client.sent.at(-1).payload, "impact");
  client.stream.socket.bufferedAmount = 0;
  assert.equal(f.room.congested, false);
  f.room.end();
});
