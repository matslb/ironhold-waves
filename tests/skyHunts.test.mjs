import test from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "../src/vendor/three-0.160.0.module.min.js";
import { distance, fight, islandWatch, takeOff, walkDeck } from "../src/systems/skyIsles.js";
import { attacking, rimRadius, wildIslands } from "../src/systems/skyWilds.js";
import { islandCombat } from "../src/systems/skyCombat.js";

const frame = 1 / 60;

function encounter(plan) {
  const site = islandWatch(plan);
  const air = Object.assign(takeOff(plan.x, plan.y, plan.z), { deck: plan, foot: true });
  const warnings = [], launches = [], strikes = [], injuries = [];
  const events = {
    warn: b => warnings.push(b),
    launch: b => launches.push(b.mode),
    strike: b => strikes.push(b.move),
    hurt(hit) { injuries.push(hit); }
  };
  function step(dt = frame) {
    air.grace = Math.max(0, air.grace - dt);
    air.evade = Math.max(0, air.evade - dt);
    fight(site, air, dt, 0, false, false, events);
  }
  return { site, air, step, events, warnings, launches, strikes, injuries };
}

function duel(type, gap) {
  const run = encounter(wildIslands.find(p => p.pack.includes(type)));
  const { site, air, step } = run;
  const beast = site.foes.find(b => b.type === type);
  for (const b of site.foes) if (b !== beast) b.hp = 0;
  Object.assign(beast, { x: air.x, z: air.z + gap, wait: 0 });
  step();
  return { ...run, beast };
}

for (const [type, gap, move, motion] of [
  ["ram", 8, "charge", "rush"],
  ["spindle", 9, "spit", "spit"],
  ["spindle", 3, "vault", "leap"],
  ["brute", 3, "stomp", null],
  ["brute", 8, "slam", "leap"]
]) {
  test(`${move} telegraphs once, hits a stationary hero and misses a sidestep`, () => {
    for (const sidestep of [false, true]) {
      const { air, beast, warnings, launches, strikes, injuries, step } = duel(type, gap);
      assert.equal(beast.mode, "windup");
      assert.equal(beast.move, move);
      const aim = { ...beast.aim };
      const start = { x: beast.x, z: beast.z };
      let lift = 0;
      for (let i = 0; i < 150 && !strikes.length; i++) {
        if (sidestep) air.x += frame * 6.5;
        step();
        assert.deepEqual(beast.aim, aim, "the painted destination must not track a dodge");
        if (beast.mode === "windup") {
          assert.equal(distance(beast, start), 0);
          assert.equal(injuries.length, 0);
        }
        lift = Math.max(lift, beast.lift);
      }
      assert.deepEqual(warnings, [beast]);
      assert.deepEqual(launches, motion ? [motion] : []);
      assert.deepEqual(strikes, [move]);
      assert.equal(lift > 0, motion === "leap");
      assert.equal(beast.lift, 0);
      assert.equal(beast.mode, "rest");
      assert.equal(injuries.length, sidestep ? 0 : 1);
      if (!sidestep) assert.ok(injuries[0].power > 0 && injuries[0].vz < 0);
      for (let i = 0; i < 120 && beast.mode === "rest"; i++) step();
      assert.equal(beast.mode, "hunt", "the recovery ends with active pursuit");
      assert.equal(warnings.length, 1);
    }
  });
}

test("a timed dodge beats venom even inside its splash, while an early dodge wears off", () => {
  for (const early of [false, true]) {
    const { air, beast, step, injuries } = duel("spindle", 9);
    if (early) air.evade = .3;
    step(beast.windup + beast.transport - .08);
    assert.equal(beast.mode, "spit");
    assert.equal(injuries.length, 0);
    if (!early) air.evade = .3;
    step(.1);
    assert.equal(beast.mode, "rest");
    assert.equal(injuries.length, early ? 1 : 0);
  }
});

