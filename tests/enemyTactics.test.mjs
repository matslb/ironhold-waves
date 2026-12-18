import { EnemyGroups } from "../src/systems/enemyGroups.js";
import { EnemySeparationGrid } from "../src/systems/enemySeparation.js";
import { defaultCombatTuning } from "../src/content/rpg.js";
import { cylinderContact } from "../src/systems/roomCombat.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import * as tactics from "../src/systems/enemyTactics.js";
import { inSweep, sweepProfile, openEnemy, tickEnemyCombat, interrupt, crestCovers } from "../src/systems/combat.js";

const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
const functions = ["enemyBodyHeight", "projectileSegmentHitsEnemy", "forwardFromYaw", "yawFromDirection", "approachEnemyTarget", "prepareEnemyShot",
  "updateEnemyIntent", "beginEnemyAttack", "playEnemyStateSound", "launchEnemyOrb", "updateEnemyAttack", "tryHitPlayer"];
const host = functions.map(name => {
  const start = source.indexOf("  function " + name + "(");
  assert.ok(start >= 0, name + " found");
  return source.slice(start, source.indexOf("\n  }", start) + 4);
}).join("\n");

function combatFixture(type, distance, lastSwing) {
  const target = { id: "local", position: new THREE.Vector3(0, 0, -distance) };
  const targets = [target], hits = [], fireballs = [];
  const enemy = {
    type, state: "chase", targetId: target.id, yaw: 0, speed: 3, radius: .8,
    position: new THREE.Vector3(0, 10, 0), velocity: new THREE.Vector3(1,0,1),
    exploration: true, awareness: 19, group: new THREE.Group(), health: 100,
    stunned: 0, cooldown: 0, openTime: 0, lastSwing, activityId: "test"
  };
  enemy.group.position.y = type === "dragon" ? 2.85 : 0;
  enemy.group.scale.setScalar(1.1);
  let openings = 0;
  const context = {
    THREE, ...tactics, tmpVec: new THREE.Vector3(), tmpVec2: new THREE.Vector3(), up: new THREE.Vector3(0,1,0),
    clamp: THREE.MathUtils.clamp, lerp: THREE.MathUtils.lerp,
    game: { wave: 1, fireballs }, playPositionalSfx() {}, spawnImpact() {},
    combatTargetGroundY: actor => actor.position.y, wallBetween: () => false,
    combatTargets: () => targets, activeCombatActivity: () => null,
    applyCombatTargetDamage: (actor, damage, guard, direction, push, stun) => hits.push([actor.id,damage,stun]),
    createFireballVisual: data => data, openEnemy(actor) { openEnemy(actor); openings++; }
  };
  runInNewContext(host,context);
  return { context, enemy, target, targets, hits, fireballs, openings: () => openings };
}

function encounter(type, distance, lastSwing, dt = 1 / 60) {
  const fixture = combatFixture(type, distance, lastSwing);
  const { context, enemy, target } = fixture;
  function step() {
    tickEnemyCombat(enemy, dt);
    context.updateEnemyIntent(enemy, target, dt);
    enemy.group.rotation.y = enemy.yaw;
  }
  step();
  const move = tactics.enemyMove(enemy);
  assert.ok(move, type + " entered an attack on high terrain");
  const until = seconds => {
    for (let i=0; i<Math.ceil(seconds / dt); i++) {
      if (enemy.attackTimer >= seconds || !tactics.enemyMove(enemy)) break;
      step();
    }
  };
  return { ...fixture, move, until, step };
}

