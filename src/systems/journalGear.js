import { setPromptText } from "./gamepadPrompts.js";
import { actionIcons } from "../content/help.js?v=20261216-duel";
import { abilityDescriptions, abilityDisplayNames, abilityUnlockLevels, trainingFor } from "../content/rpg.js?v=20261216-duel";
import { runDistance } from "./mountedCombat.js";
import { marketIcon } from "./marketView.js";
import { kitColors } from "../content/marketKits.js";

// Small engraved silhouettes use the same 32-unit grid as the action icons.
const engravings = {
  horse:"M7 29q-1-8 5-13l-6 3-3-4 6-8 1-5 4 4 5-3-1 5q10 4 10 21zM17 8q7 7 2 15l5 6M6 12l5 4m0-6h1M6 25h14",
  drake:"M6 29q7-8 9-13L4 19l-2-4 7-6-3-6 8 4 8-5-3 7 10-2-6 7 6 2-5 4 4 8zM11 11l3 1m6 0-3 9 6 7M5 15l1-1",
  courser:"M12 29q7-10 2-14L3 17q1-7 8-9L7 3l10 3 9-3-4 7q7 10 4 19zM9 10l5 5m2-5h2m4 5-4 8 6-2-5 6",
  stag:"M12 14Q3 10 5 2m2 7L2 7m9 5-1-7m10 9q9-4 7-12m-2 7 5-2m-9 5 1-7M10 15l-7-2q1 6 7 6l2 7 4 4 4-4 2-7q6 0 7-6l-7 2-6-3zM12 20l1 1m7-1-1 1m-5 5h4",
  starwhale:"M3 17q9-9 17-1 4 4 6 0l-4-5 5 1 3-4q1 6-2 9-2 8-12 8L9 29l1-5q-7 0-7-7ZM8 18h1m4 2 6 1M13 2l1 4 4 1-4 1-1 4-1-4-4-1 4-1z",
  glowroot:"M16 13Q4 0 2 8q1 9 10 10-9 1-7 10l10-6m1-9Q28 0 30 8q-1 9-10 10 9 1 7 10l-10-6M12 4l4 6 4-6m-4 6v16M7 11l3 2m15-2-3 2",
  amber:"M4 3l9 7h6l9-7-2 12 3 4-8 4-5 6-5-6-8-4 3-4zM6 15l7 4 3 8 3-8 7-4M16 12l2 3-2 2-2-2z",
  undertow:"M2 7l10 3 4-5 4 5 10-3-6 10-8 6-8-6zM16 23q9 1 4 6M8 12l4 2m12-2-4 2M16 9v9",
  blackice:"M5 4l8 5h6l8-5-1 10q2 11-10 15Q4 25 6 14zM6 12l10 5 10-5M10 16l2 1m8 0 2-1m-8 2 2 4 2-4",
  alone:"M4 27Q3 18 13 18a7 7 0 1 1 6 0q10 0 9 9z",
  sash: "M5 10l4-4 18 15-4 5L5 10zm13 12-3 7-2-4-4 1 4-9m4-4 6-7 4 4-6 6M8 11l3-3m9 15 4-4",
  bracers: "M5 7l5-4 14 3 2 5-4 14-6 4-8-4L5 7zm1 3 19 3M8 21l14 2M16 12l3 5-4 4-3-5z",
  tide: "M10 4h12l7 23-7-2-6 3-6-3-7 2L10 4zm0 0q6 8 12 0M9 19q3-4 7 0t7 0M15 9l-3 4 4 3 4-3-3-4",
  sun: "M6 4h13v11l6 4 4 2v6H4v-7l3-5zM7 9h12M5 23h23M13 11l-3 4 3 3 3-3z",
  knight_rimeguard_falchion: "M8 19Q17 12 19 4l10-2-3 10-13 11M4 16l12 12M11 21l-6 6m-2-2 4 4M13 18l9-9",
  wizard_rimeglass_staff: "M4 28l13-13m-5-5q1 9 10 10M18 8l10-4-4 10-6 1zM16 16l-2-12m2 12 12 2M6 23l3 3",
  ranger_snowfin_bow: "M4 4q12 3 15 8l7 1-2 4q2 2 4 11L4 4zm7 2-2 4m14 13 4-2M4 28 23 9l-5 1m5-1-1 5",
  sentinel_glacier_trident: "M4 28l16-16m-7 0 4-7-2 7 5 5 7-2-7 4-8-8zM17 15 29 3M21 9l7-6-5 8",
  knight_arming_sword: "M9 19 23 5l5-1-1 5-14 14M6 16l10 10M11 21l-6 6m-2-2 4 4M13 19l9-9",
  knight_roadwarden_blade: "M9 19 26 3h3v3L13 23M4 15l4 3 1 3 3 1 5 6M10 22l-5 5m-2-2 4 4M15 16l9-9",
  knight_crownring_maul: "M4 26l13-13 2 2L6 28zM9 8l5-5 15 15-5 5zM12 11l5-5m4 14 5-5M18 11l3 3",
  knight_briarfall_hookblade: "M9 19 23 5l6-2-2 9-7 1 1 5-8 5M7 16l9 9M11 21l-6 6m-2-2 4 4M13 19l6-6",
  wizard_oak_staff: "M4 28 18 14M14 11q1 7 8 7l6-7-2-6-6-1-4 5 5 4 2-4M6 23l3 3",
  wizard_wayfinder_focus: "M4 28 17 15m-4-5 4 5 5 4M13 10 26 4l2 2-6 13M17 15l6-6M6 23l3 3",
  wizard_briar_focus: "M4 28 17 15M16 16c-5-1-5-6-3-11l2 6 5 1 1 5 6 2c-5 2-10 2-11-3ZM20 8l7-4-3 7zM7 22l3 3",
  wizard_stormcall_rod: "M4 28 16 16M12 12l8 8M20 3l-4 9 5-1-2 5 10-10-6 1 2-4zM6 23l3 3",
  ranger_ash_bow: "M5 6q17-1 21 20L5 6ZM5 27 24 8m-5 1 5-1-1 5M4 23l5 5",
  ranger_roadwarden_bow: "M4 5q11-1 17 6t6 16L4 5ZM11 3l-1 5m13 14 5-1M5 27 24 8m-5 1 5-1-1 5M4 23l5 5",
  ranger_crownring_recurve: "M3 9l3-5 10 3 9 9 3 10-5 3M6 4l22 22M5 27 24 8m-6 1 6-1-1 6M4 23l5 5",
  ranger_briarstring_bow: "M5 5q12 0 13 6l5-1-1 5q6 3 5 12L5 5ZM5 27 24 8m-4 0h4v4M4 23l5 5",
  sentinel_ironshod_halberd: "M4 28 26 6m-7 3 9-5-5 9M14 13l-3-6 7 3m3 3 6 3-10 9 1-9M6 23l3 3",
  sentinel_roadwarden_glaive: "M4 28 17 15M14 15Q13 4 28 4l-5 9-6 4zM17 12l6-5M6 23l3 3",
  sentinel_briarfall_bill: "M4 28 23 9l5-5-3 8q4 7-7 8l4-5-5-1M16 10l6 6M6 23l3 3",
  sentinel_crownring_partisan: "M4 28 15 17M14 10l2 6 6 2M16 15l3-7 9-4-4 9-7 3M16 16l7-7M6 23l3 3"
};

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) setPromptText(node, text);
  return node;
}

