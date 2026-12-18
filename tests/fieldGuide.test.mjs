import test from "node:test";
import assert from "node:assert/strict";
import { actionIcons, helpClassGuide } from "../src/content/help.js";
import { abilityDescriptions, abilityDisplayNames, abilityUnlockLevels, defaultCombatTuning } from "../src/content/rpg.js";
import { controllerLabels } from "../src/core/controls.js";
import { guideSkills } from "../src/systems/fieldGuide.js";

test("hero guides match the five action slots and cover every skill once", () => {
  const slots = {
    knight: ["slash", "block", "bash", "resolve", "sweep"],
    wizard: ["lightning", "burst", "potion", "frostbind", "stormcrown"],
    ranger: ["arrow", "roll", "pierce", "parting", "heartseeker"],
    sentinel: ["thrust", "shove", "moulinet", "hook", "skewer"]
  };
  const ids = [];
  for (const page of helpClassGuide) {
    assert.deepEqual(page.abilities.map(a => a.id), slots[page.character]);
    for (const { id, touch, keys, hint } of page.abilities) {
      assert.ok(touch && keys && hint && abilityDescriptions[id] && abilityDisplayNames[id], id);
      assert.match(actionIcons[id], /^<svg /);
      ids.push(id);
    }
  }
  assert.deepEqual(ids.sort(), Object.keys(abilityUnlockLevels).sort());
});

test("hero pages use the viewed hero’s unlocks, discounted costs and input mode", () => {
  const wizard = helpClassGuide.find(p => p.character === "wizard");
  const ranger = helpClassGuide.find(p => p.character === "ranger");
  const progress = { level: 8, tuning: { ...defaultCombatTuning, burstManaCost: 15 } };
  const spells = guideSkills(wizard, progress, true);
  assert.deepEqual(spells.map(s => s.control), ["Bolt", "Burst", "Draught", "Frost", "Storm"]);
  assert.deepEqual(spells.filter(s => s.locked).map(s => s.id), ["stormcrown"]);
  assert.equal(spells[1].cost, 15);
  const arrows = guideSkills(ranger, progress, false);
  assert.deepEqual(arrows.map(s => s.control), ["LMB","RMB / Shift","Q / MMB","F","C"]);
  assert.deepEqual(guideSkills(ranger, progress, false, controllerLabels("Xbox")).map(s => s.control), ["RT","LT","RB","B","LB"]);
  assert.deepEqual(guideSkills(ranger, progress, true, controllerLabels("DualSense")).map(s => s.control), ["R2","L2","R1","○","L1"]);
  assert.deepEqual(arrows.filter(s => s.locked).map(s => s.id), ["heartseeker"]);
  assert.ok(guideSkills(wizard, { ...progress, level: 1, unlocked: true }, true).every(s => !s.locked));
});
