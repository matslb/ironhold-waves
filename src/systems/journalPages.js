import { treasureCount, questPay } from "./market.js";
import { requests, travelHint } from "../content/localHelp.js";
import { crafts } from "./lodgings.js";
import { roadBonus } from "./windTrails.js";

function line(parent, tag, text, style) {
  const node = document.createElement(tag);
  if (style) node.className = style;
  node.textContent = text;
  parent.append(node);
  return node;
}

function entry(parent, key, title, subtitle, tag, active, select) {
  const button = line(parent, "button", "", "secondary journal-entry");
  button.type = "button";
  button.dataset.entry = key;
  button.setAttribute("aria-pressed", String(active));
  line(button, "strong", title);
  line(button, "small", subtitle);
  line(button, "span", active ? "Tracking" : tag);
  button.addEventListener("click", select);
  return button;
}

export function renderQuests({ quests, completed, guide, route, select, xp }) {
  const list = document.getElementById("questEntries");
  list.replaceChildren();
  const summary = document.getElementById("questSummary");
  const underway = quests.filter(q => q.state !== "available").length;
  summary.textContent = underway ? underway + (underway === 1 ? " active quest" : " active quests")
    : quests.length ? "Open offers" : completed.length ? "No active quests" : "Your first quest";
  if (!quests.length) {
    if (guide) {
      const active = route?.person === guide;
      entry(list, "guide", "Speak to " + guide, "Follow the gold diamond", "Track", active,
        () => select(active ? null : {person:guide}));
    } else {
      line(list, "p", "Ask a villager about work.");
    }
  }
  for (const q of quests) {
    const active = route?.questId === q.id;
    const ready = q.state === "ready";
    const offer = q.state === "available";
    const subtitle = ready ? "Return to " + q.giver
      : offer ? "Offered by " + q.giver : q.objective + " · " + q.progress + "/" + q.target;
    const row = entry(list, q.id, q.title, subtitle, ready ? "Return" : offer ? "Find giver" : "Track",
      active, () => select(active ? null : {questId:q.id}));
    row.dataset.state = q.state;
    if (offer && active) line(row, "small", q.objective);
    if (!offer && !ready) {
      const bar = line(row, "i", "", "task-progress");
      bar.style.setProperty("--done", Math.min(100, 100*q.progress/q.target) + "%");
    }
    if (active) line(row, "em", "+" + xp(q.rewardXp) + " XP · " + questPay + " crowns · " + (requests[q.id]?.[1] || q.reward).split(" · ")[0]);
  }
  const archive = document.getElementById("completedBook");
  archive.hidden = !completed.length;
  archive.querySelector("summary").textContent = "Completed · " + completed.length;
  const done = document.getElementById("completedList");
  done.replaceChildren();
  for (const q of completed) line(done, "p", q.title + " · " + q.giver);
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
  for (const town of places.towns) road(list, town, found(town) ? "Visited" : "Charted road");
  for (const poi of places.dungeons) {
    const site = world.delves.find(entry => entry.plan.id === poi.id);
    const {count,total} = treasureCount(save.purse,site.plan.theme);
    const detail = save.dungeonClears[poi.id] ? "Cleared" : "Dungeon";
    road(list, {id:poi.id,name:poi.name,point:recovery(poi.id)}, detail + (site.claimed ? " · Cache found" : "") + " · Treasure " + count + "/" + total);
  }

  const lights = document.getElementById("trailList");
  lights.replaceChildren();
  document.getElementById("trailSection").hidden = !places.beacons.length;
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
  document.getElementById("stampStatus").textContent = stamps.length + " stamps · " + sight + " m sight";
  const distance = d => Math.hypot(d.x - player.x, d.z - player.z);
  for (const door of places.houses.sort((a,b) => distance(a) - distance(b))) {
    const active = route?.house === door.id;
    const point = {x:door.x + 1.98*door.nx, z:door.z + 1.98*door.nz};
    const text = door.town + " · " + crafts[door.trade].boon + (stamps.includes(door.id) ? " · Stamped" : "");
    entry(rooms, door.id, door.name, text, "Mark", active,
      () => select(active ? null : {point, label:door.name, house:door.id}));
  }
}