function engraving(id) {
  const ns = "http://www.w3.org/2000/svg";
  const icon = document.createElementNS(ns, "svg");
  icon.setAttribute("viewBox", "0 0 32 32");
  icon.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", engravings[id] || "M16 3 26 16 16 29 6 16ZM16 11l3 5-3 5-3-5Z");
  icon.append(path);
  return icon;
}

// Use one page per tab. Only the selected page is built, and changing an
// item refreshes that page without sending focus back to the tab strip.
function button(className, text, choose) {
  const b = element("button", className, text);
  b.type = "button";
  if (choose) b.addEventListener("click", choose);
  return b;
}

function heading(parent, title, link, action) {
  const row = element("div", "gear-heading");
  row.append(element("h3", "", title));
  if (link) row.append(button("gear-link", link + " ›", action));
  parent.append(row);
  return row.lastElementChild;
}

function note(parent, text) {
  if (text) parent.append(element("p", "gear-note", text));
}

function iconFor(item) {
  const mark = item.affix || item.marketIcon;
  const icon = mark ? marketIcon(mark) : engraving(item.id);
  const color = item.affix ? kitColors[item.affix] : item.color;
  if (color) icon.style.stroke = "#" + color.toString(16).padStart(6, "0");
  return icon;
}

function itemButton(item, active, action, select, blocked) {
  const row = button("gear-kit");
  row.dataset.kit = item.id;
  row.setAttribute("aria-pressed", String(active));
  // Selected rows remain focusable after a swap, including with a controller.
  if (active) row.setAttribute("aria-disabled", "true");
  else if (blocked || item.disabled) row.disabled = true;
  else row.addEventListener("click", () => select(item.id));
  const copy = element("span", "gear-copy");
  copy.append(element("strong", "", item.name), element("span", "", item.summary));
  if (item.detail) copy.append(element("small", "", item.detail));
  const label = !active && blocked && !item.disabled ? "Unavailable" : action;
  row.append(iconFor(item), copy, element("span", "gear-action", label));
  return row;
}

