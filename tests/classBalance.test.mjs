import { readWeaponSlots, changeWeaponSlot } from "../src/systems/weaponSlots.js";
import { weaponReadout } from "../src/systems/weaponStats.js";
import { questRewardText } from "../src/content/localHelp.js";
import { familiarId, selectedFamiliar } from "../src/systems/familiars.js";
import { mountIds, mountUnlocked } from "../src/systems/mounts.js";
import { readChimes } from "../src/systems/skyIsles.js";
import { readMoonwake } from "../src/systems/moonwake.js";
import { caverns } from "../src/systems/caverns.js";
import { resolveKitStrike, tickKitStatus } from "../src/systems/kitCombat.js";
import {readPurse, marketApparel} from "../src/systems/market.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { PARRY_WINDOW, PARRY_RECOVERY, herbSlotsForLevel, POTION_SLOT_UNLOCK_LEVELS, POTION_INVENTORY_CAPACITY } from "../src/config/gameplay.js";
import {
  abilityDisplayNames, maxLevel, trainedTuning, trainingFor, perkAtLevel, weaponLevel, abilityUnlockLevels,
  apparelDefs, frostKits, defaultCombatTuning, defaultWeaponByCharacter, equipmentDefs, perkDefs, questGear, xpForLevel
} from "../src/content/rpg.js";
import { helpClassGuide, formatTuningSummary, helpSourceLabels } from "../src/content/help.js";
import { advanceDraw, beginDraw, shotPower, advanceTechnique, commitPrimary, recoverResource, resolveStrike, rollDamage, techniqueFor, tickEnemyCombat, sweepProfile, inSweep, skillWaitsForPrimary } from "../src/systems/combat.js";
import { contactBeat } from "../src/systems/heroMotion.js";
import { MathUtils, Vector3 } from "../src/vendor/three-0.160.0.module.min.js";

const source = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");

function setup(character = "knight", level = 1) {
  const progress = {};
  const noop = () => {};
  const game = vm.createContext({
    readWeaponSlots, changeWeaponSlot, weaponReadout, readChimes, mountIds, familiarId, selectedFamiliar, caverns, readMoonwake, readPurse, marketApparel, abilityDisplayNames, maxLevel, trainedTuning, trainingFor, perkAtLevel, weaponLevel,
    herbSlotsForLevel, POTION_SLOT_UNLOCK_LEVELS, POTION_INVENTORY_CAPACITY,
    defaultCombatTuning, defaultWeaponByCharacter, equipmentDefs, apparelDefs, frostKits, perkDefs, helpClassGuide, formatTuningSummary,
    progression: { exploration: {} }, xpForLevel, abilityUnlockLevels, questGear,
    advanceDraw, beginDraw, shotPower, canUseHandheldControls: () => true,
    holdingBow: () => false, remoteDuration: { arrow:.34, pierce:.52, heartseeker:.7 },
    advanceTechnique, commitPrimary, recoverResource, techniqueFor, contactBeat, skillWaitsForPrimary, PARRY_WINDOW, PARRY_RECOVERY,
    keys: new Set(), handheldInput: null, padInput: null, padLabels: null, online: { localId: "test" }, clock: { elapsedTime: 0 },
    playerAimPitch: () => 0, movementInputX: () => 0, movementInputZ: () => 0,
    hasSigil: () => false, localPlayerInSharedActivity: () => false, arenaRadius: 45,
    tmpVec: new Vector3(), tmpVec2: new Vector3(), lerp: MathUtils.lerp, clamp: MathUtils.clamp,
    updatePlayerHealthRegen: noop, poseHero: noop, poseRiderLegs: noop, settleRoll: noop,
    updateCharacterGrips: noop, updateWizardCastLight: noop, showAbilityLocked: noop,
    game: { state: "playing", cameraYaw: 0 }, questDialog: { hidden: true }, isPlayerMounted: () => false,
    sendOnlineAction: noop, captureRangedAim: noop,
    player: {
      character, attacking: false, attackCooldown: 0, secondaryCooldown: 0, payoffCooldown: 0, rollTimer: 0,
      position: new Vector3(), velocity: new Vector3(), yaw: 0, group: { position: new Vector3(), rotation: {} },
      body: { material: { emissive: { setRGB: noop } } }, castGlow: {}, burstRing: {},
      hitFlash: { scale: new Vector3(), material: {} }, hurtTimer: 0
    },
    getCharacterProgress: key => progress[key || character],
    localGodModeEnabled: () => false, handheldMode: false,
    playSfx: noop, showBanner: noop, spawnImpact: noop, refreshLocalWeaponModel: noop,
    saveProgress: noop, sendOnlineMessage: noop, serializePlayerState: noop, updateHud: noop
  });
  for (const name of [
    "herbCapacity", "herbCount", "gainHerb", "spendHerbs",
    "potionSlotsUnlockedForLevel", "characterLevelUnlocks", "potionSlotUnlocks", "sortUnlocks", "abilityDisplayName", "nextUnlockText", "applyDeathLevelPenalty",
    "characterKey", "characterDisplayName", "describeSave", "defaultCharacterProgress", "validEquipmentForCharacter", "availableEquipmentForCharacter",
    "equipmentIdsForCharacter", "equippedWeapon", "assignWeaponSlot", "useWeaponSlot", "cycleEquippedWeapon", "kitChangeBlocked", "equipKit", "sanitizedCombatProfile",
    "combatTuningFor", "readWeapon", "grantEquipmentToCharacter", "currentKitTooltip", "hasDelveGear", "claimDelveGear",
    "grantPerkToCharacter", "grantRpgRewardForQuest", "numberOrZero", "getCharacterLevel", "levelFromXp",
    "applyProgressionStats", "levelRewardText", "awardExplorationXp", "progressionStatsFor", "wizardPotionTier", "hasAbility", "abilityUnlockLevel", "startAttack", "releaseBow", "startSecondaryAbility",
    "commitAttack", "abilityReadyForUse", "startPayoffAbility", "updatePlayer", "forwardFromYaw", "localAttack",
    "updateAttackInput", "performPlayerAction", "clearAttackInput", "specialAbilityId", "utilityAbilityId", "payoffAbilityId",
    "startKnightBash", "startRangerPierce", "startSentinelMoulinet", "startUtilityAbility",
    "normalizeCharacterProgress", "normalizeProgression", "defaultProgression"
  ]) {
    const start = source.indexOf("  function " + name + "(");
    assert.ok(start >= 0, name);
    vm.runInContext(source.slice(start, source.indexOf("\n  }", start) + 4), game);
  }
  for (const key of Object.keys(defaultWeaponByCharacter)) progress[key] = game.defaultCharacterProgress(key);
  progress[character].xp = xpForLevel(level);
  return game;
}

