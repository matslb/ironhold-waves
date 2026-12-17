import test from "node:test";
import assert from "node:assert/strict";
import {
  advanceTechnique, advanceDraw, beginDraw, shotPower, MOVING_DRAW, commitPrimary, resetTechnique, techniqueFor, rollDamage, recoverResource, STEADY_TIME,
  sweepProfile, inSweep, openEnemy, tickEnemyCombat, resolveStrike, interrupt,
  crestRaised, crestCovers, resolveCrest, TIP_DISTANCE, OPEN_TIME, SPARK_TIME, RIPOSTE_TIME, DRAW_TIME
} from "../src/systems/combat.js";
import { defaultCombatTuning as tuning, equipmentDefs } from "../src/content/rpg.js";
import { encounter } from "../src/systems/crownring.js";

const attack = (action, technique = "") => ({ action, technique, tuning });
const strike = (foe, swing, distance = 2) => resolveStrike(foe, swing, distance, 20);

test("one timed guard buys a single extended slash with one guard refund per cleave", () => {
  const knight = { character: "knight", riposteTime: RIPOSTE_TIME };
  advanceTechnique(knight, 1);
  const swing = attack("slash", commitPrimary(knight, tuning));
  assert.equal(swing.technique, "riposte");
  assert.equal(commitPrimary(knight, tuning), "");
  assert.equal(inSweep(sweepProfile("slash", tuning, swing.technique), 3, .9, .7), true);
  assert.equal(inSweep(sweepProfile("slash", tuning), 3, .9, .7), false);
  const first = strike({}, swing);
  assert.equal(first.damage, 45);
  assert.equal(first.guard, tuning.guardOnSlashHit);
  assert.equal(strike({}, swing).guard, 0);
  knight.riposteTime = RIPOSTE_TIME;
  advanceTechnique(knight, RIPOSTE_TIME);
  assert.equal(commitPrimary(knight, tuning), "");
});

test("Ranger chooses rapid follow-ups or a free paced shot, even on an empty bar", () => {
  const ranger = { character: "ranger", mana: tuning.arrowFocusCost };
  resetTechnique(ranger);
  ranger.shotPower = 1;
  const full = attack("arrow", commitPrimary(ranger, tuning));
  assert.equal(strike({}, full).damage, 44);
  assert.equal(ranger.mana, tuning.arrowFocusCost);
  ranger.shotPower = .5;
  const quick = attack("arrow", commitPrimary(ranger, tuning));
  assert.equal(strike({}, quick).mana, 3);
  assert.equal(ranger.mana, 0);
  const weak = attack("arrow", commitPrimary(ranger, tuning));
  ranger.shotPower = 1;
  assert.equal(commitPrimary(ranger, tuning), "draw");
  assert.equal(strike({}, weak).damage, 8, "a later full draw cannot upgrade airborne arrows");
  assert.equal(strike({}, weak).mana, 0);
});

test("a full bolt marks the target for either area spell, with no repeat refund", () => {
  for (const action of ["burst","stormcrown"]) {
    const wizard = { character: "wizard", mana: tuning.lightningManaCost };
    const first = {}, second = {};
    const bolt = attack("lightning", commitPrimary(wizard, tuning));
    assert.equal(strike(first, bolt).mana, 8);
    assert.equal(first.sparkTime, SPARK_TIME);
    assert.equal(wizard.mana, 0);
    const weak = attack("lightning", commitPrimary(wizard, tuning));
    assert.equal(strike(second, weak).damage, 8);
    assert.ok(!second.sparkTime);
    strike(second, attack("lightning"));
    const blast = attack(action);
    const hit = strike(first, blast);
    assert.equal(hit.damage, 50);
    assert.equal(hit.mana, 12);
    assert.equal(strike(second, blast).mana, 0);
    assert.equal(strike(first, attack(action)).damage, 20, "a consumed mark is gone");
    strike(second, attack("lightning"));
    tickEnemyCombat(second, SPARK_TIME);
    assert.equal(strike(second, attack(action)).damage, 20, "old marks expire");
  }
});

