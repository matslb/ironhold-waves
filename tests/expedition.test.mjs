import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { chooseSigil, draft, encounter, openWaveBreak, payout, sigils, sigilStrike, waveHealing } from "../src/systems/crownring.js";
import { beaconAt, beacons, ridgeRoads } from "../src/systems/beacons.js";
import { bearingTo, mapPin, travelRestriction, waypointFor } from "../src/systems/wayfinding.js";
import { groundHeight, paintValley } from "../src/systems/terrain.js";

test("one sigil lasts five waves, then the bell waits for a keep or replacement", () => {
  const ring = { phase: "intermission", wave: 0, sigils: [], nextWaveIn: 0, seed: 31, participants: ["host"] };
  assert.equal(chooseSigil(ring, "fang"), true);
  assert.equal(ring.nextWaveIn, 0);
  for (let wave = 1; wave <= 10; wave++) {
    Object.assign(ring, { wave, phase: "wave", exitOpen: false, nextWaveIn: 0 });
    assert.equal(openWaveBreak(ring), true);
    assert.equal(ring.exitOpen, true);
    assert.equal(openWaveBreak(ring), false);
    assert.deepEqual(ring.sigils, ["fang"]);
    if (wave === 5 || wave === 10) {
      assert.equal(ring.nextWaveIn, 0);
      assert.equal(chooseSigil(ring, "unknown"), false);
      const choice = wave === 5 ? "fang" : draft(11, ring.sigils, ring.seed)[0];
      assert.equal(chooseSigil(ring, choice), true);
      assert.deepEqual(ring.sigils, [choice]);
    }
    assert.equal(ring.nextWaveIn, 5);
    assert.equal(chooseSigil(ring, "fang"), false, "the countdown locks the choice");
  }
  assert.ok(!ring.sigils.includes("fang"));
  assert.equal(waveHealing(6, ["bloom"]), 32);
});

test("a seeded draft is reproducible and always offers three fresh sigils", () => {
  const offered = new Set();
  for (const seed of [0, 128, 4294967295]) {
    let equipped = [];
    for (let wave = 1; wave <= 100; wave++) {
      const cards = draft(wave, equipped, seed);
      assert.deepEqual(cards, draft(wave, [...equipped], seed));
      assert.equal(new Set(cards).size, 3);
      for (const id of cards) {
        assert.ok(sigils[id] && !equipped.includes(id));
        offered.add(id);
      }
      equipped = [...equipped.slice(-1), cards[wave % 3]];
    }
  }
  assert.equal(offered.size, Object.keys(sigils).length);
});

test("beacon redraws offer three different options and respect held powers on the next wave", () => {
  for (const equipped of [[], ["wind"], ["bloom", "star"]]) {
    const wave = equipped.length + 1;
    const first = draft(wave, equipped, 9);
    const redraw = draft(wave, equipped, 9, true);
    assert.equal(new Set([...first, ...redraw, ...equipped]).size, 6 + equipped.length);
    assert.deepEqual(redraw, draft(wave, equipped, 9, true));
  }
});

test("formations use real gates, capped reinforcements, boss cadence and a rear oath attack", () => {
  for (let wave = 1; wave <= 40; wave++) {
    for (const size of [1, 3, 8]) {
      const regular = encounter(wave, false, size, 42);
      const oath = encounter(wave, true, size, 42);
      assert.deepEqual(oath.enemies.slice(0, -1), regular.enemies);
      assert.equal(oath.enemies.at(-1).entrance % 4, 2);
      assert.equal(oath.enemies.at(-1).type, "spider");
      assert.ok(oath.speed > regular.speed && oath.enemies.length <= 12);
      assert.equal(regular.enemies.some(e => e.type === "dragon"), wave % 4 === 0);
      assert.ok(regular.enemies.every(e => Number.isInteger(e.entrance) && e.entrance >= 0 && e.delay >= 0));
    }
  }
  assert.ok(encounter(1, false, 1, 0).enemies.every(e => e.entrance % 4 === 0));
});

test("distance bands leave neutral space and strike effects stack only on their triggers", () => {
  const strike = (ids, d, hit = 1, fresh = false) => sigilStrike(ids, 20, d ** 2, hit, fresh);
  assert.equal(strike(["fang"], 4).damage, 30);
  assert.equal(strike(["fang", "star"], 5).damage, 20);
  assert.equal(strike(["star"], 6).damage, 20);
  assert.equal(strike(["star"], 7).damage, 33);
  assert.equal(strike(["glass", "fang"], 2).damage, 42);
  assert.equal(strike(["echo", "frost"], 7, 3, true).damage, 77);
  assert.equal(strike(["echo", "frost"], 7, 4).stun, 0);
  assert.equal(strike(["echo"], 7, 6).stun, 1);
});

