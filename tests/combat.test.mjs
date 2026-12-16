import test from "node:test";
import assert from "node:assert/strict";
import {
  advanceTechnique, commitPrimary, resetTechnique, techniqueFor, rollDamage,
  sweepProfile, inSweep, openEnemy, tickEnemyCombat, resolveStrike, interrupt,
  crestRaised, resolveCrest, TIP_DISTANCE, OPEN_TIME, SPARK_TIME, RIPOSTE_TIME, DRAW_TIME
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
  const full = attack("arrow", commitPrimary(ranger, tuning));
  assert.equal(strike({}, full).damage, 37);
  assert.equal(ranger.mana, tuning.arrowFocusCost);
  advanceTechnique(ranger, .53);
  const quick = attack("arrow", commitPrimary(ranger, tuning));
  assert.equal(strike({}, quick).mana, 5);
  assert.equal(ranger.mana, 0);
  const weak = attack("arrow", commitPrimary(ranger, tuning));
  advanceTechnique(ranger, DRAW_TIME);
  assert.equal(commitPrimary(ranger, tuning), "draw");
  assert.equal(strike({}, weak).damage, 11, "a later full draw cannot upgrade airborne arrows");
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
    assert.equal(strike(second, weak).damage, 11);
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
    resolveCrest(foe, { x, z: 0 }, stun, reward);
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
