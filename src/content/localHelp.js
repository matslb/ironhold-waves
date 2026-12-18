// Useful leads, short enough to read while the world is still in view.
// Generic offers are also used by villagers without a selected hero.
import { helpClassGuide } from "./help.js?v=20261216-duel";
import { questRewards } from "./questRewards.js";
import { villagerLeads } from "./villagerLeads.js";

export const drakeTrials = [
  { objective:"Rescue a Dragonspine egg on foot", cue:"rescue",
    line:"Find one warm egg on Dragonspine. Leave your mount a little way off so you don’t scare the mothers." },
  { objective:"Slay a wild dragon for an ember", cue:"ember", message:"Egg safe · Hunt a wild dragon",
    line:"Feel that shell. It’s going cold. Hunt a dragon in the open peaks. One live ember will keep my fire burning." },
  { objective:"Hatch the egg at Brunna’s fire", cue:"fire", message:"Ember won · Return to Brunna’s fire",
    line:"Three breaths of heat. Step into the gold on foot, then back outside the red ring as soon as it flares." },
  { objective:"Lead the hatchling up the pass", cue:"feathers", message:"It hatched! Follow the feathers on foot",
    line:"Look, it follows you! Walk to each feather and wait there until it catches up. If you lose sight of it, go back." },
  { objective:"Race home on foot", cue:"race", message:"First flight · Race back to camp",
    line:"It’s ready to race. Start at the far feather and run through both marks on your way home. Beat it to the nest!" },
  { objective:"Return to Brunna" }
];

export const requests = {
  villages: ["See these gaps on my map? Visit three settlements for me. Old journeys count too.", "Full restore · Full recovery potion · Wizard draught cooldown up to 4s shorter", "Map settlements"],
  herbs: ["Six stems of greenfire, please. See that green glow by the lakes? That’s the one.", "+12 max HP · Full heal", "Increase health"],
  raiders: ["Two carts overdue. Clear eight roaming threats for me. I’ll see you kitted out.", "4 road kits · +8 guard/magica/focus/vigor", "Unlock road gear"],
  horse: ["Want to win this mare over? Bring her four bundles of wild oats from south of town.", "Loyal horse · +20% on roads", "Get a horse"],
  spiders: ["Webs on the well ropes again. Kill five dune spiders here in Amber Dunes.", "+6 max HP · Full heal · 28 HP potion", "Clear the wells"],
  dragons: ["Two dragons hunt the passes of Dragonspine. Bring them down before the next crossing.", "+10 magica/focus/vigor · +6 guard", "Train in the peaks"],
  wisps: ["Four wisps are leading folk off the planks in Mistfen. Put those lights out.", "+8 magica/focus/vigor · +5 max HP · Full heal", "Banish wisps"],
  briarStalkers: ["Hear that? No saws. Clear six rootmaws from the timber road in Briarfall Woods.", "4 Briarfall kits · Pathcraft · +4 max HP · +5 guard/magica/focus/vigor · 32 HP potion", "Get Briarfall kits"],
  bogRelics: ["Three shrine bells, lost in Mistfen. I’d like to hear them once more.", "Full recovery potion · Full restore", "Recover relics"],
  skyDrake: ["Five trials. Rescue one egg on foot, win a dragon’s ember, then teach a drake to fly.", "Skyhatched Drake · Flight · +12% speed · No river slowdown", "Get a drake"],
  duneCourser: ["Five waterskin caches lost in the dunes. Bring them back and I’ll saddle you a courser.", "Dune Courser · +6% speed · Extra 20% in the dunes", "Get a courser"],
  roadwardenTack: ["Ride through four waymarks for me. I’ll fit your horse with better tack.", "Roadwarden Tack · +8% horse speed", "Ride faster"],
  watchBells: ["Sound three bells on foot. Stand still on each lit seal until you hear the note.", "Full restore · Full recovery potion", "Join the watch"],
  quickstep: ["Cross four lit marks on foot in twelve seconds. Start on the gold mark.", "32 HP potion · Repeat for a faster time", "Try the footwork drill"],
  cityWrits: ["A guide must know every approach. Inspect four waystones around the Crownford beacon.", "Crownford Drill · +6 guard/magica/focus/vigor", "Learn Crownford Drill"],
  citySanctuary: ["The storm took our light. Relight three lamps for me in the church district.", "+8 max HP · Full heal · 34 HP potion", "Light the sanctuary"],
  crownringTrial: ["Clear one Crownring wave for me. When the bell rings, bank your bonus or fight on.", "4 Crownring kits · +5 max HP · +5 guard/magica/focus/vigor · 32 HP potion", "Try Crownring"]
};