test("an oath only increases the portion at risk, flawless adds a personal ten", () => {
  assert.deepEqual(payout(1, false, false), {xp: 26, bonus: 0});
  assert.deepEqual(payout(1, true, true), {xp: 26, bonus: 23});
  assert.deepEqual(payout(2, true, false), {xp: 34, bonus: 17});
  assert.deepEqual(payout(100, true, false), {xp: 194, bonus: 97});
});

test("each lookout has a reachable road endpoint within discovery range and outside its base", () => {
  assert.equal(new Set(beacons.map(b => b.id)).size, 5);
  const points = ridgeRoads.flat();
  for (const mark of beacons) {
    assert.ok(points.some(([x,z]) => beaconAt(x,z,7) === mark && Math.hypot(x-mark.x,z-mark.z) >= 3.5));
    assert.ok(!points.some(([x,z]) => beaconAt(x,z,3) === mark));
  }
});

test("ground sampling matches the rendered triangles, including the shared diagonal", () => {
  const mesh = new THREE.PlaneGeometry(2, 2, 1, 1);
  const p = mesh.attributes.position;
  [0, 4, 8, 20].forEach((height, i) => p.setZ(i, height));
  assert.equal(groundHeight(p, 2, 1, -1, -1), 0);
  assert.equal(groundHeight(p, 2, 1, 0, 0), 6);
  assert.equal(groundHeight(p, 2, 1, .5, .5), 13);
  assert.equal(groundHeight(p, 2, 1, 2, 2), 20);
  paintValley(THREE, mesh, [{id:"mountain"}], () => 1);
  assert.ok(mesh.attributes.color.array.every(Number.isFinite));
  assert.ok(mesh.attributes.color.getX(3) > mesh.attributes.color.getX(1));
});

test("map pins and headings use the same origin and camera orientation", () => {
  const origin = {x:180, z:0};
  assert.deepEqual(mapPin(.5,.5,origin,300,200), origin);
  assert.equal(mapPin(0,0,origin,300,200), null);
  const east = mapPin(.72,.5,origin,300,200);
  assert.equal(bearingTo(origin,east,-Math.PI/2).angle, 0);
  assert.equal(bearingTo(origin,east,0).distance, 150);
});

test("a tracked hunt skips fallen and arena enemies and leads back on completion", () => {
  const from = {x:0,z:0};
  const quest = {id:"spiders",state:"active",giver:"Amara",title:"Hunt",progress:1,target:2};
  const world = {quests:[quest],npcs:[{questId:quest.id, group:{position:{x:5,z:9}}}],
    enemies:[{type:"spider",dead:true,position:from},{type:"spider",activityId:"ring",position:from},
      {type:"spider",position:{x:4,z:1}}]};
  const point = () => waypointFor({questId:quest.id},from,world,()=>[]);
  assert.equal(point().x,4);
  quest.state = "ready";
  assert.deepEqual(point(),{x:5,z:9,label:"Return to Amara"});
  quest.state = "done";
  assert.equal(point(),null);
});

test("travel is confined to safe solo stops", () => {
  assert.equal(travelRestriction({atTown:true}), "");
  for (const key of ["online","inActivity","mounted","fighting"]) {
    assert.ok(travelRestriction({atTown:true,[key]:true}));
  }
  assert.ok(travelRestriction({atTown:false}));
});

test("Crownring adds covering fire and keeps scaling after the factory cap", () => {
  const solo = wave => encounter(wave, false, 1, 42);
  for (const wave of [7, 9, 12, 20, 30]) {
    const plan = solo(wave);
    assert.ok(plan.enemies.some(e => e.type === "banditArcher"));
    assert.ok(encounter(wave, false, 3, 42).health > plan.health);
  }
  for (let wave = 13; wave <= 50; wave++) {
    assert.ok(solo(wave).health > solo(wave-1).health);
    assert.ok(solo(wave).damage > solo(wave-1).damage);
  }
  assert.equal(solo(51).health, solo(50).health);
  assert.equal(solo(51).damage, solo(50).damage);
});