// A save contains boons for all classes. Only report the ones this hero
// receives, including the actual Draught reduction after its cooldown floor.
export function heroBoons(guide, boons, draughtReduction = 0) {
  const reserve = guide.character === "knight" ? boons.guard : boons.mana;
  const stats = [boons.health && "+" + boons.health + " HP", reserve && "+" + reserve + " " + guide.resource].filter(Boolean);
  const entries = [];
  if (stats.length) entries.push({group:"boon", label:"Exploration boons", value:stats.join(" · ")});
  if (guide.character === "wizard" && draughtReduction > 0) {
    entries.push({group:"boon", label:"Potion drill", value:"−" + draughtReduction + " s Draught cooldown"});
  }
  return entries;
}

export function journalVitals(player) {
  const down = player.character === "wizard" || player.character === "ranger";
  const resource = player.maxGuard ? player.guard : player.mana;
  return [[Math.ceil(player.health), player.maxHealth],
    [down ? Math.floor(resource) : Math.ceil(resource), player.maxGuard || player.maxMana]];
}

export function updateJournalVitals(root, player) {
  const stats = root.querySelector(".gear-stats");
  if (!stats) return;
  const values = journalVitals(player);
  stats.querySelectorAll("b").forEach((label, index) => {
    const [amount, max] = values[index];
    const value = Math.max(0, amount);
    const text = value + " / " + max;
    if (label.textContent === text) return;
    label.textContent = text;
    label.parentElement.nextElementSibling.style.setProperty("--fill", Math.min(100, value / max * 100) + "%");
  });
}

function profile(panel, {guide, level, player}) {
  const hero = element("header", "gear-hero");
  const portrait = element("span", "gear-portrait");
  portrait.dataset.hero = guide.character;
  const stats = element("div", "gear-stats");
  stats.append(element("small", "", "Level " + level), element("strong", "", guide.name));
  for (const name of ["Health", guide.resource]) {
    const line = element("span", "", name);
    line.append(element("b", ""));
    stats.append(line, element("i", ""));
  }
  hero.append(portrait, stats);
  panel.append(hero);
  updateJournalVitals(hero, player);
}

function slot(panel, label, item, fallback, open) {
  const link = button("gear-slot", "", open);
  const text = element("span", "", label);
  text.append(element("strong", "", item?.name || fallback));
  link.append(item ? iconFor(item) : engraving({Mount:"horse", Familiar:"glowroot", Apparel:"tide"}[label]), text);
  panel.append(link);
  return link;
}

function skillIcon(id) {
  const mark = element("span", "gear-sigil");
  mark.innerHTML = actionIcons[id]; // Authored SVG shared with the action dock.
  return mark;
}

