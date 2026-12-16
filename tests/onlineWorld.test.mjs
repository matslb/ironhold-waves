import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { encodeWorld, decodeWorld } from "../src/systems/worldWire.js";

const source = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
const functions = ["simulationActive", "stepCombat", "sendWorldSnapshot", "updateOnline",
  "handleOnlineMessage", "messageFromKnownHost"].map(name => {
  const start = source.indexOf("  function " + name + "(");
  assert.ok(start !== -1, name);
  return source.slice(start, source.indexOf("\n  }", start) + 4);
}).join("\n");

function session(role) {
  const sent = [], applied = [], steps = [];
  const game = { state: "playing" };
  const world = { enemies: [{ enemyId: "e41", x: 11, z: -2, health: 43 }], fireballs: [], potions: [] };
  const online = { role, localId: role, hostId: "host", connected: true, topic: "test",
    kickedIds: new Set(), remotePlayers: new Map(), worldSeq: 0, lastWorldSeq: 0,
    worldSendTimer: 0, sendTimer: 0, pingTimer: 0, client: {} };
  const env = {
    game, online, encodeWorld, decodeWorld, networkDebug: { worldSamples: [] },
    sendOnlineMessage: data => sent.push(JSON.parse(JSON.stringify({ id: role, ...data }))),
    applyWorldSnapshot: data => applied.push(data), serializeWorldSnapshot: () => world,
    upsertRemotePlayer: state => online.remotePlayers.set(state.id, state),
    atBell: () => false, simulateCombat: dt => steps.push(dt), updateRemotePlayers: () => {},
    serializePlayerState: () => ({ playing: true })
  };
  const api = new Function(...Object.keys(env), functions +
    "\nreturn { handleOnlineMessage, updateOnline, sendWorldSnapshot, stepCombat };")(...Object.values(env));
  return { ...api, game, online, sent, applied, world, steps };
}

test("rooms negotiate complete frames per active party, even on a mixed version", () => {
  const host = session("host"), guest = session("join");
  host.online.remotePlayers.set("join", { playing: true, worldWire: 1 });
  host.online.remotePlayers.set("lobby", { playing: false });
  host.sendWorldSnapshot();
  assert.ok(host.sent[0].packed);
  assert.equal(host.sent[0].world, undefined);
  guest.handleOnlineMessage(host.sent[0]);
  assert.equal(guest.online.remotePlayers.get("host").playing, true);
  guest.applied.length = 0;
  host.online.remotePlayers.get("lobby").playing = true;
  host.world.enemies[0].health = 12;
  host.sendWorldSnapshot();
  assert.deepEqual(host.sent[1].world, host.world);
  guest.handleOnlineMessage(host.sent[1]);
  guest.handleOnlineMessage(host.sent[0]);
  guest.handleOnlineMessage({ id: "host", seq: 99, kind: "world", packed: [1] });
  guest.handleOnlineMessage({ ...host.sent[1], id: "other", seq: 100 });
  assert.equal(guest.applied.length, 1, "stale or incomplete updates cannot resurrect a monster");
  host.online.remotePlayers.delete("lobby");
  host.world.enemies.length = 0;
  host.sendWorldSnapshot();
  guest.handleOnlineMessage(host.sent[2]);
  assert.deepEqual(guest.applied.at(-1).enemies, []);
  guest.handleOnlineMessage({ id: "host", kind: "world", world: host.world });
  assert.equal(guest.applied.length, 3, "understand old hosts without sequence numbers");
});

test("the next available update catches up after congestion without replaying a backlog", () => {
  const host = session("host");
  host.online.remotePlayers.set("join", { playing: true, worldWire: 1 });
  host.online.client.congested = true;
  host.sendWorldSnapshot();
  assert.equal(host.sent.length, 0);
  host.sendWorldSnapshot(true);
  assert.equal(host.sent.length, 1, "transitions still go out");
  host.world.enemies = [];
  host.online.client.congested = false;
  host.sendWorldSnapshot();
  assert.deepEqual(decodeWorld(host.sent[1].packed).enemies, []);
});

test("the room keeps delivering movement, combat and world updates through a long menu visit", () => {
  for (const role of ["host", "join", null]) {
    const f = session(role);
    f.game.state = "paused";
    f.online.connected = !!role;
    f.online.remotePlayers.set("ally", { playing: true, worldWire: 1 });
    for (let i = 0; i < 13 * 60; i++) {
      f.stepCombat(1/60);
      f.updateOnline(1/60);
    }
    assert.equal(f.steps.length, role ? 780 : 0);
    const count = kind => f.sent.filter(msg => msg.kind === kind).length;
    assert.equal(count("state") > 90, role === "join");
    assert.equal(count("world") > 90, role === "host");
    if (role === "host") {
      assert.equal(count("state"), 0);
      assert.ok(f.sent.every(message => message.state.playing));
    }
  }
});