const physical = [
  ["barbarian","slash"], ["barbarian","heavy","slash"],
  ["bonewarden","slash"], ["bonewarden","heavy","slash"],
  ["bogLurker","heavy"], ["bogLurker","slash","heavy"],
  ["briarBeast","slash"], ["briarBeast","heavy","slash"],
  ["spider","lunge"], ["wisp","pulse"],
  ["bellDiver","slash"], ["sunScorpion","slash"], ["frostHart","slash"]
];
test("all close attacks commit through contact and leave time to counter a miss", () => {
  for (const [type,kind,previous] of physical) {
    for (const evasion of ["stand","sidestep","retreat"]) {
      const { enemy, target, move, until, hits, openings } = encounter(type, 1.6, previous);
      assert.equal(move.kind, kind);
      const contact = move.duration * tactics.STRIKE_AT[kind];
      assert.ok(contact >= .5);
      assert.equal(enemy.velocity.length(), 0);
      until(contact - .05);
      assert.equal(hits.length,0);
      if (evasion === "sidestep") target.position.set(1.6,0,0);
      if (evasion === "retreat") target.position.z = -tactics.attackReach(move,enemy.radius) - .01;
      until(contact + .03);
      assert.ok(Math.abs(enemy.yaw) < .0001, type + " held its facing");
      const miss = evasion === "retreat" || (evasion === "sidestep" && move.arc !== Math.PI);
      assert.equal(hits.length, miss ? 0 : 1, type + " " + kind + " " + evasion);
      assert.equal(openings(), miss ? 1 : 0);
      until(move.duration + .1);
      assert.equal(enemy.state,"chase");
      assert.ok(enemy.cooldown > .4);
      if (miss) assert.ok(enemy.openTime > .4);
      assert.equal(hits.length, miss ? 0 : 1);
      assert.equal(openings(), miss ? 1 : 0);
    }
  }
});

test("melee patterns distinguish a thrust, sweep, long headbutt, and circular slam", () => {
  const thrust = encounter("bonewarden",2).move;
  const sweep = encounter("bonewarden",2,"slash").move;
  assert.ok(thrust.arc < sweep.arc / 2 && thrust.duration < sweep.duration);
  assert.equal(encounter("briarBeast",2.9).move.kind,"heavy");
  assert.equal(encounter("bogLurker",2).move.arc, Math.PI);
  assert.equal(encounter("wisp",2.66).move.kind,"hex");
});

test("pulse and slam hit only allies standing inside the marking, once each", () => {
  for (const type of ["bogLurker","wisp"]) {
    const { move, targets, hits, until, openings } = encounter(type,2);
    targets.push({id:"north",position:new THREE.Vector3(0, -30, 2)},
      {id:"outside",position:new THREE.Vector3(4, 0, 0)});
    until(move.duration);
    assert.deepEqual(hits.map(([id]) => id), ["local","north"]);
    assert.equal(openings(),0);
  }
});

test("all volleys lock yaw and elevation before release and stay straight", () => {
  for (const type of ["banditArcher","sandViper","wisp","dragon"]) {
    for (const rate of [30,60,120]) {
      const { enemy, target, move, until, fireballs } = encounter(type, 10, undefined, 1 / rate);
      const contact = move.duration * tactics.STRIKE_AT[move.kind];
      until(contact - .44);
      target.position.set(9,8,4);
      until(contact - .05);
      assert.equal(fireballs.length, 0);
      until(move.duration);
      assert.equal(fireballs.length, type === "dragon" ? 3 : 1);
      for (const [i,shot] of fireballs.entries()) {
        assert.equal(shot.variant, move.variant);
        assert.equal(shot.turnRate, 0);
        assert.equal(shot.activityId, enemy.activityId);
        const v = new THREE.Vector3(shot.vx,shot.vy,shot.vz).normalize();
        const expected = new THREE.Vector3(-shot.x, move.aimHeight-shot.y, -10-shot.z)
          .normalize().applyAxisAngle(new THREE.Vector3(0,1,0), tactics.DRAGON_VOLLEY_SPREAD[i]);
        assert.ok(v.distanceTo(expected)<1e-6, type + " stayed committed");
      }
    }
  }
});

test("a hard interrupt cancels the attack and cannot leak a shot or hit", () => {
  for (const [type,range] of [["spider",1.6],["dragon",8],["banditArcher",9],["bogLurker",2],
    ["bellDiver",4],["sunScorpion",7],["frostHart",5]]) {
    const { enemy, fireballs, hits, until, step } = encounter(type, range);
    until(.35);
    assert.ok(interrupt(enemy,.6));
    for (let i=0;i<60;i++) step();
    assert.equal(tactics.enemyMove(enemy),undefined);
    assert.equal(hits.length + fireballs.length,0);
  }
});

