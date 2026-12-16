import { wildQuestDefs } from "../src/systems/wildQuests.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  briefQuest, knownContacts, nearestPlace, offerFor, requests, specialty, travelHint
} from "../src/content/localHelp.js";
import { villagerLeads } from "../src/content/villagerLeads.js";
import { mergeQuestDialogueOptions } from "../src/content/dialogue.js";
import { defaultWeaponByCharacter, equipmentDefs, perkDefs, questGear } from "../src/content/rpg.js";
import { ROADWARDEN_TACK_ID, ROADWARDEN_TACK_NAME, ROADWARDEN_TACK_QUEST_ID } from "../src/config/gameplay.js";

// Exercise the game's actual quest definitions and grants without starting WebGL.
const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
function gameFunction(name) {
  const start = main.indexOf("  function " + name + "(");
  assert.ok(start >= 0, name);
  return main.slice(start, main.indexOf("\n  }", start) + 4);
}

function questGame() {
  const game = { quests: [], potions: [] };
  const noop = () => {};
  const env = {
    game, wildQuestDefs, defaultWeaponByCharacter, questGear, ROADWARDEN_TACK_ID, ROADWARDEN_TACK_NAME, ROADWARDEN_TACK_QUEST_ID,
    numberOrZero: value => Number(value) || 0, mergeQuestDialogueOptions,
    player: { position: { x: 0, z: 0 } }, progression: { exploration: {} },
    grantEquipmentToCharacter: (_, id) => game.gear.push(equipmentDefs[id].name),
    grantPerkToCharacter: (_, id) => game.perks.add(perkDefs[id].name),
    addProgressionBoon: boon => { game.boon = boon; },
    createHealthPotion: (x, z, options) => options,
    awardExplorationXp: amount => { game.xp = amount; },
    applyMountTackToHorse: noop, applyProgressionStats: noop, playSfx: noop,
    refreshLocalWeaponModel: noop, serializePlayerState: noop, sendOnlineMessage: noop,
    showBanner: noop, spawnHorseNearPlayer: noop, spawnImpact: noop, trimPotionDrops: noop, updateHud: noop
  };
  const body = ["createQuest", "setupExplorationQuests", "grantRpgRewardForQuest", "grantQuestReward"]
    .map(gameFunction).join("\n");
  game.grant = new Function(...Object.keys(env), body + "\nsetupExplorationQuests(); return grantQuestReward;")(...Object.values(env));
  return game;
}

test("every request gives the live target and a short offer", () => {
  const all = questGame().quests;
  const quests = all.filter(q => q.startMethod === "npc");
  assert.deepEqual(all.filter(q => q.startMethod === "discovery").map(q => q.id), wildQuestDefs.map(def => def.id));
  assert.deepEqual(Object.keys(requests).sort(), quests.map(q => q.id).sort());
  const amounts = "zero one two three four five six seven eight nine ten".split(" ");
  for (const q of quests) {
    const [task, reward, offer] = requests[q.id];
    assert.ok(task.length <= 90 && task.trim(), q.id);
    assert.ok(reward.length <= 90 && reward.trim(), q.id);
    assert.ok(offer.length <= 22 && offer.trim(), q.id);
    assert.match(task, new RegExp("\\b" + amounts[q.target] + "\\b", "i"), q.id);
    assert.equal(briefQuest(q), task);
    assert.equal(offerFor({ name: q.giver }, q), offer);
  }
});

test("offers quote the real XP, stat increases, gear, perks and potion drops", () => {
  const game = questGame();
  for (const quest of game.quests.filter(q => q.startMethod === "npc")) {
    Object.assign(game, { gear: [], perks: new Set(), boon: {}, potions: [], xp: null });
    game.grant(quest);
    const payout = requests[quest.id][1];
    const includes = text => assert.ok(payout.includes(text), quest.id + " should mention " + text);
    const { health, guard, mana, potionCooldown } = game.boon;
    if (health) includes("+" + health + " max HP");
    if (guard) includes("+" + guard + " guard");
    if (mana) includes("+" + mana + (guard === mana ? " guard/" : " ") + "magica/focus/vigor");
    if (potionCooldown) includes("up to " + potionCooldown + "s");
    for (const potion of game.potions) {
      includes(potion.kind === "full" ? "Full recovery potion" : potion.healAmount + " HP potion");
    }
    const kits = { raiders: "road", briarStalkers: "Briarfall", crownringTrial: "Crownring" };
    if (kits[quest.id]) includes(game.gear.length + " " + kits[quest.id] + " kits");
    else game.gear.forEach(includes);
    for (const perk of game.perks) includes(perk.replace(/^Briarfall /, ""));
    assert.equal(offerFor({ name: quest.giver }, { ...quest, state: "ready" }), "Claim " + game.xp + " XP");
  }
});

