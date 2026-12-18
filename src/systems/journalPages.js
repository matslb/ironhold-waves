import { landmarks } from "./borderlands.js";
import { frontiers } from "./frontiers.js";
import { raidRoles } from "../content/raids.js";
import { islands } from "./skyIsles.js";
import { observatory } from "./moonwake.js";
import { familiars, selectedFamiliar } from "./familiars.js";
import { isAcquiredQuest } from "./journal.js";
import { treasureCount, questPay } from "./market.js";
import { questRewardRows, travelHint } from "../content/localHelp.js";
import { crafts, houseStampProgress } from "./lodgings.js";
import { roadBonus } from "./windTrails.js";

function line(parent, tag, text, style) {
  const node = document.createElement(tag);
  if (style) node.className = style;
  node.textContent = text;
  parent.append(node);
  return node;
}

function entry(parent, key, title, subtitle, tag, active, select, selectedTag = "Tracking") {
  const button = line(parent, "button", "", "secondary journal-entry");
  button.type = "button";
  button.dataset.entry = key;
  button.setAttribute("aria-pressed", String(active));
  line(button, "strong", title);
  line(button, "small", subtitle);
  line(button, "span", active ? selectedTag : tag);
  button.addEventListener("click", select);
  return button;
}

const rewardTabs = {gearTab:"Loadout", buffsTab:"Buffs", mountsTab:"Mounts"};

function completedQuest(parent, quest, rewards, viewReward) {
  const card = line(parent, "article", "", "quest-receipt");
  const header = line(card, "header", "");
  line(header, "strong", quest.title);
  line(header, "small", quest.giver);
  // Saves record completion, not the temporary XP multiplier at the time.
  line(header, "b", quest.rewardXp + " base XP · " + questPay + " crowns");
  for (const {text, tab, item, instant, story} of rewards) {
    const row = line(card, "div", "", instant || story ? "quest-instant" : "quest-gain");
    line(row, "span", instant ? "On completion · " + text : text);
    if (!tab) continue;
    const link = line(row, "button", rewardTabs[tab], "secondary");
    link.type = "button";
    link.setAttribute("aria-label", "View " + text + " in " + rewardTabs[tab]);
    link.addEventListener("click", () => viewReward(tab, item, card));
  }
}

export function renderQuests({ quests, completed, guide, route, trackedId = route?.questId, select, xp, character, level, viewReward }) {
  const list = document.getElementById("questEntries");
  const acquired = quests.filter(isAcquiredQuest);
  const offers = quests.filter(q => q.state === "available" && q.heard);
  const book = document.getElementById("questOffers") || document.createElement("details");
  list.replaceChildren();
  const summary = document.getElementById("questSummary");
  summary.textContent = acquired.length ? acquired.length + (acquired.length === 1 ? " quest" : " quests")
    : offers.length || completed.length ? "Your next quest" : "Your first quest";
  if (!acquired.length && !offers.length) {
    if (guide) {
      const active = route?.person === guide;
      entry(list, "guide", "Speak to " + guide, "Follow the gold diamond", "Track", active,
        () => select(active ? null : {person:guide}));
    } else {
      line(list, "p", "Ask a villager about work.");
    }
  }
  function preview(row, q) {
    const payout = line(row, "em", "+" + xp(q.rewardXp) + " XP · " + questPay + " crowns");
    for (const reward of questRewardRows(q, character, level)) {
      line(payout, "b", reward.text, reward.instant || reward.story ? "quest-once" : "quest-bonus");
    }
  }
  for (const q of acquired) {
    const tracked = trackedId === q.id;
    const ready = q.state === "ready";
    const subtitle = ready ? "Return to " + q.giver : q.objective + " · " + q.progress + "/" + q.target;
    const row = entry(list, q.id, q.title, subtitle, "Track", tracked,
      () => select({questId:q.id}), route?.questId === q.id ? "Tracking" : "Resume");
    row.dataset.state = q.state;
    if (!ready) {
      const bar = line(row, "i", "", "task-progress");
      bar.style.setProperty("--done", Math.min(100, 100*q.progress/q.target) + "%");
    }
    preview(row, q);
  }
  if (offers.length) {
    // Reuse the disclosure so pinning a giver keeps the list open and focusable.
    book.id = "questOffers";
    book.replaceChildren();
    line(book, "summary", "Offers · " + offers.length);
    for (const q of offers) {
      const pinned = route?.questId === q.id || route?.person === q.giver;
      const row = entry(book, q.id, q.title, "Offered by " + q.giver, "Find giver", pinned,
        () => select(pinned ? null : {questId:q.id}), "Pinned");
      row.dataset.state = q.state;
      if (pinned) line(row, "small", q.objective);
      preview(row, q);
    }
    list.append(book);
  }
  const archive = document.getElementById("completedBook");
  archive.hidden = !completed.length;
  archive.querySelector("summary").textContent = "Completed quests & rewards · " + completed.length;
  const done = document.getElementById("completedList");
  done.replaceChildren();
  for (const q of completed) completedQuest(done, q, questRewardRows(q, character, level), viewReward);
}

