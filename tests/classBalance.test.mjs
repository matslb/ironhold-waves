import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { abilityUnlockLevels, defaultCombatTuning, defaultWeaponByCharacter, equipmentDefs, perkDefs } from "../src/content/rpg.js";
import { helpClassGuide, formatTuningSummary } from "../src/content/help.js";

const source = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");

function setup(character = "knight") {
  const progress = {};
  const noop = () => {};
  const game = vm.createContext({
    defaultCombatTuning, defaultWeaponByCharacter, equipmentDefs, perkDefs, helpClassGuide, formatTuningSummary,
    player: { character, attacking: false, attackCooldown: 0, rollTimer: 0 },
    getCharacterProgress: key => progress[key || character],
    localGodModeEnabled: () => false, handheldMode: false,
    playSfx: noop, showBanner: noop, applyProgressionStats: noop, refreshLocalWeaponModel: noop,
    saveProgress: noop, sendOnlineMessage: noop, serializePlayerState: noop, updateHud: noop
  });
  for (const name of [
    "characterKey", "defaultCharacterProgress", "validEquipmentForCharacter", "availableEquipmentForCharacter",
    "equippedWeapon", "cycleEquippedWeapon", "kitChangeBlocked", "equipKit", "sanitizedCombatProfile",
    "combatTuningFor", "grantEquipmentToCharacter", "currentKitTooltip"
  ]) {
    const start = source.indexOf("  function " + name + "(");
    assert.ok(start >= 0, name);
    vm.runInContext(source.slice(start, source.indexOf("\n  }", start) + 4), game);
  }
  for (const key of Object.keys(defaultWeaponByCharacter)) progress[key] = game.defaultCharacterProgress(key);
  return game;
}

test("starter primaries leave room for precision bonuses and a level-one Wizard combo", () => {
  const { combatTuningFor } = setup();
  for (const [character, skill, average] of [
    ["knight", "slash", 22], ["sentinel", "thrust", 18], ["wizard", "lightning", 21], ["ranger", "arrow", 16]
  ]) {
    const tuning = combatTuningFor(character);
    const base = tuning[skill + "DamageMin"] + tuning[skill + "DamageBonus"];
    assert.equal(base + (tuning[skill + "DamageSpread"] - 1) / 2, average, character);
  }
  assert.equal(abilityUnlockLevels.burst, 1);
  assert.equal(combatTuningFor("wizard").lightningManaCost, 17);
  assert.equal(combatTuningFor("wizard").burstManaCost, 24);
  assert.equal(combatTuningFor("ranger").arrowFocusCost, 11);
  assert.equal(combatTuningFor("ranger").pierceFocusCost, 32);
});

test("each starter retains a unique advantage over every unlock even with both perks", () => {
  const { combatTuningFor } = setup();
  const advantage = { knight: "sweepGuardCost", wizard: "lightningTurnRate", ranger: "arrowSpeed", sentinel: "moulinetRadius" };
  for (const [weaponId, { character }] of Object.entries(equipmentDefs)) {
    if (weaponId === defaultWeaponByCharacter[character]) continue;
    const perks = Object.keys(perkDefs);
    const skill = advantage[character];
    const initial = combatTuningFor(character, { perks })[skill];
    const alternative = combatTuningFor(character, { weaponId, perks })[skill];
    assert.ok(skill.endsWith("Cost") ? initial < alternative : initial > alternative, weaponId);
  }
});

test("perk discounts stack once in either order and preserve kit discounts and penalties", () => {
  const { combatTuningFor } = setup();
  const perks = ["crownford_drill", "briarfall_pathcraft"];
  for (const [weaponId, expected] of Object.entries({
    knight_arming_sword: { bashGuardCost: 16 },
    knight_roadwarden_blade: { bashGuardCost: 22 },
    wizard_briar_focus: { burstManaCost: 15 },
    wizard_oak_staff: { burstManaCost: 19 },
    ranger_briarstring_bow: { pierceFocusCost: 24, rollFocusCost: 16 },
    sentinel_ironshod_halberd: { shoveVigorCost: 12 },
    sentinel_crownring_partisan: { shoveVigorCost: 17 }
  })) {
    for (const order of [perks, [perks[1], ...perks, "unknown"]]) {
      const tuning = combatTuningFor(equipmentDefs[weaponId].character, { weaponId, perks: order });
      for (const [key, value] of Object.entries(expected)) assert.equal(tuning[key], value, weaponId);
    }
  }
});

test("kit readout shows the active class's final ability costs", () => {
  const game = setup("wizard");
  game.grantEquipmentToCharacter("wizard", "wizard_briar_focus");
  game.getCharacterProgress().perks = Object.keys(perkDefs);
  const text = game.currentKitTooltip();
  assert.match(text, /Arcane burst magica cost 15\b/i);
  assert.doesNotMatch(text, /[a-z]ManaCost|[a-z]FocusCost|Shield bash/i);
});

test("attacks, recovery and rolls lock manual swaps without losing a newly earned kit", () => {
  for (const state of ["attacking", "attackCooldown", "rollTimer"]) {
    const game = setup("ranger");
    game.player[state] = state === "attacking" ? true : 0.1;
    const kit = "ranger_briarstring_bow";
    assert.equal(game.grantEquipmentToCharacter("ranger", kit), equipmentDefs[kit].name);
    assert.equal(game.equipKit("ranger", kit), false);
    assert.equal(game.cycleEquippedWeapon(), false);
    assert.equal(game.equippedWeapon(), defaultWeaponByCharacter.ranger);
    game.player[state] = state === "attacking" ? false : 0;
    assert.equal(game.cycleEquippedWeapon(), true);
    assert.equal(game.equippedWeapon(), kit);
  }
});