test("the dragon's centre hits hardest and its recovery exposes a punish", () => {
  const { move, enemy, until, fireballs, openings } = encounter("dragon", 9);
  until(move.duration);
  assert.equal(fireballs.length, 3);
  assert.ok(fireballs[0].damage > fireballs[1].damage);
  assert.equal(fireballs[2].damage, fireballs[1].damage);
  assert.equal(openings(), 1);
  assert.ok(enemy.openTime > 1);
});

test("Bell Diver pressure waves leave a safe pocket inside and reward a full dodge", () => {
  const {move,target,targets,hits,until} = encounter("bellDiver",4);
  assert.equal(move.kind,"heavy");
  target.position.z = -move.inner + .01;
  targets.push({id:"splash",position:new THREE.Vector3(0,0,move.inner+.01)},
    {id:"outer",position:new THREE.Vector3(move.reach+.01,0,0)});
  until(move.duration);
  assert.deepEqual(hits.map(([id]) => id),["splash"]);
  const dodge = encounter("bellDiver",3);
  dodge.target.position.z = -1.4;
  dodge.until(move.duration);
  assert.equal(dodge.openings(),1);
});

test("Frost Hart ice stays at commitment and can hit a second player crossing the circle", () => {
  const {move,enemy,target,targets,hits,until} = encounter("frostHart",7.4);
  assert.equal(move.kind,"heavy");
  assert.ok(move.atTarget);
  assert.equal(enemy.aimDistance,7.4);
  target.position.set(0,0,-4);
  targets.push({id:"cross",position:new THREE.Vector3(1.6,0,-7.4)},
    {id:"out",position:new THREE.Vector3(2,0,-7.4)});
  until(move.duration);
  assert.deepEqual(hits.map(([id]) => id),["cross"]);
});

test("Sun Scorpions commit all three venom lanes together and sting at medium range", () => {
  const sting = encounter("sunScorpion",3);
  assert.equal(sting.move.kind,"heavy");
  sting.target.position.x = 1.4;
  sting.until(sting.move.duration);
  assert.equal(sting.hits.length,0);
  const {move,fireballs,until,target} = encounter("sunScorpion",8);
  assert.equal(move.kind,"spit");
  const contact = move.duration * tactics.STRIKE_AT.spit;
  until(contact-.1);
  target.position.x = 4;
  assert.equal(fireballs.length,0);
  until(contact+.03);
  assert.equal(fireballs.length,3);
  for (const [index,shot] of fireballs.entries()) {
    assert.equal(shot.variant,"venom");
    assert.ok(Math.abs(Math.atan2(-shot.vx,-shot.vz) - move.spread[index]) < 1e-6);
  }
  until(move.duration);
  assert.equal(fireballs.length,3);
});

test("a wounded raider catches a drawing Ranger, while full running or chill breaks pursuit", () => {
  for (const hz of [30, 60, 120]) {
    const dt = 1 / hz;
    const context = { ...tactics, tmpVec2:new THREE.Vector3(), lerp:THREE.MathUtils.lerp };
    runInNewContext(host, context);
    const direction = new THREE.Vector3(1,0,0);
    function chase(speed, chill = 0) {
      const enemy = { type:"barbarian", radius:.7, speed:2.65, hitGrace:5, velocity:new THREE.Vector3(), chill };
      let gap = 7;
      for (let i=0; i<5*hz; i++) {
        context.approachEnemyTarget(enemy, dt, direction, gap);
        gap += (speed - enemy.velocity.x) * dt;
        enemy.velocity.multiplyScalar(Math.pow(.24,dt));
        if (tactics.nextEnemyMove(enemy, gap)) return true;
      }
      return false;
    }
    assert.equal(chase(3.6), true);
    assert.equal(chase(5.8), false);
    assert.equal(chase(3.6, 5), false);
  }
});

test("valley danger and rematches raise enemy stats without inflating XP on repeats", () => {
  const tiers = [[1,0],[2,0],[3,0],[3,3]].map(([tier, rank]) => {
    const enemy = { maxHealth:86, speed:3, damageMul:1.045 };
    tactics.scaleValleyEnemy(enemy, tier, rank);
    assert.equal(enemy.maxHealth, enemy.health);
    return enemy;
  });
  assert.deepEqual(tiers.map(e => e.level), [1,9,19,22]);
  assert.deepEqual(tiers.map(e => e.xpMul), [1,1.6,2.4,2.4]);
  assert.deepEqual(tiers.map(e => e.health), [95,148,215,273]);
  for (let i=1; i<tiers.length; i++) assert.ok(tiers[i].damageMul > tiers[i-1].damageMul);
  const heavy = tactics.enemyMove({ type:"barbarian", state:"attack", attackType:"heavy" });
  assert.ok(Math.round(heavy.damage * tiers[0].damageMul) < 48, "a fresh Wizard survives a meadow heavy");
});

