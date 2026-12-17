import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { encodeWorld, decodeWorld } from "../src/systems/worldWire.js";

const source = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
const functions = ["netRound", "serializeEnemyState"].map(name => {
  const start = source.indexOf("  function " + name + "(");
  assert.ok(start >= 0, name);
  return source.slice(start, source.indexOf("\n  }", start) + 4);
}).join("\n");
const telegraphs = source.match(/  const REMOTE_TELEGRAPH_STATES = [^;]*;/)[0];
const serializeEnemyState = new Function(telegraphs + "\n" + functions + "\nreturn serializeEnemyState;")();
const json = value => JSON.parse(JSON.stringify(value));
const receive = world => decodeWorld(json(encodeWorld(world)));
const world = enemies => ({
  enemies, fireballs: [], potions: [], roomPhase: "playing", dayPhase: .71, wave: 3, kills: 7, nextWaveIn: 0,
  arenaActivity: { active: true, participants: ["host", "guest"], exitOpen: false, sigils: ["thorn"] },
  dungeonActivity: { active: false, participants: [], pendingParticipants: [], endedReason: null }
});

test("a full moving world keeps combat precision and saves at least 60% per independent snapshot", t => {
  const types = ["spider", "bogLurker", "wisp", "sandViper", "barbarian", "banditArcher", "bonewarden", "briarBeast"];
  const frame = world(Array.from({ length: 160 }, (_, i) => {
    const scale = .9 + .2 * Math.sin(i), maxHealth = 64 + (i % 4) * 16;
    const attacking = i % 17 === 0;
    return serializeEnemyState({
      netId: "e" + (i + 1), type: types[i % types.length], tier: i % 3 + 1, exploration: true,
      position: { x: 223 * Math.sin(i), z: -113.7 * i / 12 }, group: { position: { y: Math.cos(i) } },
      velocity: { x: 2 * Math.sin(i), z: 2 * Math.cos(i) }, yaw: Math.atan2(i, 47),
      scale, radius: .79 * scale, speed: 1.387 + .2 * Math.cos(i), cooldown: Math.abs(Math.cos(i)),
      health: attacking ? 23 : maxHealth, maxHealth, desiredRange: i % 4 === 0 ? 8.8 + Math.sin(i) : 0,
      state: attacking ? "lunge" : "patrol", attackTimer: attacking ? .75 : 0,
      attackDuration: attacking ? 1.1 : 0, targetId: attacking ? "guest" : undefined, openTime: attacking ? .44 : 0
    });
  }));
  const original = JSON.stringify(frame);
  const packed = JSON.stringify(encodeWorld(frame));
  assert.deepEqual(decodeWorld(JSON.parse(packed)), JSON.parse(original));
  assert.equal(JSON.stringify(frame), original);
  const before = Buffer.byteLength(original), after = Buffer.byteLength(packed);
  t.diagnostic(before + " bytes → " + after + " bytes");
  assert.ok(after < 64 * 1024, "fits a peer packet with the denser overworld and dungeon guards");
  assert.ok(after < before * .4);
});

test("lost packets never carry forward status, loot or projectiles from another frame", () => {
  const dragon = { netId: "e1", type: "dragon", health: 110, maxHealth: 225, position: { x: -2, z: 0 } };
  const attack = world([serializeEnemyState({
    ...dragon, state: "fire", attackTimer: .3, attackDuration: 1.26, attackHitDone: false,
    targetId: "guest", volleyCount: 0, aimDistance: 7, hitGrace: .4, sparkTime: 2, openTime: .55,
    burnTicksLeft: 2, burnTickIn: .333, burnTickInterval: .8, burnTickDamage: 6, burnSourceId: "host"
  })]);
  attack.fireballs.push({ fireballId: "f1", x: 1, y: 2, z: 3, targetId: "guest", turnRate: 0 });
  attack.potions.push({ potionId: "p1", x: 0, z: 0, fullHeal: false, healAmount: 0 });
  const cleared = world([serializeEnemyState({ ...dragon, state: "chase", health: 44 })]);
  const first = json(encodeWorld(attack)), last = json(encodeWorld(cleared));
  for (const frame of [last, first, last]) {
    assert.deepEqual(decodeWorld(frame), json(frame === first ? attack : cleared));
  }
  assert.deepEqual(receive(world([])), world([]));
  assert.deepEqual(decodeWorld(json(attack)), json(attack));
});

test("schema additions and sparse values keep their JSON meanings", () => {
  const frame = world([null, false, 0, "", undefined, ["a", 1], { nested: true }].map((extra, i) => ({
    enemyId: "e" + i, x: i, z: -i, extra, futureFlag: i === 4 ? true : undefined,
    trail: [1, 2], nested: { i }, terrain: null, state: i === 0 ? "chase" : "patrol"
  })));
  frame.newEvent = { title: "Øst", participants: ["a", "b"] };
  assert.deepEqual(receive(frame), json(frame));
});

test("malformed and incomplete frames are ignored without partially clearing the world", () => {
  const full = world([{ enemyId: "e1", x: -4, z: 2 }, { enemyId: "e2", x: 0, z: 0 }]);
  const encoded = json(encodeWorld(full));
  for (const bad of [null, {}, 2, [], [999, ...encoded.slice(1)], encoded.slice(0, 4),
    { ...full, enemies: [null] }, { ...full, fireballs: undefined }, { ...full, potions: "bad" }]) {
    assert.equal(decodeWorld(bad), null);
  }
  assert.equal(encodeWorld({ ...full, enemies: [null] }), null);
  for (const change of [
    { enemyId: [] }, { enemyId: new Array(1025).fill("e") }, { enemyId: ["e1", "e1"] }, { x: [-4] }, { z: [null, 2] }, { y: { "2": 0 } },
    { y: { f: "!".repeat(24) } }, { speed: { f: btoa("short") } },
    { speed: { f: btoa("\xff".repeat(16)) } }, { ["__proto__"]: { d: { corrupted: true } } }
  ]) {
    const frame = json(encoded);
    frame[2] = { ...frame[2], ...change };
    assert.equal(decodeWorld(frame), null);
  }
});