test("mount speed labels match actual riding speeds relative to an untacked horse", () => {
  const speed = (id, tack = false) => new Function("currentMountId", "hasRoadwardenTack",
    gameFunction("mountedMoveSpeed") + "\nreturn mountedMoveSpeed();")(() => id, () => tack);
  for (const [quest, mount] of [["roadwardenTack", "horse"], ["skyDrake", "drake"], ["duneCourser", "courser"]]) {
    const increase = Math.round((speed(mount, mount === "horse") / speed("horse") - 1) * 100);
    assert.ok(requests[quest][1].includes("+" + increase + "%"), quest);
    if (mount !== "horse") assert.equal(speed(mount, true), speed(mount));
  }
});

test("a locked task points to its prerequisite, an active task shows progress, a finished one yields to services", () => {
  const { quests } = questGame();
  const pell = { name: "Quartermaster Pell" };
  const tack = quests.find(q => q.id === ROADWARDEN_TACK_QUEST_ID);
  assert.match(briefQuest(tack, true), /Rowan/);
  assert.match(offerFor(pell, tack, true), /horse/);
  const active = { ...tack, state: "active", progress: 2 };
  assert.match(briefQuest(active), /2 of 4/);
  assert.equal(offerFor(pell, active), tack.title);
  assert.match(briefQuest({ ...active, state: "ready" }), /reward/i);
  const bryn = { name: "Steward Bryn", serviceType: "crownring" };
  const trial = { ...quests.find(q => q.id === "crownringTrial"), state: "active" };
  assert.match(briefQuest(trial), /one Crownring wave/);
  assert.equal(offerFor(bryn, trial), trial.title);
  assert.equal(offerFor(bryn, { ...trial, state: "done" }), "Enter Crownring");
  assert.equal(offerFor({ name: "Ilyas", serviceType: "dungeon" }), "Siltwell Cistern");
  for (const name of ["Bellwater Scout", "Mason Vale"]) {
    assert.equal(offerFor({ name, serviceType: "dungeon" }), "Bellwater Underworks");
  }
  assert.equal(offerFor({ name: "Borin" }), villagerLeads.Borin.role);
  assert.equal(offerFor({ name: "Unknown" }), "Villager");
});

test("saved contacts keep first encounter order and only include named residents", () => {
  assert.deepEqual(knownContacts(["Borin", null, "constructor", "Sella", "Borin", "__proto__", "Mira", 4, {}]), ["Borin", "Sella", "Mira"]);
  assert.deepEqual(knownContacts(null), []);
  assert.deepEqual(knownContacts("Sella"), []);
  const names = Object.keys(villagerLeads);
  assert.deepEqual(knownContacts(names), names);
  for (const [name, category] of [["Sella", "travel"], ["Mira", "supplies"], ["Rowan", "mounts"], ["Torren", "gear"]]) {
    assert.equal(specialty(name), category);
  }
});

test("directions use north at negative Z, round metres and respect proximity", () => {
  const from = { x: 3, z: -9 };
  const points = [[0, -5], [4, -4], [5, 0], [4, 4], [0, 5], [-4, 4], [-5, 0], [-4, -4]];
  const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  points.forEach(([x, z], i) => {
    assert.equal(travelHint(from, { x: from.x + x, z: from.z + z }), (i % 2 ? "6" : "5") + " m " + directions[i]);
  });
  assert.equal(travelHint(from, { x: 5, z: -9 }), "Here");
  assert.equal(travelHint(from, { x: 6, z: -9 }), "3 m E");
});

test("the nearest place preserves the original entry and chooses the first equal distance", () => {
  const from = { x: 10, z: -10 };
  const entries = [{ x: 10, z: -2 }, { x: 13, z: -6 }, { x: 5, z: -10 }];
  assert.equal(nearestPlace(from, []), null);
  assert.equal(nearestPlace(from, entries), entries[1]);
  const shops = entries.map(position => ({ position }));
  assert.equal(nearestPlace(from, shops, shop => shop.position), shops[1]);
});