export function renderMerchants({ merchants, player, route, select }) {
  const routes = document.getElementById("merchantRoutes");
  routes.replaceChildren();
  for (const { name, town, point } of merchants) {
    const active = route?.person === name;
    entry(routes, name, name, town + " · " + travelHint(player, point), "Track", active,
      () => select(active ? null : { person:name }));
  }
}

export function renderContacts({contacts, player, offer, route, select}) {
  const list = document.getElementById("journalContacts");
  list.replaceChildren();
  if (!contacts.length) line(list, "p", "People you meet or track will appear here.");
  for (const npc of contacts) {
    const active = route?.person === npc.name;
    entry(list, npc.name, npc.name, offer(npc) + " · " + travelHint(player, npc.group.position),
      "Track", active, () => select(active ? null : {person:npc.name}));
  }
}

export function renderPlaces({world, places, save, player, route, select, follow, race, recovery, sight, redraws}) {
  const list = document.getElementById("destinations");
  list.replaceChildren();
  function road(parent, dest, detail) {
    const active = route?.label === dest.name && !route.house;
    entry(parent, dest.id, dest.name, detail + " · " + travelHint(player, dest.point || dest),
      "Route", active, () => active ? select(null) : follow(dest));
  }
  road(list, {id:"home",name:"Homestead",point:world.spawn}, "Home");
  const found = item => world.discovered.has(item.id);
  if (world.moonGarden) {
    const {best,record}=save.moonwake;
    road(list, {...observatory, point:{x:world.origin.x+observatory.x,z:world.origin.z+observatory.z}},
      record===20 ? "Starwhale unlocked · 20/20" : best.length===3 ? "Earn the Starwhale · Best flight "+record+"/20" : "Far north · Star charts "+best.length+"/3");
    if (save.chimes?.length) {
      const names=islands.filter(site=>save.chimes.includes(site.id)).map(site=>site.relic);
      line(list,"p","Cloud islands · "+names.length+"/"+islands.length+" · "+names.join(", "));
    }
  }
  for (const town of places.towns) road(list, town, found(town) ? "Visited" : "Charted road");
  if (world.wildSites) {
    line(list,"p","Frontier quests · Visit the first marker to begin");
    for (const job of frontiers) {
      const point=world.wildSites[job.id]?.[0];
      const state=save.quests?.[job.id]?.state;
      if (point && (!state || state==="available")) road(list,{id:job.id,name:job.title,point},
        job.giver+" · Lv "+job.level+" · "+job.objective);
    }
  }
  if (places.dungeons.some(p=>p.cave)) {
    line(list,"p","Descent · Gather at the ladder. Walk on to set the party size. Solo is welcome.");
    line(list,"p",Object.values(raidRoles).join(" "));
    if (places.dungeons.some(p=>p.cave && save.dungeonClears[p.id]))
      line(list,"p","Veteran runs · Clear the cave first. Bring heroes at or above its level and at least level 30. It scales to the lowest hero level. The guardian pays that many extra crowns.");
  }
  for (const poi of places.dungeons) {
    if (poi.cave) {
      const status = save.dungeonClears[poi.id] ? "Cleared" : poi.cave.raid ? "Raid" : "Cavern";
      road(list,{id:poi.id,name:poi.name,point:recovery(poi.id)},status+" · Lv "+poi.cave.level+" · "+poi.cave.depth+" m · "+(familiars[selectedFamiliar(save, poi.id)]?.name || poi.cave.boss));
      continue;
    }
    const site = world.delves.find(entry => entry.plan.id === poi.id);
    const {count,total} = treasureCount(save.purse,site.plan.theme);
    const detail = save.dungeonClears[poi.id] ? "Cleared" : "Dungeon";
    road(list, {id:poi.id,name:poi.name,point:recovery(poi.id)}, detail + (site.claimed ? " · Cache found" : "") + " · Treasure " + count + "/" + total);
  }

  const charted=landmarks.filter(site=>world.atlas?.known(site.x,site.z));
  if (world.atlas) {
    const count=landmarks.filter(site=>save.purse.found.includes(site.id)).length;
    line(list,"p","Outer treasures · "+count+"/"+landmarks.length);
    if (!charted.length) line(list,"p","Between the rivers, follow the copper trail east or the pale track west.");
  }
  for (const site of charted) {
    const point={x:world.origin.x+site.x,z:world.origin.z+site.z};
    const found=save.purse.found.includes(site.id);
    const active=route?.label===site.name;
    entry(list,site.id,site.name,site.region+" · "+(found ? site.relic+" found" : "Treasure nearby")+
      " · "+travelHint(player,point),"Pin",active,()=>select(active ? null : {point,label:site.name,landmark:true}),"Pinned");
  }

  const lights = document.getElementById("trailList");
  lights.replaceChildren();
  document.getElementById("trailSection").hidden = !places.beacons.length && !redraws;
  if (redraws) line(lights, "p", redraws + (redraws === 1 ? " redraw" : " redraws") + " per trial");
  for (const mark of places.beacons) {
    const label = found(mark) ? "Lit" : "Unlit";
    road(lights, mark, label + (save.purse.found.includes(mark.id) ? " · Treasure found" : " · Treasure nearby"));
  }

  const races = document.getElementById("windList");
  const notes = document.getElementById("chimeNotes");
  races.replaceChildren();
  notes.replaceChildren();
  const bonus = roadBonus(world.discovered);
  document.getElementById("windBook").hidden = !places.races.length && !bonus;
  document.getElementById("windCount").textContent = places.races.length
    ? "Start at the red arch. Aim for the centre of each gate." : "";
  if (bonus) line(notes, "li", "Wind chimes · +" + bonus + "% road speed on foot");
  for (const t of places.races) {
    const best = save.records[t.id];
    const active = route?.trail === t.id;
    const text = (best ? "Best " + best.toFixed(1) + " s · " : "") + "★ " + t.gold + " s";
    entry(races, t.id, t.name, text, "Find start", active, () => active ? select(null) : race(t));
    if (found(t) && !found(t.chime)) line(notes, "li", t.chime.hint);
  }

  const rooms = document.getElementById("roomList");
  rooms.replaceChildren();
  document.getElementById("ledgerHelp").hidden = !places.houses.length;
  const stamps = save.ledger.stamps;
  document.getElementById("stampStatus").textContent = houseStampProgress(stamps, world.doors.length) +
    " · " + sight + " m map reveal radius";
  const distance = d => Math.hypot(d.x - player.x, d.z - player.z);
  for (const door of places.houses.sort((a,b) => distance(a) - distance(b))) {
    const active = route?.house === door.id;
    const point = {x:door.x + 1.98*door.nx, z:door.z + 1.98*door.nz};
    const text = door.town + " · " + crafts[door.trade].boon + (stamps.includes(door.id) ? " · Stamped" : "");
    entry(rooms, door.id, door.name, text, "Mark", active,
      () => select(active ? null : {point, label:door.name, house:door.id}));
  }
}