test("tip placement, shove and a single opening stack without a permanent stun", () => {
  const enemy = { state: "attack", attackType: "heavy", stunned: 0, attackHitDone: false };
  const jab = attack("thrust");
  const poke = strike(enemy, jab, TIP_DISTANCE - .01);
  assert.equal(poke.stun, 0);
  assert.equal(poke.damage, 20);
  assert.equal(interrupt(enemy, poke.stun), false);
  assert.equal(enemy.state, "attack");
  assert.equal(interrupt(enemy, tuning.shoveStun), true);
  assert.equal(enemy.state, "chase");
  assert.equal(enemy.openTime, OPEN_TIME);
  const tip = strike(enemy, jab, TIP_DISTANCE);
  assert.equal(tip.mana, 6);
  assert.equal(tip.damage, 50);
  assert.equal(strike(enemy, attack("thrust"), TIP_DISTANCE).damage, 33);
  openEnemy(enemy);
  tickEnemyCombat(enemy, OPEN_TIME);
  assert.equal(strike(enemy, attack("thrust")).damage, 20);
});

test("the gold opening is reserved for misses and pre-contact interrupts", () => {
  for (const state of ["attack", "pulse", "lunge", "fire", "draw", "hex", "spit"]) {
    const enemy = { state, attackHitDone: true, attackTimer: .5 };
    assert.equal(interrupt(enemy, .6), false);
    assert.equal(enemy.state, "chase");
    assert.ok(!enemy.openTime);
  }
});

test("a Crest guard protects only the approach and breaks to a stun", () => {
  const foe = { state: "chase", yaw: Math.PI / 2, vanguard: true };
  const hit = (x, stun = 0) => {
    const reward = { damage: 30 };
    if (crestCovers(foe, x, 0)) resolveCrest(foe, stun, reward);
    return reward.damage;
  };
  assert.equal(hit(-1), 30);
  assert.equal(hit(1), 9);
  foe.state = "attack";
  assert.equal(hit(1), 30);
  foe.state = "chase";
  assert.equal(hit(1, .6), 30);
  assert.equal(crestRaised(foe), false);
  assert.equal(foe.openTime, OPEN_TIME);
  tickEnemyCombat(foe, OPEN_TIME);
  assert.equal(crestRaised(foe), true);
  const first = encounter(1, true, 1, 8);
  assert.ok(first.enemies[2].vanguard && !first.enemies.at(-1).vanguard);
  assert.match(first.roster, /Crest guard/);
});

test("every kit resolves damage for every offensive action and rejects unrelated techniques", () => {
  const actions = ["slash","bash","sweep","lightning","burst","frostbind","stormcrown",
    "arrow","pierce","parting","heartseeker","thrust","shove","moulinet","hook","skewer"];
  for (const kit of Object.values(equipmentDefs)) {
    const equipped = { ...tuning, ...kit.tuning };
    for (const action of actions) {
      assert.ok(rollDamage(action, equipped, () => 0) > 0, kit.name + " " + action);
      assert.equal(techniqueFor(action, "unknown"), "");
    }
    assert.equal(techniqueFor("burst", "riposte"), "");
    assert.equal(techniqueFor("pierce", "draw"), "");
  }
});

test("each arrow starts slack and cannot reach full draw on the move or while sliding", () => {
  const archer = { character: "ranger", mana: 0, velocity: {x:0,z:0} };
  resetTechnique(archer);
  assert.ok(beginDraw(archer, "arrow"));
  assert.equal(archer.draw.power, 0);
  advanceDraw(archer, DRAW_TIME + 1, true, true);
  assert.equal(archer.draw.power, MOVING_DRAW);
  archer.velocity.x = 2;
  advanceDraw(archer, 1, true, false);
  assert.equal(archer.draw.power, MOVING_DRAW);
  archer.velocity.x = 0;
  advanceDraw(archer, STEADY_TIME - .01, true, false);
  assert.ok(archer.draw.power < 1);
  advanceDraw(archer, .02, true, false);
  assert.equal(archer.draw.power, 1);
  assert.equal(advanceDraw(archer, .01, false, true), true);
  assert.equal(archer.draw.power, MOVING_DRAW, "stepping on the release frame breaks full draw");
  assert.equal(shotPower("arrow", {shotPower: 2, vx: 5}), MOVING_DRAW);
  assert.equal(techniqueFor("arrow", "draw", MOVING_DRAW), "");
  resetTechnique(archer);
  archer.rollTimer = .3;
  assert.equal(beginDraw(archer, "arrow"), false);
});