function loadout(left, right, data) {
  const { apparel, worn, outfits, outfit, stable, activeMount, companions, companion,
    next, kits, equipped, blocked, equip, go, browse, skills } = data;
  profile(left, data);
  note(left, next && "Next · " + next);
  const find = (list, id) => list.find(item => item.id === id);
  slot(left, "Apparel", find(apparel, worn), "No apparel", () => go("attire"));
  slot(left, "Outfit", find(outfits, outfit), "House colors", () => go("attire", "outfits"));
  slot(left, "Mount", find(stable, activeMount), "Find a mount", () => go("mounts"));
  slot(left, "Familiar", find(companions, companion), "Traveling alone", () => go("familiars"));

  heading(right, "Equipped weapon", "Browse market", () => browse("Kits")).dataset.market = "Kits";
  const alternatives = kits.filter(item => item.id !== equipped);
  const current = itemButton(find(kits, equipped), true, alternatives.length ? "Change" : "Equipped");
  right.append(current);
  if (alternatives.length) {
    const list = element("div", "gear-alternatives");
    list.id = "otherWeapons";
    list.hidden = true;
    current.removeAttribute("aria-disabled");
    current.removeAttribute("aria-pressed");
    current.setAttribute("aria-controls", list.id);
    current.setAttribute("aria-expanded", "false");
    current.addEventListener("click", () => {
      list.hidden = !list.hidden;
      current.setAttribute("aria-expanded", String(!list.hidden));
      current.lastElementChild.textContent = list.hidden ? "Change" : "Close";
    });
    for (const item of alternatives) list.append(itemButton(item, false, "Equip", equip, blocked));
    right.append(list);
  }
  note(right, blocked || (!alternatives.length ? "Earn weapons from quests and chests or buy them at the Market." : ""));
  heading(right, "Skill bar", "View skills", () => go("skills"));
  const bar = element("div", "gear-bar");
  for (const [index, skill] of skills.entries()) {
    const key = button("gear-shortcut", "", () => go("skills", skill.id));
    key.title = abilityDisplayNames[skill.id];
    key.classList.toggle("is-locked", skill.locked);
    key.append(skillIcon(skill.id), element("strong", "", data.guide.abilities[index].touch), element("span", "", skill.locked ? "Lv " + abilityUnlockLevels[skill.id] : skill.control));
    if (!skill.locked) key.lastElementChild.dataset.binding = index;
    bar.append(key);
  }
  right.append(bar);
  note(right, data.guide.lesson);
}

function training(left, right, data) {
  const { guide, skills, level } = data;
  profile(left, data);
  heading(left, guide.combo);
  note(left, guide.lesson);
  heading(left, "Class training");
  for (const step of trainingFor(guide.character)) {
    const row = element("div", "gear-training");
    row.classList.toggle("learned", level >= step.level);
    row.append(element("strong", "", "Lv " + step.level), element("span", "", step.name));
    left.append(row);
  }
  heading(right, guide.name + " skills");
  for (const [index, {id, hint, control, locked, cost, cooldown}] of skills.entries()) {
    const entry = element("details", "gear-skill");
    entry.dataset.skill = id;
    entry.classList.toggle("is-locked", locked);
    const summary = element("summary", "");
    const copy = element("span", "gear-copy");
    const title = element("strong", "", abilityDisplayNames[id]);
    if (locked) title.append(element("em", "", "Level " + abilityUnlockLevels[id]));
    copy.append(title, element("span", "", hint));
    const stats = [cost && cost + " " + guide.resource, cooldown && Number(cooldown.toFixed(2)) + " s cooldown"].filter(Boolean);
    if (stats.length) copy.append(element("small", "", stats.join(" · ")));
    summary.append(skillIcon(id), copy, element("kbd", "", control));
    summary.lastElementChild.dataset.binding = index;
    entry.append(summary);
    note(entry, abilityDescriptions[id]);
    right.append(entry);
  }
}

function effect(parent, label, detail) {
  const row = element("div", "gear-effect");
  row.append(element("strong", "", label), element("span", "", detail));
  parent.append(row);
}

export function updateJournalEffects(root, active) {
  const list = root.querySelector(".gear-active");
  list.replaceChildren();
  if (!active.length) note(list, "No temporary effects active.");
  for (const entry of active) effect(list, entry.label, entry.value);
}

function buffs(left, right, data) {
  profile(left, data);
  heading(left, "Active effects");
  const live = element("div", "gear-active");
  left.append(live);
  updateJournalEffects(left, data.active);
  heading(right, "Equipment bonuses", "Loadout", () => data.go("gear"));
  for (const entry of data.bonuses) effect(right, entry.label, entry.value);
  if (!data.bonuses.length) note(right, "Equip weapons or apparel with bonuses to see their effects here.");
  heading(right, "Perks & boons");
  for (const perk of data.perks) effect(right, perk.name + " · Rank " + perk.rank, perk.summary);
  for (const entry of data.boons) effect(right, entry.label, entry.value);
  if (!data.perks.length && !data.boons.length) note(right, "Finish quests and clear dungeons to earn lasting bonuses.");
}

