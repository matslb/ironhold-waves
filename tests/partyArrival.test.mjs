import test from "node:test";
import assert from "node:assert/strict";
import { partyArrival, placePartyMember } from "../src/systems/partyArrival.js";

const world = { origin: { x: 180, z: 0 }, radius: 300 };
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
function room() {
  const host = { playing: true, health: 20, lastSeen: 27, targetPosition: { x: 301, z: 74 } };
  const online = {
    role: "join", roomPhase: "exploration", connected: true, localId: "guest", hostId: "host",
    remotePlayers: new Map([["host", host]])
  };
  return { online, host, spawn: (clear = () => true) => partyArrival(online, world, clear, 28) };
}

test("an arriving guest faces the active host, leaving room for allies and mounts", () => {
  const { online, host, spawn } = room();
  const first = spawn();
  assert.ok(Math.abs(distance(first, host.targetPosition) - 2.7) < 1e-6);
  assert.ok(Math.abs(first.x - Math.sin(first.yaw) * 2.7 - host.targetPosition.x) < 1e-6);
  assert.ok(Math.abs(first.z - Math.cos(first.yaw) * 2.7 - host.targetPosition.z) < 1e-6);
  online.remotePlayers.set("ally", { playing: true, targetPosition: first });
  const second = spawn();
  assert.ok(distance(first, second) >= 1.7);
  host.hasHorse = true;
  host.horseTargetPosition = second;
  const third = spawn();
  assert.ok(distance(first, third) >= 1.7 && distance(second, third) >= 1.7);
});

test("arrival respects valley bounds, blocked routes and occupied terrain", () => {
  const { host, spawn } = room();
  host.targetPosition = { x: 479, z: 0 };
  const spot = spawn((x, z) => z >= 0);
  assert.ok(distance(spot, world.origin) <= world.radius - 1 && spot.z >= 0);
  assert.equal(spawn((x, z) => distance({ x, z }, host.targetPosition) > 2), null);
  assert.equal(spawn(() => false), null);
});

test("normal spawning is retained outside a live guest arrival in the valley", () => {
  for (const state of [{ role: null }, { role: "host" }, { connected: false }, { hostId: "gone" },
    { roomPhase: "lobby" }, { roomPhase: "dungeon-active" }, { roomPhase: "arena-intermission" },
    { roomPhase: "arena-active" }]) {
    const { online, spawn } = room();
    Object.assign(online, state);
    assert.equal(spawn(), null);
  }
  for (const state of [{ playing: false }, { health: 0 }, { lastSeen: 10 }, { targetPosition: { x: NaN } }]) {
    const { host, spawn } = room();
    Object.assign(host, state);
    assert.equal(spawn(), null);
  }
});

test("every party size gets separate places at the bell and in vaults", () => {
  for (let size = 1; size <= 8; size++) {
    const participants = Array.from({ length: size }, (_, i) => "id" + i);
    const center = { x: 19, z: -30 };
    const spots = [];
    for (const id of participants) {
      const p = { set(x, y, z) { Object.assign(this, { x, y, z }); } };
      placePartyMember(p, { center, participants }, id);
      assert.ok(distance(center, p) < 4);
      if (size === 1) assert.equal(distance(center, p), 0);
      for (const spot of spots) assert.ok(distance(p, spot) > 2.3);
      spots.push(p);
    }
  }
});
