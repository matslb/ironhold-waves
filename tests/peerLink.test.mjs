import test from "node:test";
import assert from "node:assert/strict";
import { createPeerLink } from "../src/systems/peerLink.js";

const settle = () => new Promise(resolve => setImmediate(resolve));

function peer(host, gathering = false, overrides = {}) {
  const signals = [], changes = [], messages = [], timers = new Set();
  let pc;
  class PeerConnection {
    channels = [];
    received = [];
    iceGatheringState = gathering ? "gathering" : "complete";
    constructor(config) { pc = this; this.config = config; }
    createDataChannel(label, options) {
      const channel = {
        label, options, bufferedAmount: 0, readyState: "connecting", sent: [],
        open() { this.readyState = "open"; this.onopen(); },
        send(value) { this.sent.push(value); },
        close() { this.readyState = "closed"; this.onclose(); }
      };
      this.channels.push(channel);
      return channel;
    }
    async createOffer() { return { type: "offer", sdp: "proposal" }; }
    async createAnswer() { return { type: "answer", sdp: "response" }; }
    async setLocalDescription(description) { this.localDescription = { ...description }; }
    async setRemoteDescription(description) { this.received.push(description); }
    close() { this.closed = true; }
  }
  const link = createPeerLink({
    host, PeerConnection,
    signal: packet => signals.push(JSON.parse(JSON.stringify(packet))),
    onData: value => messages.push(value),
    onChange: open => changes.push(open),
    clock: {
      setTimeout(fn, ms) { timers.add(fn); fn.ms = ms; return fn; },
      clearTimeout(fn) { timers.delete(fn); }
    },
    ...overrides
  });
  return { link, get pc() { return pc; }, signals, changes, messages, timers };
}

test("only the host offers and Firebase replays cannot apply the same description twice", async () => {
  const host = peer(true), guest = peer(false);
  await guest.link.start();
  assert.deepEqual(guest.signals, []);
  await Promise.all([host.link.start(), host.link.start()]);
  assert.equal(host.signals.length, 1);
  const [offer] = host.signals;
  assert.equal(offer.type, "offer");
  for (const packet of [null, {}, { ...offer, type: "answer" }, { ...offer, session: "" }, { ...offer, sdp: 5 }]) {
    await guest.link.accept(packet);
  }
  assert.equal(guest.pc.received.length, 0);
  await Promise.all([guest.link.accept(offer), guest.link.accept(offer)]);
  assert.equal(guest.pc.received.length, 1);
  assert.deepEqual(guest.signals, [{ type: "answer", session: offer.session, sdp: "response" }]);
  const [answer] = guest.signals;
  await host.link.accept({ ...answer, session: "previous-room" });
  assert.equal(host.pc.received.length, 0);
  await host.link.accept(answer);
  await host.link.accept(answer);
  assert.deepEqual(host.pc.received, [{ type: "answer", sdp: "response" }]);
  for (const p of [host, guest]) {
    const [events, frames] = p.pc.channels;
    assert.deepEqual(events.options, { id: 0, negotiated: true, ordered: true });
    assert.deepEqual(frames.options, { id: 1, negotiated: true, ordered: false, maxRetransmits: 0 });
    events.open();
    assert.equal(p.link.send("early"), false);
    frames.open();
    assert.ok(p.link.open);
    assert.deepEqual(p.changes, [true]);
    events.onmessage({ data: "reward" });
    frames.onmessage({ data: "motion" });
    frames.onmessage({ data: new ArrayBuffer(0) });
    assert.deepEqual(p.messages, ["reward", "motion"]);
  }
});

test("ICE sends one gathered description on completion or timeout, and none after leaving", async () => {
  for (const end of ["complete", "timeout", "close"]) {
    const p = peer(true, true);
    const starting = p.link.start();
    await settle();
    assert.equal(p.signals.length, 0);
    assert.equal(p.timers.size, 1);
    const [deadline] = p.timers;
    assert.ok(deadline.ms <= 2000);
    p.pc.localDescription.sdp = "gathered";
    if (end === "complete") {
      p.pc.iceGatheringState = "complete";
      p.pc.onicegatheringstatechange();
    } else if (end === "timeout") deadline();
    else p.link.close();
    await starting;
    assert.equal(p.timers.size, 0);
    assert.deepEqual(p.signals.map(signal => signal.sdp), end === "close" ? [] : ["gathered"]);
  }
});

test("queued movement drops before ordered events and sends respect UTF-8 packet limits", async () => {
  const p = peer(true);
  await p.link.start();
  const [events, frames] = p.pc.channels;
  events.open();
  frames.open();
  assert.ok(p.link.send("world", true));
  frames.bufferedAmount = 24 * 1024;
  assert.ok(p.link.congested);
  assert.equal(p.link.send("stale", true), false);
  assert.ok(p.link.send("attack"));
  assert.deepEqual(frames.sent, ["world"]);
  assert.deepEqual(events.sent, ["attack"]);
  events.bufferedAmount = 128 * 1024;
  assert.equal(p.link.send("overflow"), false);
  frames.bufferedAmount = 0;
  assert.equal(p.link.congested, false);
  p.pc.sctp = { maxMessageSize: 4 };
  assert.equal(p.link.send("ååå", true), false);
  assert.ok(p.link.send("åå", true));
  frames.send = () => { throw Error("closing"); };
  assert.equal(p.link.send("ok", true), false);
});

test("route changes can recover, failure and late events cannot revive a closed link", async () => {
  const p = peer(false);
  await p.link.accept({ type: "offer", session: "new", sdp: "proposal" });
  for (const channel of p.pc.channels) channel.open();
  for (const state of ["disconnected", "connected", "failed", "connected"]) {
    p.pc.connectionState = state;
    p.pc.onconnectionstatechange();
  }
  assert.deepEqual(p.changes, [true, false, true, false]);
  assert.equal(p.link.open, false);
  assert.equal(p.link.send("late"), false);
  p.pc.channels[0].onmessage({ data: "late" });
  assert.deepEqual(p.messages, []);
  assert.ok(p.pc.closed);
  p.link.close();
  await p.link.start();
  assert.equal(p.signals.length, 1);
});

test("unsupported RTC, rejected signaling and invalid descriptions fail quietly", async () => {
  for (const overrides of [{ PeerConnection: null }, { signal: async () => { throw Error(); } }]) {
    const p = peer(true, false, overrides);
    await p.link.start();
    assert.deepEqual(p.changes, [false]);
    assert.equal(p.link.send("fallback"), false);
  }
  const guest = peer(false);
  await guest.link.start();
  guest.pc.setRemoteDescription = async () => { throw Error(); };
  await guest.link.accept({ type: "offer", session: "new", sdp: "unreadable" });
  assert.deepEqual(guest.changes, [false]);
  assert.equal(guest.signals.length, 0);
  assert.ok(guest.pc.closed);
});