// The Market lends its existing canvas, cached models and rotation controls.
// It takes the canvas back when opened, so only one preview is ever drawn.
function showcase(left, data, item, category) {
  const stage = element("div", "gear-stage");
  const canvas = data.preview(item.id, category);
  canvas.setAttribute("aria-label", item.name + " preview");
  stage.append(canvas, element("span", "gear-turn", data.pad ? "Right stick to turn" : "Drag to turn"));
  left.append(stage);
}

function attire(left, right, data) {
  const { apparel, worn, outfits, outfit, blocked, equip, dress, browse } = data;
  const current = outfits.find(o => o.id === outfit);
  const bonus = apparel.find(a => a.id === worn);
  showcase(left, data, current, "Outfits");
  function jump(item, category) {
    const target = item ? right.querySelector('[data-kit="' + item.id + '"]') : right.querySelector('[data-market="' + category + '"]');
    target.focus({preventScroll:true});
    target.scrollIntoView({block:"nearest"});
  }
  slot(left, "Apparel", bonus, "No apparel", () => jump(bonus, "Apparel"));
  slot(left, "Outfit", current, "", () => jump(current, "Outfits"));
  heading(right, "Apparel", "Browse apparel", () => browse("Apparel")).dataset.market = "Apparel";
  note(right, blocked || (apparel.length
    ? "Wear one piece per hero for its bonus."
    : "Find bonus gear in dungeon chests or buy it at the Market."));
  for (const item of apparel) {
    const active = item.id === worn;
    right.append(itemButton(item, active, active ? "Worn" : "Wear", equip, blocked));
  }
  heading(right, "Outfits", "Browse outfits", () => browse("Outfits")).dataset.market = "Outfits";
  note(right, "Colors are shared by all heroes and leave stats unchanged.");
  for (const item of outfits) {
    const active = item.id === outfit;
    right.append(itemButton(item, active, active ? "Worn" : "Wear", dress, blocked));
  }
}

function mounts(left, right, data) {
  const { stable, activeMount, mountBlocked, chooseMount, finery, browse } = data;
  const owned = stable.filter(m => !m.disabled);
  const current = owned.find(m => m.id === activeMount);
  if (current) {
    showcase(left, data, current, "Coats");
    heading(left, current.name);
    note(left, current.summary);
    for (const gear of finery) {
      slot(left, gear.category === "Armor" ? "Mount armor" : "Coat", gear, "", () => browse(gear.category)).dataset.market = gear.category;
    }
  } else {
    const banner = element("div", "gear-emblem");
    banner.append(engraving("horse"));
    left.append(banner);
    heading(left, "Your first mount");
    note(left, "Visit Rowan in East Meadow and complete his quest to earn a horse.");
  }
  heading(right, "Mounts · " + owned.length + " / " + stable.length);
  note(right, mountBlocked || "Gallop " + runDistance + " m to charge a strike.");
  for (const item of [...owned, ...stable.filter(m => m.disabled)]) {
    const active = item.id === activeMount;
    const action = active ? "Active" : item.disabled ? "Locked" : "Select";
    right.append(itemButton(item, active, action, chooseMount, mountBlocked));
  }
}

function familiars(left, right, data) {
  const { companions, companion, call, blocked } = data;
  const current = companions.find(c => c.id === companion);
  const banner = element("div", "gear-emblem");
  banner.append(iconFor(current || {id:"glowroot"}));
  left.append(banner);
  heading(left, current?.name || "Traveling alone");
  note(left, current ? current.summary : "Gather both fragments in a cavern, defeat its guardian and rescue a familiar at the last ladder.");
  if (current) {
    const dismiss = button("secondary", "Dismiss familiar", () => call("alone"));
    dismiss.disabled = !!blocked;
    left.append(dismiss);
  }
  heading(right, "Familiars · " + companions.filter(c => c.owned).length + " / " + companions.length);
  note(right, blocked || "One familiar can follow you at a time.");
  for (const pet of companions) {
    const active = companion === pet.id;
    const action = active ? "Following" : pet.owned ? "Call" : pet.tracked ? "Clear route" : pet.disabled ? "Locked" : "Route";
    right.append(itemButton(pet, active, action, call, blocked));
  }
}

const pages = { gearPage:loadout, skillsPage:training, buffsPage:buffs, mountsPage:mounts, attirePage:attire, familiarsPage:familiars };

export function renderJournalGear(root, data) {
  const left = element("div", "gear-profile");
  const right = element("div", "gear-list");
  pages[root.id](left, right, data);
  root.replaceChildren(left, right);
}
