import { ROADWARDEN_TACK_QUEST_ID } from "../config/gameplay.js";
import { mounts, roadwardenTack } from "../systems/mounts.js";
import { stagTrails } from "../systems/wildQuests.js";
import { equipmentDefs, perkDefs, questGear, weaponLevel } from "./rpg.js?v=20261216-duel";

// The journal and the NPC hand-in use the same amounts. A dropped potion
// is a pickup beside the player, independent of the immediate refill.
const full = ["health", "guard", "mana"];
const resource = ["guard", "mana"];
export const questBenefits = {
  villages: { boon:{potionCooldown:4}, restore:full, drop:"full", dx:1.8, dz:1.2 },
  herbs: { boon:{health:12}, restore:["health"] },
  raiders: { boon:{guard:8, mana:8}, restore:resource },
  spiders: { boon:{health:6}, restore:["health"], drop:28, dx:1.2, dz:-1.4 },
  dragons: { boon:{guard:6, mana:10}, restore:resource },
  wisps: { boon:{health:5, mana:8}, restore:["health","mana"] },
  briarStalkers: { boon:{health:4, guard:5, mana:5}, restore:full, drop:32, dx:1.4, dz:-1 },
  bogRelics: { restore:full, drop:"full", dx:-1.4, dz:-1.2 },
  watchBells: { restore:full, drop:"full", dx:1.3, dz:-1.2 },
  quickstep: { drop:32, dx:1.3, dz:-1.2 },
  cityWrits: { boon:{guard:6, mana:6}, restore:resource },
  citySanctuary: { boon:{health:8}, restore:["health"], drop:34, dx:-1.2, dz:1.4 },
  crownringTrial: { boon:{health:5, guard:5, mana:5}, restore:full, drop:32, dx:1.3, dz:1.1 }
};

const mountRewards = { horse:"horse", skyDrake:"drake", duneCourser:"courser", stagCrown:"stag" };

function draughtText(boon) {
  return "Wizard Draught cooldown up to " + boon.potionCooldown + "s shorter";
}

export function questBuff(id, hero) {
  const {boon = {}} = questBenefits[id] || {};
  const reserve = hero.character === "knight" ? "guard" : "mana";
  const perk = questGear[id]?.perk;
  const buffs = [];
  if (perk) buffs.push(perkDefs[perk].name);
  if (boon.health) buffs.push("+" + boon.health + " max HP");
  if (boon[reserve]) buffs.push("+" + boon[reserve] + " max " + hero.resource);
  if (id === "stag") buffs.push("+1 redraw per Crownring trial");
  if (boon.potionCooldown && hero.character === "wizard") buffs.push(draughtText(boon));
  return buffs.join(" · ");
}

// Linked rows describe lasting rewards. One-time effects have no inventory destination.
export function questRewards(quest, hero, level) {
  const {id} = quest;
  const rows = [];
  const gear = questGear[id];
  const weapon = gear?.kits?.[hero.character];
  if (weapon) {
    const kit = equipmentDefs[weapon];
    rows.push({tab:"gearTab", item:weapon, text:kit.name + " (Weapon Lv " + weaponLevel(kit,level) + ") · One weapon per class"});
  }
  const mount = mountRewards[id];
  if (mount) {
    const {name, quality, speed} = mounts[mount];
    const traits = mount === "drake"
      ? "Flight · +" + Math.round((speed / mounts.horse.speed - 1) * 100) + "% speed · No river slowdown"
      : quality;
    rows.push({tab:"mountsTab", item:mount, text:name + " · " + traits});
  }
  if (id === ROADWARDEN_TACK_QUEST_ID) {
    rows.push({tab:"mountsTab", item:roadwardenTack.id, text:roadwardenTack.name + " · " + roadwardenTack.summary});
  }

  const {boon, restore = [], drop} = questBenefits[id] || {};
  const buff = questBuff(id, hero);
  if (buff) rows.push({tab:"buffsTab", item:id, text:buff});
  else if (boon?.potionCooldown) rows.push({text:draughtText(boon)});

  const reserve = hero.character === "knight" ? "guard" : "mana";
  const heal = restore.includes("health") || id === "lanterns";
  const refill = restore.includes(reserve) || id === "chimes";
  const instant = [];
  if (heal && refill) instant.push("Full restore");
  else if (heal) instant.push("Full heal");
  else if (refill) instant.push(hero.resource + " refilled");
  if (drop) instant.push((drop === "full" ? "Full recovery" : drop + " HP") + " potion drop");
  if (instant.length) rows.push({text:instant.join(" · "), instant:true});
  if (id === "quickstep") rows.push({text:"Repeat the drill for a faster time"});
  const trail = stagTrails.findIndex(t => t.id === id);
  if (trail >= 0 && stagTrails[trail+1]) rows.push({text:"Unlocks " + stagTrails[trail+1].title});
  // Frontier objectives describe story outcomes. Their only payouts are XP and crowns.
  if (!rows.length && quest.reward) {
    rows.push(quest.startMethod === "discovery" ? {text:"Story · " + quest.reward, story:true} : {text:quest.reward});
  }
  return rows;
}