test("a raider or bonewarden braces toward the locked heavy, then drops guard before impact", () => {
  for (const type of ["barbarian","bonewarden"]) {
    const { enemy, move, until, hits } = encounter(type, 1.6, "slash");
    until(.25);
    assert.ok(crestCovers(enemy,0,1));
    assert.ok(!crestCovers(enemy,0,-1));
    until(move.duration * .54);
    assert.ok(!crestCovers(enemy,0,1));
    assert.equal(hits.length,0);
    until(move.duration);
    assert.equal(hits[0][2], type === "barbarian" ? .48 : undefined);
  }
});

test("only marked heavy blows can stun and each gives at least 750 ms of warning", () => {
  for (const [type, distance, previous] of [["barbarian",1.6,"slash"],["briarBeast",2.9],
    ["bogLurker",1.6],["bellDiver",4]]) {
    const {move, hits, until} = encounter(type, distance, previous);
    assert.ok(move.duration * tactics.STRIKE_AT.heavy >= .75);
    until(move.duration);
    assert.ok(hits[0][2] >= .45 && hits[0][2] <= .6);
    assert.ok(!encounter(type, 1.6, "heavy").move.stun);
  }
});

test("agile foes physically dodge an incoming arrow but a second shot can hit", () => {
  for (const hz of [30,60,120]) for (const type of ["banditArcher","sandViper","spider"]) {
    const context = { ...tactics, cylinderContact, clamp:THREE.MathUtils.clamp, tmpVec:new THREE.Vector3(),
      wallBetween:()=>false, spawnImpact(){}, playPositionalSfx(){}, game:{playerProjectiles:[]} };
    runInNewContext(host,context);
    const enemy = { type, state:"chase", radius:.72, velocity:new THREE.Vector3(),
      position:new THREE.Vector3(), group:new THREE.Group() };
    const target = {position:new THREE.Vector3(0,0,-8)};
    const shot = {group:new THREE.Group(), velocity:new THREE.Vector3(0,0,30), life:1, radius:.42};
    context.game.playerProjectiles.push(shot);
    const p = shot.group.position;
    p.set(0,.8,-8);
    context.updateEnemyIntent(enemy,target,1/hz);
    assert.ok(enemy.stepTime > 0);
    for (let i=0;i<hz*.3;i++) {
      if (i) tickEnemyCombat(enemy,1/hz);
      enemy.position.addScaledVector(enemy.velocity,1/hz);
      enemy.velocity.multiplyScalar(.24**(1/hz));
      const from = p.clone();
      p.addScaledVector(shot.velocity,1/hz);
      assert.ok(!context.projectileSegmentHitsEnemy(shot,enemy,from.x,from.y,from.z));
    }
    assert.ok(Math.abs(enemy.position.x) > 1.4 && Math.abs(enemy.position.x) < 2.2);
    p.set(enemy.position.x,.8,0);
    assert.ok(context.projectileSegmentHitsEnemy(shot,enemy,p.x,p.y,-2));
    assert.ok(!tactics.tryEvade(enemy,{swing:"slash",yaw:0},2,{x:0,z:1}));
  }
});

test("a sidestep requires a real threat and cannot erase an opening, freeze or committed attack", () => {
  const foe = {type:"spider",state:"chase",velocity:new THREE.Vector3()};
  const dodge = (overrides, yaw=0, swing="slash") =>
    tactics.tryEvade({...foe,...overrides},{swing,yaw},2,{x:0,z:1});
  for (const state of [{state:"lunge"},{openTime:.1},{chill:.2},{stunned:.5},{type:"barbarian"}]) {
    assert.ok(!dodge(state));
  }
  assert.ok(!dodge({},Math.PI));
  assert.ok(!dodge({},0,"sweep"));
  assert.ok(dodge({}));
  assert.ok(foe.velocity.z < -7);
  assert.ok(dodge({},0,"thrust"));
  assert.ok(Math.abs(foe.velocity.x) > 7);
});