test("starter primaries leave room for precision bonuses and a level-one Wizard combo", () => {
  const { combatTuningFor } = setup();
  for (const [character, skill, average] of [
    ["knight", "slash", 22], ["sentinel", "thrust", 17], ["wizard", "lightning", 21], ["ranger", "arrow", 17]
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

test("Torren upgrades every starter without sacrificing its strengths, with or without perks", () => {
  for (const {character, abilities} of helpClassGuide) {
    const starter = equipmentDefs[defaultWeaponByCharacter[character]];
    const reward = equipmentDefs[questGear.raiders.kits[character]];
    const primary = abilities[0].id;
    for (const perks of [[], Object.keys(perkDefs)]) {
      for (let level = 1; level <= maxLevel; level++) {
        const before = trainedTuning(starter, perks, level);
        const after = trainedTuning(reward, perks, level);
        for (const key of Object.keys(before)) {
          const lower = /Cost$|Cooldown$/.test(key);
          assert.ok(lower ? after[key] <= before[key] : after[key] >= before[key], reward.name + " " + key);
        }
        assert.ok(rollDamage(primary, after, () => .5) > rollDamage(primary, before, () => .5));
      }
    }
  }
});

test("Roadwarden outshoots Ash on a full draw as soon as Torren grants it", () => {
  const game = setup("ranger", 3);
  game.grantRpgRewardForQuest("raiders");
  const hit = () => {
    const tuning = game.combatTuningFor();
    const attack = { action:"arrow", technique:"draw", shotPower:1, tuning };
    const damage = resolveStrike({}, attack, 8, rollDamage("arrow", tuning, () => .5)).damage;
    assert.equal(game.readWeapon().rows[0].score, damage);
    return [damage, tuning.arrowSpeed, tuning.arrowSpeed * tuning.arrowLife];
  };
  assert.deepEqual(hit(), [37, 31, 46.5]);
  assert.ok(game.equipKit("ranger", "ranger_roadwarden_bow"));
  assert.deepEqual(hit(), [40, 32, 48]);
});

test("journal weapons stay in level order while cycling follows the assigned slots", () => {
  for (const {character, abilities} of helpClassGuide) {
    const game = setup(character);
    const order = [defaultWeaponByCharacter[character], questGear.raiders.kits[character],
      questGear.crownringTrial.kits[character], questGear.briarStalkers.kits[character], frostKits[character]];
    for (const id of order.slice(1).reverse()) game.grantEquipmentToCharacter(character, id, false);
    const progress = game.getCharacterProgress();
    const saved = [...progress.unlockedEquipment];
    const shortcuts = [order[0],order[4],order[2],order[1],order[3]];
    shortcuts.slice(1).forEach((id,i) => game.assignWeaponSlot(character, i+1, id));
    for (const level of [1, 5, 13, 20, 26, maxLevel]) {
      progress.xp = xpForLevel(level);
      assert.deepEqual([...game.availableEquipmentForCharacter(character, true)], order);
      for (const id of [...shortcuts.slice(1), shortcuts[0]]) {
        assert.ok(game.cycleEquippedWeapon());
        assert.equal(game.equippedWeapon(), id);
      }
      assert.deepEqual([...progress.unlockedEquipment], saved);
      const hits = order.map(id => rollDamage(abilities[0].id, game.combatTuningFor(character, {weaponId:id}), () => .5));
      assert.deepEqual(hits, [...hits].sort((a,b) => a - b), character + " level " + level);
    }
    const baseDamage = order.map(id => rollDamage(abilities[0].id, trainedTuning(equipmentDefs[id], [], 1), () => .5));
    assert.deepEqual(baseDamage.map(n => n - baseDamage[0]), [0,1,2,3,4]);
  }
});

test("perk discounts stack once in either order and preserve kit discounts and penalties", () => {
  const { combatTuningFor } = setup();
  const perks = ["crownford_drill", "briarfall_pathcraft"];
  for (const [weaponId, expected] of Object.entries({
    knight_arming_sword: { bashGuardCost: 18 },
    knight_roadwarden_blade: { bashGuardCost: 18 },
    wizard_briar_focus: { burstManaCost: 15 },
    wizard_oak_staff: { burstManaCost: 19 },
    ranger_briarstring_bow: { pierceFocusCost: 23, rollFocusCost: 15 },
    sentinel_ironshod_halberd: { shoveVigorCost: 11 },
    sentinel_crownring_partisan: { shoveVigorCost: 16 }
  })) {
    for (const order of [perks, [perks[1], ...perks, "unknown"]]) {
      const tuning = combatTuningFor(equipmentDefs[weaponId].character, { weaponId, perks: order, level:maxLevel });
      for (const [key, value] of Object.entries(expected)) assert.equal(tuning[key], value, weaponId);
    }
  }
});

test("kit readout shows the active class's final ability costs", () => {
  const game = setup("wizard", maxLevel);
  game.grantEquipmentToCharacter("wizard", "wizard_briar_focus");
  game.getCharacterProgress().perks = Object.keys(perkDefs);
  const text = game.currentKitTooltip();
  assert.match(text, /Briar Focus · Weapon Lv 20/);
  assert.match(text, /Arcane burst magica cost 15\b/i);
  assert.doesNotMatch(text, /[a-z]ManaCost|[a-z]FocusCost|Shield bash/i);
});

test("attacks, recovery and rolls lock manual swaps without losing a newly earned kit", () => {
  for (const state of ["attacking", "attackCooldown", "rollTimer"]) {
    const game = setup("ranger");
    game.player[state] = state === "attacking" ? true : 0.1;
    const kit = "ranger_briarstring_bow";
    assert.equal(game.grantEquipmentToCharacter("ranger", kit), equipmentDefs[kit].name);
    game.assignWeaponSlot("ranger",4,kit);
    assert.equal(game.useWeaponSlot(4), false);
    assert.equal(game.equipKit("ranger", kit), false);
    assert.equal(game.cycleEquippedWeapon(), false);
    assert.equal(game.equippedWeapon(), defaultWeaponByCharacter.ranger);
    game.player[state] = state === "attacking" ? false : 0;
    assert.equal(game.cycleEquippedWeapon(), true);
    assert.equal(game.equippedWeapon(), kit);
  }
});

function combo(character = "knight", level = 15) {
  const g = setup(character, level), p = g.player, actions = [], hits = [];
  g.game.exploration = {};
  Object.assign(p, g.progressionStatsFor(), { guardRegen:0, manaRegen:0, parryRecovery:0, utilityCooldown:0 });
  p.guard = p.maxGuard;
  p.mana = p.maxMana;
  g.sendOnlineAction = action => actions.push(action);
  g.releaseAttack = attack => hits.push(attack.action);
  g.startAttack();
  function advance(frames, fps = 60) {
    for (let i = 0; i < frames; i++) {
      g.updateAttackInput();
      g.updatePlayer(1 / fps);
    }
  }
  return { g, p, actions, hits, advance, tap:g.performPlayerAction };
}

test("one bash beats held slash on the first available frame and spends guard once", () => {
  for (const fps of [30, 60, 120]) {
    const { g, p, actions, hits, advance, tap } = combo();
    g.handheldInput = { state:{ attackHeld:true } };
    const ready = Math.ceil(p.attackCooldown * fps);
    advance(2, fps);
    tap("special");
    advance(ready - 2, fps);
    assert.deepEqual(actions, ["slash"]);
    assert.deepEqual(hits, ["slash"]);
    assert.equal(p.guard, p.maxGuard);
    advance(1, fps);
    assert.deepEqual(actions, ["slash", "bash"]);
    advance(fps, fps);
    assert.deepEqual(hits, ["slash", "bash", "slash"]);
    assert.equal(p.guard, p.maxGuard - g.combatTuningFor().bashGuardCost);
  }
});

test("latest ready skill wins, with utilities available before primary cooldown ends", () => {
  for (const [hero, skill] of [["wizard","frostbind"], ["sentinel","hook"]]) {
    const { g, p, actions, advance, tap } = combo(hero);
    const primary = p.attackKind;
    tap("payoff");
    tap("utility");
    if (hero === "wizard") {
      let dropped = false;
      g.dropWizardHealthPotion = () => { dropped = true; };
      tap("special");
      assert.ok(dropped);
    }
    advance(Math.ceil(p.attackDuration * 60));
    assert.ok(p.attackCooldown > 0);
    assert.deepEqual(actions, [primary]);
    advance(1);
    assert.deepEqual(actions, [primary, skill]);
  }
  const { p, actions, advance, tap } = combo();
  tap("special");
  tap("payoff");
  tap("utility");
  assert.ok(p.resolveTimer > 0);
  advance(60);
  assert.deepEqual(actions, ["slash", "resolve", "sweep"]);
});

test("guard, input reset and stun cancel a queued skill but preserve primary contact", () => {
  for (const cancel of ["guard", "clear", "stun"]) {
    const { g, p, actions, hits, advance, tap } = combo();
    tap("special");
    assert.equal(p.queuedSkill, "special");
    if (cancel === "guard") tap("secondary");
    if (cancel === "clear") g.clearAttackInput();
    if (cancel === "stun") p.stunTime = .2;
    advance(60);
    assert.equal(p.queuedSkill, null);
    assert.deepEqual(actions, ["slash"]);
    assert.deepEqual(hits, ["slash"]);
    if (cancel === "guard") assert.ok(p.blocking);
  }
});

test("locked and cooling skills cannot displace a bash, which still checks guard at cast time", () => {
  for (const level of [3, 15]) {
    const { p, actions, advance, tap } = combo("knight", level);
    if (level === 15) p.payoffCooldown = .2;
    tap("special");
    tap("payoff");
    assert.equal(p.queuedSkill, "special");
    p.guard = 0;
    advance(60);
    assert.deepEqual(actions, ["slash"]);
    assert.equal(p.queuedSkill, null);
  }
});

test("a ranger can queue the next draw only after releasing the arrow", () => {
  const { g, p, actions, advance, tap } = combo("ranger");
  g.holdingBow = () => true;
  advance(15);
  tap("special");
  assert.ok(!p.queuedSkill && p.draw.kind === "arrow");
  g.holdingBow = kind => kind === "pierce";
  advance(1);
  const focus = p.mana;
  tap("special");
  assert.equal(p.queuedSkill, "special");
  advance(36);
  assert.equal(p.draw.kind, "pierce");
  assert.equal(p.mana, focus);
  g.holdingBow = () => false;
  advance(1);
  assert.deepEqual(actions, ["arrow", "pierce"]);
  assert.equal(p.mana, focus - g.combatTuningFor().pierceFocusCost);
});

// Controlled single-target comparison at 60 Hz. Use the actual player loop and
// midpoint damage at each contact, assuming every shot lands. Keep spacing
// constant and exclude travel time, incoming attacks, sigils and consumables.
function spar(character, level, weaponId = defaultWeaponByCharacter[character], seconds = 18, deliberate = true) {
  const game = setup(character, level);
  if (level >= 5) game.grantRpgRewardForQuest("cityWrits");
  if (level >= 9) game.grantRpgRewardForQuest("briarStalkers");
  game.grantEquipmentToCharacter(character, weaponId);
  const tuning = game.combatTuningFor(), actor = game.player;
  Object.assign(actor, game.progressionStatsFor());
  actor.mana = actor.maxMana;
  actor.guard = actor.maxGuard;
  game.holdingBow = () => deliberate && actor.draw.power < 1;
  const distance = character === "sentinel" && deliberate ? 3 : character === "ranger" ? 8 : 2;
  const foe = {health:5000,maxHealth:5000};
  let total = 0, hits = 0, overloads = 0, burn;
  const world = {enemies:[foe], ignite:(_,t) => {
    burn = {ticks:t.pierceBurnTicks, damage:t.pierceBurnTickDamage, time:t.pierceBurnTickInterval, interval:t.pierceBurnTickInterval};
  }};
  game.releaseAttack = attack => {
    const { action, technique } = attack;
    const profile = sweepProfile(action, tuning, technique);
    if (profile) assert.ok(inSweep(profile, distance, 1, .4), weaponId + " " + action);
    const reward = resolveStrike(foe, attack, distance, rollDamage(action, tuning, () => .5));
    if (reward.label === "Overload") overloads++;
    resolveKitStrike(foe,attack,reward,distance,"test",world);
    total += reward.damage;
    actor.mana = Math.min(actor.maxMana, actor.mana + reward.mana);
    hits++;
  };
  for (let frame = 0; frame < seconds * 60; frame++) {
    if (!actor.attacking) {
      if (character === "wizard" && deliberate) {
        if (foe.sparkTime > 0) game.startSecondaryAbility();
        else if (actor.mana >= tuning.lightningManaCost) game.startAttack();
      } else if (!actor.draw) game.startAttack();
    }
    tickEnemyCombat(foe, 1 / 60);
    tickKitStatus(foe, 1 / 60);
    if (burn?.ticks && (burn.time -= 1/60) <= 0) {
      total += burn.damage;
      burn.ticks--;
      burn.time = burn.interval;
    }
    game.updatePlayer(1 / 60);
  }
  return { dps: total / seconds, hits, overloads, mana: actor.mana };
}

test("positioning and class techniques pay off at early, mid, late and maximum level", () => {
  for (const level of [1, 5, 9, 15, 20, 23, 27, 30]) {
    const knight = spar("knight", level).dps;
    const tip = spar("sentinel", level).dps;
    const close = spar("sentinel", level, undefined, 18, false).dps;
    const ranged = spar("ranger", level).dps;
    const combo = spar("wizard", level);
    const bolts = spar("wizard", level, undefined, 18, false).dps;
    // The shield user wins in close quarters. Precision pokes win at reach,
    // while the safer full draws stay competitive without beating melee.
    assert.ok(close < knight && tip > knight && tip < knight * 1.2, "Sentinel " + level);
    assert.ok(ranged > knight * .72 && ranged < knight, "Ranger " + level);
    assert.ok(combo.overloads > 0 && combo.dps > bolts * 1.5, "Wizard combo " + level);
    assert.ok(combo.dps > knight * .75 && combo.dps < knight * 1.6, "Wizard " + level);
  }
});

test("at maximum Focus, every bow still rewards a steady draw over continuous Quick Shots", () => {
  for (const [id, kit] of Object.entries(equipmentDefs)) {
    if (kit.character !== "ranger") continue;
    const steady = spar("ranger", 30, id);
    const rapid = spar("ranger", 30, id, 18, false);
    assert.ok(rapid.hits > steady.hits && steady.dps > rapid.dps * 1.04, id);
    assert.ok(steady.mana > rapid.mana, id);
  }
});

test("Skewer justifies the recovery time even against perfectly spaced thrusts", () => {
  for (const [id, kit] of Object.entries(equipmentDefs)) {
    if (kit.character !== "sentinel") continue;
    const game = setup("sentinel", abilityUnlockLevels.skewer);
    game.grantEquipmentToCharacter("sentinel", id);
    const actor = game.player, tuning = game.combatTuningFor();
    actor.mana = game.progressionStatsFor().maxMana;
    assert.equal(game.startPayoffAbility(), true);
    const damage = rollDamage(actor.attackKind, tuning, () => .5);
    assert.ok(damage / actor.attackCooldown > spar("sentinel", abilityUnlockLevels.skewer, id).dps * 1.2, id);
  }
});

test("kit quests give every class a choice, showing only the active hero's unlocks", () => {
  const game = setup("sentinel");
  for (const [id, { kits, perk }] of Object.entries(questGear)) {
    const names = [kits && equipmentDefs[kits.sentinel].name, perk && perkDefs[perk].name].filter(Boolean);
    assert.deepEqual([...game.grantRpgRewardForQuest(id)], names);
    assert.equal(game.grantRpgRewardForQuest(id).length, 0);
  }
  for (const [character, starter] of Object.entries(defaultWeaponByCharacter)) {
    const progress = game.getCharacterProgress(character);
    assert.equal(progress.equipment.weapon, starter);
    assert.equal(new Set(progress.unlockedEquipment).size, 4);
    assert.equal(progress.perks.length, 2);
    for (const id of progress.unlockedEquipment) assert.ok(helpSourceLabels[id], id);
  }
  const tuning = id => game.combatTuningFor(equipmentDefs[id].character, { weaponId: id, level:maxLevel });
  const bow = tuning("ranger_roadwarden_bow"), ash = tuning("ranger_ash_bow");
  assert.ok(bow.partingCooldown < ash.partingCooldown && bow.kitManaBonus > ash.kitManaBonus);
  assert.ok(bow.arrowSpeed > ash.arrowSpeed && bow.kitMoveSpeedMul === ash.kitMoveSpeedMul);
  const glaive = tuning("sentinel_roadwarden_glaive"), halberd = tuning("sentinel_ironshod_halberd");
  assert.ok(glaive.moulinetCooldown < halberd.moulinetCooldown && glaive.thrustRange > halberd.thrustRange);
  assert.equal(glaive.moulinetVigorCost, 16);
  const bill = tuning("sentinel_briarfall_bill");
  assert.ok(bill.hookCooldown < halberd.hookCooldown && bill.hookVigorCost < halberd.hookVigorCost);
  assert.ok(bill.shoveVigorCost > halberd.shoveVigorCost);
});

test("dungeon caches unlock once for every hero, independently of the equipped weapon", () => {
  const game = setup("wizard");
  const initial = game.progressionStatsFor();
  assert.equal(game.equipKit("wizard", "sun"), false);
  assert.equal(game.claimDelveGear("toString"), null);
  for (const theme of ["tide", "sun", "frost"]) {
    assert.equal(game.hasDelveGear(theme), false);
    assert.equal(game.claimDelveGear(theme).name, (apparelDefs[theme] || equipmentDefs[frostKits.wizard]).name);
    assert.equal(game.hasDelveGear(theme), true);
    assert.equal(game.claimDelveGear(theme), null);
  }
  for (const [hero, weapon] of Object.entries(frostKits)) {
    const progress = game.getCharacterProgress(hero);
    assert.equal(progress.equipment.apparel, "tide");
    assert.equal(progress.equipment.weapon, defaultWeaponByCharacter[hero]);
    assert.ok(progress.unlockedEquipment.includes(weapon));
    assert.ok(helpSourceLabels[weapon]);
    assert.equal(game.equipKit(hero, weapon), true);
    assert.equal(game.equippedWeapon(hero), weapon);
    assert.equal(game.equipKit(hero, "sun"), true);
    const saved = JSON.parse(JSON.stringify(progress));
    const restored = game.normalizeCharacterProgress(saved, hero);
    assert.deepEqual(JSON.parse(JSON.stringify(restored)), saved);
  }
  assert.equal(game.progressionStatsFor().kitMoveSpeedMul, initial.kitMoveSpeedMul * 1.06);
  assert.equal(game.progressionStatsFor().maxHealth, initial.maxHealth);
  game.player.attacking = true;
  assert.equal(game.equipKit("wizard", "tide"), false);
  game.player.attacking = false;
  assert.equal(game.equipKit("wizard", "tide"), true);
  assert.equal(game.getCharacterProgress("knight").equipment.apparel, "sun");
  assert.equal(game.progressionStatsFor().maxHealth, initial.maxHealth + 8);
  assert.equal(game.progressionStatsFor().kitMoveSpeedMul, initial.kitMoveSpeedMul);
  assert.equal(game.combatTuningFor().frostbindCooldown, 3.5);
});

test("cloud slot previews use each save’s current hero and XP, including older journeys", () => {
  const game = setup("ranger", 18);
  const save = {
    activeGame:{mode:"exploration", character:"knight"},
    characters:{knight:{xp:xpForLevel(2)}, wizard:{xp:xpForLevel(8)}, sentinel:{xp:xpForLevel(maxLevel)}, ranger:{}},
    exploration:{resources:{character:"wizard"}, quests:{raiders:{state:"done"}, cityWrits:{state:"active"}}}
  };
  assert.deepEqual({...game.describeSave(save)}, {hero:"Knight", level:2, quests:1});
  delete save.activeGame;
  assert.deepEqual({...game.describeSave(save)}, {hero:"Wizard", level:8, quests:1});
  delete save.exploration.resources;
  assert.deepEqual({...game.describeSave(save)}, {hero:"Sentinel", level:maxLevel, quests:1});
  assert.equal(game.getCharacterLevel(), 18);
});

test("old saves grant no apparel and corrupt slots cannot equip locked items", () => {
  const game = setup();
  const old = game.normalizeCharacterProgress({ equipment: { apparel: "sun" } }, "knight");
  assert.equal(old.equipment.apparel, "");
  assert.equal(old.unlockedApparel.length, 0);
  const repaired = game.normalizeCharacterProgress({
    ...old, equipment: { apparel: "sun" }, unlockedApparel: ["tide", "tide", "constructor", ["sun"], null]
  }, "knight");
  assert.deepEqual([...repaired.unlockedApparel], ["tide"]);
  assert.equal(repaired.equipment.apparel, "tide");
});

test("legacy clears restore missing kits exactly once without changing current gear or replaying XP", () => {
  const game = setup();
  Object.assign(game, {
    readRecords: () => ({}), readLedger: () => ({}), readLeads: () => [], knownContacts: () => [],
    normalizePotionInventory: () => [], ROADWARDEN_TACK_ID: "roadwarden"
  });
  const partisan = "sentinel_crownring_partisan";
  const saved = {
    characters: { sentinel: { xp: 123, equipment: { weapon: partisan }, unlockedEquipment: [partisan] } },
    exploration: { quests: { raiders: { state: "done" }, briarStalkers: { state: "done" }, crownringTrial: { state: "ready" } } }
  };
  const first = game.normalizeProgression(saved);
  const again = game.normalizeProgression(first);
  assert.deepEqual(again.characters, first.characters);
  const { sentinel, ranger } = again.characters;
  assert.equal(sentinel.equipment.weapon, partisan);
  assert.deepEqual([...sentinel.weaponSlots], [partisan,"","","",""]);
  assert.equal(sentinel.xp, 123);
  assert.ok(sentinel.unlockedEquipment.includes("sentinel_roadwarden_glaive"));
  assert.ok(sentinel.unlockedEquipment.includes("sentinel_briarfall_bill"));
  assert.ok(sentinel.perks.includes("briarfall_pathcraft"));
  assert.ok(ranger.unlockedEquipment.includes("ranger_roadwarden_bow"));
  assert.ok(!ranger.unlockedEquipment.includes("ranger_crownring_recurve"));
});

test("a reload restores purchased weapons only to their class and rejects unowned equipment",()=>{
  const game=setup();
  Object.assign(game, {
    readRecords:()=>({}),readLedger:()=>({}),readLeads:()=>[],knownContacts:()=>[],
    normalizePotionInventory:()=>[],ROADWARDEN_TACK_ID:"roadwarden"
  });
  const progress = weapon=>({equipment:{weapon},unlockedEquipment:[weapon]});
  const save={
    characters:{knight:progress("knight_gale"),ranger:progress("ranger_void")},
    exploration:{purse:{balance:17,owned:["knight_gale","knight_gale","wizard_rime"]}}
  };
  const once=game.normalizeProgression(save);
  const again=game.normalizeProgression(once);
  assert.deepEqual(again.characters,once.characters);
  assert.equal(again.characters.knight.equipment.weapon,"knight_gale");
  assert.equal(again.characters.ranger.equipment.weapon,defaultWeaponByCharacter.ranger);
  assert.equal(again.characters.ranger.weaponSlots[0],defaultWeaponByCharacter.ranger);
  save.characters.wizard = {weaponSlots:["wizard_rime","wizard_rime","knight_gale","wizard_void","bogus","wizard_oak_staff"]};
  const restored = game.normalizeProgression(save);
  assert.deepEqual([...restored.characters.wizard.weaponSlots], ["wizard_rime","","","",""]);
  assert.deepEqual(game.normalizeProgression(restored).characters,restored.characters);
  assert.ok(again.characters.wizard.unlockedEquipment.includes("wizard_rime"));
  assert.ok(!again.characters.ranger.unlockedEquipment.includes("ranger_void"));
  assert.ok(!again.characters.sentinel.unlockedEquipment.includes("wizard_rime"));
  assert.equal(again.exploration.purse.balance,17);
});

test("every level offers an unlock, training or a new market choice on a complete journey", () => {
  for (const {character, abilities} of helpClassGuide) {
    const game = setup(character);
    for (const id of Object.keys(questGear)) game.grantRpgRewardForQuest(id);
    game.claimDelveGear("frost");
    const progress = game.getCharacterProgress();
    const unlocks = game.characterLevelUnlocks(character);
    let previous = game.progressionStatsFor();
    for (let level = 2; level <= maxLevel; level++) {
      const threshold = xpForLevel(level);
      assert.equal(game.levelFromXp(threshold - 1), level - 1);
      assert.equal(game.levelFromXp(threshold), level);
      assert.ok(threshold <= (level - 1) * (65 + (level - 2) * 10), "old saves keep their levels");
      const step = unlocks.find(entry => entry.level === level);
      assert.ok(step, character + " level " + level);
      assert.ok(game.nextUnlockText().includes(step.name));
      progress.xp = threshold;
      for (const {id} of abilities) assert.equal(game.hasAbility(id), level >= abilityUnlockLevels[id]);
      const stats = game.progressionStatsFor();
      assert.ok(stats.maxHealth > previous.maxHealth);
      assert.ok(stats.maxGuard + stats.maxMana > previous.maxGuard + previous.maxMana);
      previous = stats;
    }
    assert.equal(game.levelFromXp(99999), maxLevel);
    assert.equal(game.nextUnlockText(), "Max level");
  }
});

test("quest and chest bonuses activate once, only on the right kit and at its training level", () => {
  for (const [id, kit] of Object.entries(equipmentDefs)) {
    if (!kit.upgrade) continue;
    const {level, changes} = kit.upgrade;
    const base = trainedTuning({...kit, upgrade:null}, [], level);
    assert.deepEqual(trainedTuning(kit, [], level - 1), trainedTuning({...kit, upgrade:null}, [], level - 1));
    const active = trainedTuning(kit, [], level);
    for (const [key, amount] of Object.entries(changes)) {
      assert.ok(Math.abs(active[key] - base[key] - amount) < .0001, id + " " + key);
    }
    assert.deepEqual(trainedTuning(kit, [], level), active);
  }
});

test("all perk ranks improve every hero without making any kit's skills free or unaffordable", () => {
  for (const {character, abilities} of helpClassGuide) {
    const game = setup(character);
    const costs = Object.keys(defaultCombatTuning).filter(key =>
      key.endsWith("Cost") && abilities.some(({id}) => key.startsWith(id)));
    for (const [id, perk] of Object.entries(perkDefs)) {
      let previous = 0;
      for (const level of perk.levels) {
        const {savings} = perkAtLevel(id, level);
        const total = costs.reduce((sum, key) => sum + (savings[key] || 0), 0);
        assert.ok(total > previous, id + " " + character + " " + level);
        previous = total;
      }
    }
    const progress = game.getCharacterProgress();
    progress.perks = Object.keys(perkDefs);
    for (const [id, kit] of Object.entries(equipmentDefs)) {
      if (kit.character !== character) continue;
      progress.equipment.weapon = id;
      for (let level = 1; level <= maxLevel; level++) {
        progress.xp = xpForLevel(level);
        const tuning = game.combatTuningFor();
        const stats = game.progressionStatsFor();
        for (const key of costs) assert.ok(tuning[key] > 0 && tuning[key] <= (stats.maxGuard || stats.maxMana), id);
      }
    }
  }
});

test("a fall takes a bounded share of current progress and never costs a level", () => {
  const game = setup();
  Object.assign(game.game, {mode:"exploration", exploration:{}});
  for (const [level, earned, lost] of [[1,0,0], [2,1,1], [5,100,25], [20,300,60], [30,100,25], [49,500,60], [50,500,0]]) {
    const progress = game.getCharacterProgress();
    progress.xp = xpForLevel(level) + earned;
    assert.equal(game.applyDeathLevelPenalty()?.lost || 0, lost);
    assert.equal(progress.xp, xpForLevel(level) + earned - lost);
    assert.equal(game.getCharacterLevel(), level);
  }
});

test("draught and pouch improvements are staggered and apply at the displayed level", () => {
  const wizard = setup("wizard");
  for (let level = 1; level <= maxLevel; level++) {
    wizard.getCharacterProgress().xp = xpForLevel(level);
    const tier = wizard.wizardPotionTier();
    assert.equal(tier.tier, level < 9 ? 1 : level < 19 ? 2 : 3);
    assert.equal(tier.splash > 0, level >= 19);
    assert.equal(wizard.potionSlotsUnlockedForLevel(level), level < 2 ? 0 : level < 11 ? 1 : level < 21 ? 2 : 3);
  }
});

test("starter and paid kits stay competitive in sustained single-target combat at the cap", () => {
  for (const character of Object.keys(defaultWeaponByCharacter)) {
    const baseline = spar(character, maxLevel).dps;
    for (const [id, kit] of Object.entries(equipmentDefs)) {
      if (kit.character !== character) continue;
      const ratio = spar(character, maxLevel, id).dps / baseline;
      assert.ok(ratio >= .8 && ratio <= 1.3, id + " " + ratio);
      if (kit.affix === "cinder") assert.ok(ratio > 1, id);
    }
  }
});

test("level gains heal living heroes without refreshing attacks, potions or resources", () => {
  for (const character of Object.keys(defaultWeaponByCharacter)) {
    for (const level of [1, 8, 19, 29]) {
      const g = setup(character, level);
      Object.assign(g.game, { mode:"exploration", exploration:{} });
      const p = g.player;
      Object.assign(p, g.progressionStatsFor(), { potionCooldown:3, attackCooldown:.4, secondaryCooldown:2, attacking:true });
      p.mana = p.maxMana / 2;
      p.guard = p.maxGuard / 2;
      p.health = level === 19 ? 0 : p.maxHealth / 2;
      g.awardExplorationXp(xpForLevel(level + 1) - xpForLevel(level), false);
      assert.equal(g.getCharacterLevel(), level + 1);
      assert.equal(p.health, level === 19 ? 0 : p.maxHealth / 2 + Math.ceil(p.maxHealth * .15));
      assert.equal(p.guard, p.maxGuard / 2);
      assert.equal(p.mana, p.maxMana / 2);
      assert.deepEqual([p.potionCooldown, p.attackCooldown, p.secondaryCooldown, p.attacking], [3,.4,2,true]);
    }
  }
});

test("cave fragments survive a restart without replaying first-clear rewards", () => {
  const game=setup();
  Object.assign(game, {
    readRecords: () => ({}), readLedger: () => ({}), readLeads: () => [], knownContacts: () => [],
    normalizePotionInventory: () => [], ROADWARDEN_TACK_ID: "roadwarden"
  });
  const saved={exploration:{familiar:"glowroot",caveFinds:{glowroot:3,amber:1,blackice:12,unknown:2},dungeonClears:{glowroot:true}}};
  const result=game.normalizeProgression(game.normalizeProgression(saved));
  assert.deepEqual({...result.exploration.caveFinds},{glowroot:3,amber:1});
  assert.deepEqual({...result.exploration.dungeonClears},{glowroot:true});
  assert.equal(result.exploration.familiar,"glowroot");
  for (const bad of ["amber","constructor",["glowroot"],""]) {
    saved.exploration.familiar = bad;
    saved.exploration.dungeonClears.amber = "true";
    assert.equal(game.normalizeProgression(saved).exploration.familiar,"");
  }
  assert.equal(result.characters.knight.xp,0);
});

test("stun locks movement, guard and new attacks briefly while recovery keeps ticking", () => {
  for (const hero of ["knight","ranger","wizard","sentinel"]) {
    const g = setup(hero, 10), p = g.player;
    Object.assign(p,g.progressionStatsFor(),{stunTime:.48,stunGrace:2.98,guard:50,utilityCooldown:2});
    g.movementInputZ = () => -1;
    g.keys.add("KeyK");
    g.startAttack();
    g.startSecondaryAbility();
    assert.ok(!g.abilityReadyForUse());
    g.updatePlayer(.25);
    assert.ok(!p.attacking && !p.draw && !p.blocking && !p.position.length());
    assert.equal(p.utilityCooldown,1.75);
    g.movementInputZ = () => 0;
    g.keys.clear();
    g.updatePlayer(.25);
    assert.ok(g.abilityReadyForUse() && p.stunGrace > 2);
    g.startAttack();
    assert.ok(p.attacking || p.draw);
  }
});

test("shared apparel sidegrades affect only the worn slot and the active class resource",()=>{
  for (const hero of Object.keys(defaultWeaponByCharacter)) {
    const game = setup(hero,25), profile = game.getCharacterProgress();
    const base = game.progressionStatsFor();
    profile.unlockedApparel.push("flaskbelt","gorget","pinions");
    assert.ok(game.equipKit(hero,"flaskbelt"));
    const belt = game.progressionStatsFor();
    assert.equal(belt.potionHealing,1.15);
    assert.equal(belt.kitMoveSpeedMul,base.kitMoveSpeedMul*1.03);
    assert.ok(game.equipKit(hero,"gorget"));
    const mail = game.progressionStatsFor();
    assert.equal(mail.potionHealing,1);
    assert.equal(mail.maxGuard,base.maxGuard ? base.maxGuard+14 : 0);
    assert.equal(mail.maxMana,base.maxMana ? base.maxMana+14 : 0);
    assert.ok(game.equipKit(hero,"pinions"));
    const feather = game.progressionStatsFor();
    assert.equal(feather.maxHealth,base.maxHealth+5);
    assert.equal(feather.maxGuard,base.maxGuard);
    assert.equal(feather.maxMana,base.maxMana);
    const regen = base.maxGuard ? "guardRegen" : "manaRegen";
    assert.equal(feather[regen],base[regen]*1.06);
  }
});

test("the Silver Stag requires all three trails after reload and grants no other mount",()=>{
  const game=setup();
  Object.assign(game, {
    readRecords: () => ({}), readLedger: () => ({}), readLeads: () => [], knownContacts: () => [],
    normalizePotionInventory: () => [], ROADWARDEN_TACK_ID: "roadwarden"
  });
  const quests={};
  const save={exploration:{quests,activeMountId:"stag"}};
  for (const id of ["stag","stagBriar","stagCrown"]) {
    assert.ok(!mountUnlocked(game.normalizeProgression(save).exploration,"stag"));
    quests[id]={state:"done",progress:5};
  }
  const restored=game.normalizeProgression(game.normalizeProgression(save)).exploration;
  assert.equal(restored.activeMountId,"stag");
  assert.deepEqual(mountIds.filter(id=>mountUnlocked(restored,id)),["stag"]);
  delete quests.stagBriar;
  assert.ok(!mountUnlocked(game.normalizeProgression(save).exploration,"stag"));
});

test("a perfect pre-flight Moonwake record grants the Starwhale and chimes survive a save round trip",()=>{
  const game=setup();
  Object.assign(game, {
    readRecords: () => ({}), readLedger: () => ({}), readLeads: () => [], knownContacts: () => [],
    normalizePotionInventory: () => [], ROADWARDEN_TACK_ID: "roadwarden"
  });
  const legacy={exploration:{moonwake:{best:[5,6,9],record:20}}};
  const save=game.normalizeProgression(legacy);
  assert.deepEqual(mountIds.filter(id=>mountUnlocked(save.exploration,id)),["starwhale"]);
  save.exploration.activeMountId="starwhale";
  save.exploration.chimes=["bell","bell","crown","unknown"];
  const loaded=game.normalizeProgression(JSON.parse(JSON.stringify(save))).exploration;
  assert.deepEqual(loaded.chimes,["bell","crown"]);
  assert.equal(loaded.activeMountId,"starwhale");
  assert.ok(mountUnlocked(loaded,"starwhale"));
  legacy.exploration.moonwake.record=19;
  assert.ok(!mountUnlocked(game.normalizeProgression(legacy).exploration,"starwhale"));
});

test("every weapon rating and upgrade tracks the actual combat profile without changing ownership", () => {
  const expected = {raiders:[3,5], crownringTrial:[7,13], briarStalkers:[15,20], frost:[21,26]};
  for (const guide of helpClassGuide) {
    const hero = guide.character;
    const game = setup(hero);
    const progress = game.getCharacterProgress();
    const sources = {...questGear, frost:{ kits:frostKits }};
    for (const [id,kit] of Object.entries(equipmentDefs)) {
      if (kit.character !== hero) continue;
      const source = Object.keys(sources).find(key => sources[key].kits?.[hero] === id);
      const [base, trained] = expected[source] || [kit.level || 1];
      for (const level of [1, base, trained || maxLevel, maxLevel]) {
        progress.xp = xpForLevel(level);
        const card = game.readWeapon(id);
        assert.equal(card.level, level >= trained ? trained : base, id);
        assert.equal(card.trained, level >= trained, id);
        assert.ok(card.source && card.rows.every(r=>r.hint && Number.isFinite(r.score) && !/NaN|undefined/.test(r.value)), id);
        assert.equal(card.effect?.affix,kit.affix,id);
        if (kit.affix) assert.ok(card.traitGuide && card.effect.name && !/NaN|undefined/.test(card.effect.total),id);
        if (source && source !== "frost") {
          const reward = questRewardText({id:source}, hero, level);
          assert.ok(reward.startsWith(kit.name + " (Weapon Lv " + card.level + ")"));
          assert.ok(reward.includes("One weapon per class") && reward.includes("max " + guide.resource));
        }
        assert.equal(game.equippedWeapon(),defaultWeaponByCharacter[hero]);
        assert.equal(progress.unlockedEquipment.length,1);
      }
    }
  }
});

test("market previews apply current training and perks to unowned weapons without equipping them", () => {
  const game = setup("knight");
  const progress = game.getCharacterProgress();
  const held = game.readWeapon();
  const locked = game.readWeapon("knight_storm");
  assert.equal(locked.level, 10);
  assert.equal(locked.rows[0].value, "21–25");
  assert.equal(game.readWeapon().id, held.id);

  progress.xp = xpForLevel(10);
  progress.perks = ["crownford_drill", "briarfall_pathcraft"];
  assert.equal(game.readWeapon("knight_storm").rows[0].value, "22–26");
  const saw = game.readWeapon("knight_thorn");
  assert.equal(saw.rows.find(row => row.name === "Bash cost").value, "31 Guard");
  assert.equal(progress.unlockedEquipment.length, 1);
  game.grantEquipmentToCharacter("knight", saw.id);
  assert.deepEqual(game.readWeapon(), saw);
});

test("arc totals count one qualifying strike plus one jump and scale with training", () => {
  for (const guide of helpClassGuide) {
    const id = guide.character + "_storm";
    for (const level of [10, maxLevel]) {
      const tuning = trainedTuning(equipmentDefs[id], [], level);
      const card = weaponReadout(id, guide, level, tuning, {maxHealth:100, kitMoveSpeedMul:1});
      const action = guide.abilities[0].id;
      const attack = {action, tuning, technique:action === "arrow" ? "draw" : ""};
      const rolls = action === "arrow" ? [.5] : [0, .999];
      const totals = rolls.map(roll => {
        const base = rollDamage(action, tuning, () => roll);
        return resolveStrike({}, {...attack}, 3, base).damage + 10;
      });
      assert.equal(card.effect.total, totals.join("–") + " damage across 2 foes", id);
    }
  }
});

test("Torren's Focus changes bolt reach and actual recovery before training, then improves bolt cost", () => {
  for (const level of [3,5]) {
    const game = setup("wizard",level);
    const before = game.progressionStatsFor(), oak = game.combatTuningFor();
    game.grantRpgRewardForQuest("raiders");
    assert.equal(game.equipKit("wizard","wizard_wayfinder_focus"),true);
    const t = game.combatTuningFor();
    assert.ok(t.lightningSpeed*t.lightningLife > oak.lightningSpeed*oak.lightningLife);
    assert.equal(t.lightningTurnRate, oak.lightningTurnRate);
    const actor = {character:"wizard", mana:0, ...game.progressionStatsFor()};
    recoverResource(actor, 1);
    assert.ok(actor.mana > before.manaRegen);
    actor.mana = 30;
    commitPrimary(actor,t);
    assert.equal(actor.mana,level < 5 ? 13 : 14);
  }
});

test("both Sentinel quest alternatives help before Moulinet and Pull unlock", () => {
  const game = setup("sentinel",2);
  const reserve = game.progressionStatsFor().maxMana;
  const starter = sweepProfile("shove",game.combatTuningFor());
  for (const id of ["raiders","briarStalkers"]) {
    game.grantRpgRewardForQuest(id);
    assert.ok(game.equipKit("sentinel",questGear[id].kits.sentinel));
    if (id === "raiders") assert.equal(game.progressionStatsFor().maxMana,reserve+6);
    else assert.ok(sweepProfile("shove",game.combatTuningFor()).stun > starter.stun);
  }
});

test("Flaming Arrow rewards a steady full draw against one foe with every bow", () => {
  const guide = helpClassGuide.find(g => g.character === "ranger");
  const hit = (tuning, power, action = "pierce", technique = "") =>
    resolveStrike({}, {action, technique, shotPower:power, tuning}, 8, rollDamage(action, tuning, () => .5)).damage;
  const moving = shotPower("pierce", {shotPower:1, vx:3});
  assert.deepEqual([.26, moving, .999, 1].map(power => hit(defaultCombatTuning, power)), [23, 32, 33, 49]);
  for (const [id, kit] of Object.entries(equipmentDefs)) {
    if (kit.character !== "ranger") continue;
    for (let level = abilityUnlockLevels.pierce; level <= maxLevel; level++) {
      const tuning = trainedTuning(kit, [], level);
      const impact = hit(tuning, 1);
      const burn = tuning.pierceBurnTicks * tuning.pierceBurnTickDamage;
      assert.ok(impact + burn > hit(tuning, 1, "arrow", "draw"), id + " level " + level);
      const card = weaponReadout(id, guide, level, tuning, {manaRegen:10});
      assert.equal(card.rows.find(row => row.name === "Flaming Arrow").score, impact);
    }
  }
});

test("the shared herb pouch grows every five levels and survives a hero switch and reload", () => {
  const game = setup();
  Object.assign(game, {
    readRecords: () => ({}), readLedger: () => ({}), readLeads: () => [], knownContacts: () => [],
    normalizePotionInventory: () => [], ROADWARDEN_TACK_ID: "roadwarden", fieldBoon: () => true
  });
  game.progression = game.normalizeProgression({exploration:{herbs:9}});
  assert.equal(game.herbCapacity(), 10);
  assert.ok(game.gainHerb());
  assert.equal(game.herbCount(), 10);
  assert.equal(game.gainHerb(), false);
  for (let level = 1; level <= maxLevel; level++) {
    game.progression.characters.knight.xp = xpForLevel(level);
    assert.equal(game.herbCapacity(), 10 + Math.floor(level / 5));
  }
  game.player.character = "wizard";
  while (game.herbCount() < 20) assert.ok(game.gainHerb());
  game.progression = game.normalizeProgression(game.progression);
  assert.equal(game.herbCount(), 20);
  game.spendHerbs(3);
  assert.equal(game.herbCount(), 17);
});

test("weapon keys and controller cycling only equip assigned, owned weapons for this hero", () => {
  const game = setup("ranger");
  game.game.exploration = {};
  const ash = "ranger_ash_bow", road = "ranger_roadwarden_bow", briar = "ranger_briarstring_bow";
  game.grantEquipmentToCharacter("ranger",road,false);
  game.grantEquipmentToCharacter("ranger",briar,false);
  const progress = game.getCharacterProgress();
  const assign = (i,id) => game.assignWeaponSlot("ranger", i, id);
  assert.equal(game.cycleEquippedWeapon(),false);
  assign(4,briar);
  assign(1,"ranger_void");
  assign(2,"knight_arming_sword");
  assign(5,road);
  assert.deepEqual([...progress.weaponSlots], [ash,"","","",briar]);
  assert.equal(game.equippedWeapon(), ash);
  game.performPlayerAction("weapon5");
  assert.equal(game.equippedWeapon(),briar);
  game.performPlayerAction("weapon2");
  assert.equal(game.equippedWeapon(),briar);
  game.performPlayerAction("kit","gamepad");
  assert.equal(game.equippedWeapon(),ash);
  game.equipKit("ranger",road);
  assert.equal(game.cycleEquippedWeapon(),true);
  assert.equal(game.equippedWeapon(),ash);
  assign(0,briar);
  assert.deepEqual([...progress.weaponSlots],[briar,"","","",ash]);
  assign(4,ash);
  assert.equal(game.cycleEquippedWeapon(),true);
  assert.equal(game.equippedWeapon(),briar);
  assign(0,briar);
  assert.equal(game.cycleEquippedWeapon(),false);
  const saved = JSON.parse(JSON.stringify(progress));
  assert.deepEqual([...game.normalizeCharacterProgress(saved,"ranger").weaponSlots],["","","","",""]);
  assert.deepEqual([...game.getCharacterProgress("wizard").weaponSlots],["wizard_oak_staff","","","",""]);
});