test("a rush crossing the entire hero in one frame cannot tunnel through or hit twice", () => {
  const { beast, air, step, injuries } = duel("ram", 7);
  assert.ok(beast.aim.z < air.z - beast.radius);
  step(beast.windup + beast.transport);
  assert.equal(injuries.length, 1);
  assert.ok(distance(beast, air) < beast.radius);
  step();
  assert.equal(injuries.length, 1);
});

test("a leap lifts the hittable body until a burst interrupts it and cancels the landing", () => {
  const { site, beast, step, strikes, injuries } = duel("spindle", 3);
  const origin = new Vector3(31, 0, 19);
  const deck = islandCombat(site, origin, { hit() {}, clear: assert.fail });
  const target = deck.targets.find(e => e.beast === beast);
  step(beast.windup + beast.transport / 2);
  deck.update(frame);
  assert.equal(beast.mode, "leap");
  assert.ok(target.position.y > deck.floor);
  deck.strike(target, { action: "burst", tuning: {} }, 2, 10, new Vector3(0, 0, 1));
  deck.update(frame);
  assert.equal(beast.mode, "rest");
  assert.equal(target.position.y, deck.floor);
  step(beast.transport);
  assert.deepEqual(strikes, []);
  assert.deepEqual(injuries, []);
});

test("after hovering, pack mates take turns attacking and flank during another beast's warning", () => {
  const { site, air, step, warnings } = encounter(wildIslands.find(p => p.pack.length === 3));
  air.foot = false;
  for (let i = 0; i < 180; i++) step();
  assert.equal(warnings.length, 0);
  air.foot = true;
  const flankTravel = new Map(site.foes.map(b => [b, 0]));
  for (let i = 0; i < 720; i++) {
    const before = site.foes.map(b => ({ x: b.x, z: b.z }));
    step();
    const active = site.foes.filter(attacking);
    assert.ok(active.length <= 1, "do not overlap attack telegraphs");
    if (!active.length) continue;
    for (const [i, b] of site.foes.entries()) {
      if (b !== active[0]) flankTravel.set(b, flankTravel.get(b) + distance(before[i], b));
    }
  }
  for (const b of site.foes) {
    assert.ok(warnings.filter(foe => foe === b).length >= 2, b.name + " never got a second turn");
    assert.ok(flankTravel.get(b) > 2, b.name + " stood still while its pack attacked");
  }
});

test("pursuit and committed attacks stay over solid ground when the hero runs around inlets", () => {
  for (const plan of wildIslands) {
    const { site, air, step, warnings } = encounter(plan);
    const { targets } = islandCombat(site, new Vector3(), {});
    air.z += 40;
    walkDeck(air);
    for (let i = 0; i < 1200; i++) {
      const angle = 2 * Math.PI * i / 1200;
      const dx = plan.x + 40 * Math.sin(angle) - air.x;
      const dz = plan.z + 40 * Math.cos(angle) - air.z;
      const stepSize = 6.5 * frame / Math.hypot(dx, dz);
      air.x += dx * stepSize;
      air.z += dz * stepSize;
      walkDeck(air);
      step();
      for (const { beast: b, radius } of targets) {
        assert.ok(distance(b, plan) + radius < rimRadius(plan, b.x, b.z), plan.name + " " + b.name);
      }
    }
    assert.ok(warnings.length > 0, plan.name);
  }
});

test("a respawned pack engages promptly even after a lengthy earlier fight", () => {
  const { site, step, warnings, events } = encounter(wildIslands[0]);
  for (let i = 0; i < 900; i++) step();
  assert.ok(warnings.length > 1);
  const original = site.foes;
  fight(site, null, 61, 0, false, false, events);
  assert.notEqual(site.foes, original);
  warnings.length = 0;
  for (let i = 0; i < 240 && !warnings.length; i++) step();
  assert.ok(warnings.length, "a previous hunt's attack schedule cannot delay a fresh pack");
});