// Same per-enemy order as the host on flat terrain, including crowd forces
// and drag. Keep attack cooldown rolls fixed when comparing frame rates.
function meleeApproach(hz, offsets, groups) {
  const dt = 1 / hz;
  const { context, enemy, target, hits } = combatFixture("barbarian", 11);
  context.Math = Object.assign(Object.create(Math), { random: () => .5 });
  const foes = context.game.enemies = offsets.map((x, i) => ({
    ...enemy, netId: "raider" + i, position: new THREE.Vector3(x, 10, 0),
    group: new THREE.Group(), velocity: new THREE.Vector3()
  }));
  const grid = new EnemySeparationGrid();
  const sword = sweepProfile("slash", defaultCombatTuning);
  const contacts = [], struck = new Set();
  let spread = 0;
  for (let frame = 0; frame < 8 * hz; frame++) {
    groups?.begin(dt);
    grid.rebuild(foes);
    for (const foe of foes) {
      tickEnemyCombat(foe, dt);
      foe.cooldown = Math.max(0, foe.cooldown - dt);
      const count = hits.length, yaw = foe.yaw, committed = tactics.enemyMove(foe);
      context.updateEnemyIntent(foe, target, dt, groups);
      if (committed) {
        assert.equal(foe.yaw, yaw, "a committed swing keeps its facing");
        assert.equal(foe.velocity.lengthSq(), 0, "a committed swing keeps its footing");
      }
      if (hits.length > count) {
        contacts.push(frame / hz);
        struck.add(foe);
      }
      if (!tactics.enemyMove(foe)) grid.apply(foe, .2, .45, 2.4 * dt * 60);
      else if (!foe.attackHitDone && !struck.has(foe)) {
        // Can the hero reach this attacker with the starter sword when facing it?
        const d = Math.hypot(foe.position.x, foe.position.z - target.position.z);
        if (inSweep(sword, d, 1, foe.radius)) foe.exposed = (foe.exposed || 0) + dt;
      }
      foe.position.addScaledVector(foe.velocity, dt);
      foe.velocity.multiplyScalar(.24 ** dt);
      grid.update(foe);
    }
    const x = foes.map(foe => foe.position.x);
    spread = Math.max(spread, Math.min(-Math.min(...x), Math.max(...x)));
  }
  return { contacts, spread, attackers: struck.size, windows: foes.map(e => e.exposed || 0),
    positions: foes.map(e => e.position.x) };
}

test("raiders split around a stationary hero and close for staggered, punishable swings", () => {
  for (const hz of [30, 60, 120]) {
    const { contacts, spread, attackers, windows, positions } = meleeApproach(hz, [0, -2, 2], new EnemyGroups());
    assert.ok(spread > 3, "both sides widen their approach at " + hz + " Hz");
    assert.ok(positions[1] < -1 && positions[2] > 1, "flankers stay on opposite sides during melee");
    assert.equal(attackers, 3, "each flanker closes and connects");
    assert.ok(windows.every(t => t > .3), "the hero has time to answer with a sword");
    assert.ok(contacts.length >= 6, "the group keeps pressing after the first exchange");
    assert.ok(contacts.every((t, i) => !i || t - contacts[i-1] > .3), "hits are spaced out");
  }
});

test("a lone raider keeps its direct pursuit and attack timing with group tactics enabled", () => {
  assert.deepEqual(meleeApproach(60, [0], new EnemyGroups()), meleeApproach(60, [0]));
});

test("wild levels reflect the spawn roll and outer valley growth without overriding authored guards", () => {
  function spawn(spawnWave, veteran, level) {
    const foe = { maxHealth:88, speed:3, spawnWave, level };
    tactics.scaleValleyEnemy(foe, 3, 0, veteran);
    return foe;
  }
  assert.equal(spawn(3,0).level, 21);
  const wild = spawn(3,1), guard = spawn(3,1,48);
  assert.equal(wild.level, 46);
  assert.equal(guard.level, 48);
  assert.equal(guard.maxHealth,wild.maxHealth);
  assert.equal(guard.damageMul,wild.damageMul);
});