export function questRewardRows(quest, character, level) {
  const hero = helpClassGuide.find(entry => entry.character === character);
  if (hero) return questRewards(quest, hero, level);
  const text = requests[quest.id]?.[1] || quest.reward;
  return text ? [{text}] : [];
}

export function questRewardText(quest, character, level) {
  return questRewardRows(quest, character, level).map(row => row.text).join(" · ");
}

export function briefQuest(quest, locked) {
  if (locked) return "You’ll need a horse first. Visit Rowan at the East Meadow stables.";
  if (quest.state === "done") return "You’ve already claimed this reward.";
  if (quest.state === "ready") return "That takes care of it. Your reward is ready.";
  if (quest.state === "active" && quest.id !== "crownringTrial") {
    return quest.objective + " · " + quest.progress + " of " + quest.target + " complete.";
  }
  return requests[quest.id]?.[0] || quest.body;
}

export function offerFor(npc, quest, locked, xp = quest?.rewardXp) {
  if (locked) return "Requires a horse";
  if (quest?.state === "ready") return "Claim " + xp + " XP";
  if (quest && quest.state !== "done") {
    return quest.state === "active" ? quest.title : requests[quest.id]?.[2] || quest.title;
  }
  if (npc.serviceType === "drill") return "Run Quickstep again";
  if (npc.serviceType === "market") return "Merchant · " + npc.marketTown;
  if (npc.serviceType === "crownring") return "Enter Crownring";
  if (npc.serviceType === "dungeon") return npc.name === "Ilyas" ? "Siltwell Cistern" : "Bellwater Underworks";
  return villagerLeads[npc.name]?.role || "Villager";
}

export function specialty(name) {
  if (["Mira", "Physicker Maud", "Sister Edda", "Nessa", "Ira", "Pavel", "Omid", "Sten", "Vessa", "Amara", "Mirel"].includes(name)) return "supplies";
  if (["Rowan", "Quartermaster Pell", "Saffa", "Brunna", "Ingrid", "Borin", "Zala"].includes(name)) return "mounts";
  if (["Captain Orrin", "Torren", "Edda Thorn", "Marshal Rowan Vale", "Steward Bryn", "Hollis"].includes(name)) return "gear";
  return "travel";
}

export function knownContacts(names) {
  if (!Array.isArray(names)) return [];
  return [...new Set(names.filter(name => typeof name === "string" && Object.hasOwn(villagerLeads, name)))];
}

export function travelHint(from, to) {
  const dx = to.x - from.x, dz = to.z - from.z;
  const distance = Math.round(Math.hypot(dx,dz));
  const direction = ["N","NE","E","SE","S","SW","W","NW"][(8 + Math.round(Math.atan2(dx,-dz) * 4 / Math.PI)) % 8];
  return distance < 3 ? "Here" : distance + " m " + direction;
}

export function nearestPlace(from, entries, point = entry => entry) {
  let nearest = null, limit = Infinity;
  for (const entry of entries) {
    const pos = point(entry);
    const d = (pos.x-from.x)**2 + (pos.z-from.z)**2;
    if (d < limit) { nearest = entry; limit = d; }
  }
  return nearest;
}

// Prefer named landmarks over the nearest unvisited stop. Compare whole
// words, so a short name like "Mill" won't intercept "milling".
export function namedDestination(text, world) {
  const query = " " + text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + " ";
  const mentions = name => query.includes(" " + name.toLowerCase() + " ");
  const beacon = world.lookouts.find(entry => mentions(entry.name)
    || (entry.id === "mill" && (mentions("goldsail") || mentions("mill"))));
  if (beacon) return { label: beacon.name, point: beacon.point, id: beacon.id };
  if (mentions("homestead") || mentions("home")) return { label: "Homestead", point: world.spawn, id: "home" };
  const town = world.villages.find(entry => entry.name && mentions(entry.name));
  if (town) return { label: town.name, point: town, id: town.id };
  return null;
}

// Keep the speaker's local connections when they have work. When those
// run out, send the player to the closest open request or a turn-in.
export function nextEmployer(speaker, jobs, from) {
  const others = jobs.filter(job => job.name !== speaker && !job.locked && job.state !== "done");
  const nearest = state => nearestPlace(from, others.filter(job => job.state === state), job => job.point);
  const local = villagerLeads[speaker]?.leads.map(name =>
    others.find(job => job.name === name && job.state === "available")).find(Boolean);
  return (nearest("ready") || local || nearest("available") || nearest("active"))?.name || null;
}