test("starter Quick Shot scales from a tap to the moving limit and the stationary anchor", () => {
  const base = rollDamage("arrow", tuning, () => .5);
  function shot(seconds, moving) {
    const actor = {character:"ranger", mana:70};
    beginDraw(actor, "arrow");
    advanceDraw(actor, seconds, true, moving);
    advanceDraw(actor, .01, false, moving);
    actor.shotPower = actor.draw.power;
    const technique = commitPrimary(actor, tuning);
    return resolveStrike({}, {action:"arrow", shotPower:actor.shotPower, technique}, 8, base).damage;
  }
  assert.deepEqual([shot(.14, false), shot(.43, false), shot(1, true), shot(1, false)], [4, 12, 23, 37]);
});

test("release freezes the visible pull and longer draws hit harder for all three arrows", () => {
  for (const kind of ["arrow","pierce","heartseeker"]) {
    const hits = [];
    for (const duration of [.14, .43, .7, DRAW_TIME]) {
      const actor = {character:"ranger", mana:70};
      beginDraw(actor, kind);
      advanceDraw(actor, duration, true, false);
      const power = actor.draw.power;
      assert.equal(advanceDraw(actor, .03, false, false), true);
      assert.equal(actor.draw.power, power);
      const shot = {action:kind, shotPower:power, technique:techniqueFor(kind, "draw", power)};
      hits.push(resolveStrike({},shot,6,50).damage);
    }
    assert.ok(hits.every((n,i) => !i || n > hits[i-1]), kind + " " + hits);
  }
});

test("repeated guided hits neither refresh the mark nor repay Magica", () => {
  const foe = {};
  assert.equal(strike(foe, attack("lightning")).mana, 8);
  tickEnemyCombat(foe, 1);
  const repeat = strike(foe, attack("lightning"));
  assert.equal(repeat.damage, 10);
  assert.equal(repeat.mana, 0);
  assert.equal(foe.sparkTime, SPARK_TIME - 1);
  assert.equal(strike({}, attack("lightning")).damage, 20);
  assert.equal(strike(foe, attack("burst")).damage, 50);
  assert.equal(strike(foe, attack("lightning")).mana, 8);
});

test("basic ranged damage falls off smoothly while full draw and specials keep their range", () => {
  for (const kind of ["lightning", "arrow"]) {
    assert.deepEqual([12, 16, 20, 28].map(d => strike({}, attack(kind), d).damage), [20, 15, 10, 10]);
  }
  assert.equal(strike({}, attack("arrow","draw"), 25).damage, 44);
  for (const kind of ["pierce", "frostbind", "heartseeker"]) {
    assert.equal(strike({}, attack(kind), 26).damage, 20);
  }
});

test("Focus and Magica pause during attacks and rolls while Vigor keeps recovering", () => {
  for (const character of ["wizard", "ranger", "sentinel"]) {
    const actor = { character, attacking: true, manaRegen: 12, mana: 0, maxMana: 30 };
    recoverResource(actor, .5);
    actor.attacking = false;
    actor.rollTimer = .2;
    recoverResource(actor, .25);
    assert.equal(actor.mana, character === "sentinel" ? 9 : 0);
    actor.rollTimer = 0;
    recoverResource(actor, .5);
    assert.equal(actor.mana, character === "sentinel" ? 15 : 6);
    recoverResource(actor, 4);
    assert.equal(actor.mana, 30);
  }
});
