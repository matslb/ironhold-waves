import { helpClassGuide } from "../src/content/help.js";
import { questBenefits } from "../src/content/questRewards.js";
import { mounts, rideSpeed, followDistances } from "../src/systems/mounts.js";
import { wildQuestDefs } from "../src/systems/wildQuests.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  briefQuest, drakeTrials, knownContacts, nearestPlace, offerFor, requests, specialty, travelHint, questRewardRows, questRewardText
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
    game, drakeTrials, wildQuestDefs, defaultWeaponByCharacter, questGear, questBenefits, ROADWARDEN_TACK_ID, ROADWARDEN_TACK_NAME, ROADWARDEN_TACK_QUEST_ID,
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
  game.player = env.player;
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

test("prompts use adjusted XP and the service that remains after a claim", () => {
  const coach = {name:"Captain Orrin",serviceType:"drill"};
  const quest = {id:"quickstep",state:"ready",rewardXp:60};
  assert.equal(offerFor(coach,quest,false,75),"Claim 75 XP");
  assert.equal(offerFor(coach,{...quest,state:"done"}),"Run Quickstep again");
  assert.equal(offerFor({name:"Quartermaster Pell",serviceType:"market"},quest,true),"Requires a horse");
});

test("mount speed labels match actual riding speeds relative to an untacked horse", () => {
  const speed = (id, tack = false) => rideSpeed(id, tack, "");
  for (const [quest, mount] of [["roadwardenTack", "horse"], ["skyDrake", "drake"], ["duneCourser", "courser"]]) {
    const increase = Math.round((speed(mount, mount === "horse") / speed("horse") - 1) * 100);
    assert.ok(requests[quest][1].includes("+" + increase + "%"), quest);
    if (mount !== "horse") assert.equal(speed(mount, true), speed(mount));
  }
});

test("the road horse, desert courser and woodland stag have separate travel advantages",()=>{
  const ride=new Function("game","player","hasRoadwardenTack","biomeAt","overlapsRoad","rideSpeed","mounts",
    gameFunction("mountedMoveSpeed")+"\n"+gameFunction("mountedCollisionRadius")+
    "\nreturn [mountedMoveSpeed(),mountedCollisionRadius()];");
  const sample=(mountId,terrain,tack=false)=>ride(
    {exploration:{horse:{mountId},origin:{x:180,z:0}}},{position:{x:210,z:12}},()=>tack,
    ()=>terrain,()=>terrain==="road",rideSpeed,mounts);
  for (const [terrain,fastest] of [["road","horse"],["desert","courser"],["forest","stag"]]) {
    for (const id of Object.keys(mounts)) {
      if (id!==fastest) assert.ok(sample(id,terrain)[0]<sample(fastest,terrain)[0]);
      if (id!=="stag") assert.ok(sample(id,terrain)[1]>sample("stag",terrain)[1]);
      if (id!=="horse") assert.deepEqual(sample(id,terrain,true),sample(id,terrain));
    }
  }
  for (const id of Object.keys(mounts)) for (const tack of [false,true]) {
    const distances=followDistances(id,tack);
    assert.ok(distances.minFollowDistance<distances.followDistance);
    assert.ok(distances.followDistance<distances.mountDistance);
  }
  assert.equal(sample("horse","road",true)[0],11.2*1.2);
  assert.equal(sample("stag","forest")[0],10.4*1.18);
  assert.equal(sample("drake","river")[0],11.6);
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

test("every NPC quest lists its permanent rewards and one-time effects for all four classes", () => {
  const game = questGame();
  for (const quest of game.quests.filter(q => q.startMethod === "npc")) {
    Object.assign(game, {gear:[], perks:new Set(), boon:{}, potions:[]});
    Object.assign(game.player, {health:1, guard:1, mana:1, maxHealth:50, maxGuard:60, maxMana:70});
    game.grant(quest);
    for (const {character, resource} of helpClassGuide) {
      const rows = questRewardRows(quest,character,1);
      const find = tab => rows.find(row => row.tab === tab);
      const text = questRewardText(quest,character,1);
      assert.ok(text && !/undefined|NaN|guard\/magica/.test(text), quest.id);
      const kit = questGear[quest.id]?.kits?.[character];
      if (kit) assert.equal(find("gearTab").item, kit);
      const reserve = character === "knight" ? "guard" : "mana";
      const value = game.boon[reserve];
      const buffs = find("buffsTab")?.text || "";
      if (value) assert.ok(buffs.includes("+" + value + " max " + resource), quest.id);
      if (game.boon.health) assert.ok(buffs.includes("+" + game.boon.health + " max HP"));
      if (game.boon.potionCooldown) assert.equal(!!buffs, character === "wizard");
      for (const perk of game.perks) assert.ok(buffs.includes(perk));
      const immediate = rows.find(row => row.instant)?.text || "";
      const healed = game.player.health === 50;
      const restored = game.player[reserve] > 1;
      if (healed || restored) {
        const expected = healed ? (restored ? "Full restore" : "Full heal") : resource + " refilled";
        assert.ok(immediate.includes(expected), quest.id + " " + character);
      }
      for (const potion of game.potions) {
        const amount = potion.kind === "full" ? "Full recovery" : potion.healAmount + " HP";
        assert.ok(immediate.includes(amount + " potion drop"), quest.id);
      }
      const mount = {horse:"horse", skyDrake:"drake", duneCourser:"courser", roadwardenTack:ROADWARDEN_TACK_ID}[quest.id];
      assert.equal(find("mountsTab")?.item, mount);
    }
  }
});

test("discovery rewards distinguish refills, trail unlocks, the mount and story outcomes", () => {
  const rows = Object.fromEntries(questGame().quests.filter(q => q.startMethod === "discovery")
    .map(q => [q.id, questRewardRows(q,"ranger",10)]));
  assert.equal(rows.chimes[0].text, "Focus refilled");
  assert.equal(rows.lanterns[0].text, "Full heal");
  assert.equal(rows.stag[0].tab, "buffsTab");
  assert.match(rows.stag[0].text, /redraw per Crownring trial/);
  assert.match(rows.stag[1].text, /Through the Briars/);
  assert.match(rows.stagBriar[0].text, /The Antler Crown/);
  assert.equal(rows.stagCrown[0].item, "stag");
  assert.match(rows.stagCrown[0].text, /Silver Stag · \+18% off road/);
  for (const id of ["relay","graft","prism","vigil","vaults","deepGates"]) {
    assert.ok(rows[id][0].story);
    assert.equal(rows[id][0].tab, undefined);
  }
});
