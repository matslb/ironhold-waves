import { comparedValue, weaponHighlights } from "./weaponHighlights.js";
import { setPromptText } from "./gamepadPrompts.js";
import { actionIcons } from "../content/help.js?v=20261216-duel";
import { abilityDescriptions, abilityDisplayNames, abilityUnlockLevels, trainingFor } from "../content/rpg.js?v=20261216-duel";
import { unguardedRamDamage, runDistance } from "./mountedCombat.js";
import { marketIcon } from "./marketView.js";

// Small engraved silhouettes use the same 32-unit grid as the action icons.
const engravings = {
  tack:"M6 4h6v5l-2 1c-3 8 0 13 6 13s9-5 6-13l-2-1V4h6c7 12 3 25-10 25S-1 16 6 4ZM6 14h1m18 0h1M8 21h1m14 0h1m-8 5h.1",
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

function heading(parent, title) {
  const row = element("div", "gear-heading");
  row.append(element("h3", "", title));
  parent.append(row);
}

function note(parent, text) {
  if (text) parent.append(element("p", "gear-note", text));
}

function iconFor(item) {
  const icon = item.marketIcon ? marketIcon(item.marketIcon) : engraving(item.id);
  const color = item.color;
  if (color) icon.style.stroke = "#" + color.toString(16).padStart(6, "0");
  return icon;
}

function itemCopy(item) {
  const copy = element("span", "gear-copy");
  const name = element("strong", "", item.name);
  if (item.ramDamage) name.append(element("b", "mount-damage", item.ramDamage + " ram damage"));
  copy.append(name, element("span", "", item.summary));
  if (item.detail) copy.append(element("small", "", item.detail));
  return copy;
}

function itemButton(item, active, action, select, blocked) {
  const row = button("gear-kit");
  row.dataset.kit = item.id;
  row.setAttribute("aria-pressed", String(active));
  // Selected rows remain focusable after a swap, including with a controller.
  if (active) row.setAttribute("aria-disabled", "true");
  else if (blocked || item.disabled) row.disabled = true;
  else row.addEventListener("click", () => select(item.id));
  const label = !active && blocked && !item.disabled ? "Unavailable" : action;
  row.append(iconFor(item), itemCopy(item), element("span", "gear-action", label));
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
  const health = root.querySelector(".pouch-health");
  if (health) {
    const text = Math.max(0, Math.ceil(player.health)) + " / " + player.maxHealth + " HP";
    if (health.textContent !== text) health.textContent = text;
  }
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
}

function skillIcon(id) {
  const mark = element("span", "gear-sigil");
  mark.innerHTML = actionIcons[id]; // Authored SVG shared with the action dock.
  return mark;
}

function weaponTraits(item) {
  if (!item.effect) {
    const traits = element("div", "weapon-traits");
    for (const trait of item.summary.split(" · ")) traits.append(element("span", "", trait));
    return traits;
  }
  const { affix, name, total } = item.effect;
  const effect = element("div", "weapon-effect");
  effect.dataset.affix = affix;
  const copy = element("div", "effect-copy");
  const heading = element("div", "effect-heading");
  heading.append(element("strong", "", name));
  if (total) heading.append(element("b", "effect-total", total));
  copy.append(heading, element("span", "", item.summary));
  effect.append(marketIcon(affix), copy);
  return effect;
}

function weaponShortcuts(data) {
  const names = new Map(data.kits.map(kit => [kit.id, kit.name]));
  let slots = data.weaponSlots;
  let selected;
  const root = element("section", "weapon-shortcuts");
  const title = element("div", "shortcut-title");
  title.append(element("strong", "", "Weapon shortcuts"),
    element("span", "shortcut-keyboard", "1–5 to equip · G to cycle"),
    element("span", "shortcut-pad", "D-pad ← cycles assigned weapons"));
  const hint = element("p", "");
  hint.setAttribute("role", "status");
  const row = element("div", "shortcut-row");
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", "Weapon shortcuts");
  const keys = slots.map((_, index) => {
    const key = button("weapon-key", "", () => {
      slots = data.assignSlot(index, selected.id);
      update(selected);
    });
    key.append(element("kbd", "", String(index + 1)), element("span", ""));
    row.append(key);
    return key;
  });
  root.append(title, hint, row);
  function update(item) {
    selected = item;
    const previous = slots.indexOf(item.id);
    hint.textContent = previous < 0 ? "Choose a slot below for " + item.name + "."
      : "Select the highlighted slot to clear it or another slot to move " + item.name + ".";
    keys.forEach((key, index) => {
      const name = names.get(slots[index]);
      const action = index === previous ? "Clear " + item.name
        : !name ? "Assign " + item.name
        : previous < 0 ? "Replace " + name + " with " + item.name
        : "Swap " + name + " and " + item.name;
      key.title = action;
      key.setAttribute("aria-label", "Slot " + (index + 1) + ". " + action);
      key.setAttribute("aria-pressed", String(index === previous));
      key.querySelector("span").textContent = name || "Empty";
      key.classList.toggle("empty", !name);
    });
  }
  return { root, update };
}

function weaponPanel(panel, item, equipped, blocked, equip) {
  const active = item.id === equipped.id;
  const header = element("div", "weapon-header");
  const title = element("div", "weapon-title");
  const origin = element("div", "weapon-origin");
  origin.append(element("strong", "", "Weapon Lv " + item.level), element("span", "", item.source));
  title.append(origin, element("h3", "", item.name));
  header.append(title);
  if (active) {
    header.append(element("span", "weapon-equipped", "✓ Equipped"));
  } else {
    const use = button("weapon-equip", "Equip", () => equip(item.id));
    use.disabled = !!blocked;
    use.setAttribute("aria-label", "Equip " + item.name);
    header.append(use);
  }
  const upgrade = element("div", "weapon-upgrade");
  if (item.upgrade) {
    upgrade.append(element("strong", "", item.trained ? "Upgrade active" : "Upgrade at hero Lv " + item.upgrade.level),
      element("span", "", item.upgrade.summary));
  } else upgrade.hidden = true;

  const info = element("details", "weapon-info");
  info.open = !!panel.querySelector(".weapon-info")?.open;
  info.append(element("summary", "", "Stats & trait guide"));
  if (item.detail) note(info, item.detail);
  if (item.traitGuide) note(info, item.traitGuide);
  if (!active) note(info, "Comparing " + equipped.name + " → " + item.name + " with your current gear and perks.");
  for (const [i, row] of item.rows.entries()) {
    const before = equipped.rows[i];
    if (i >= 3 && !row.relevant && !before.relevant && row.value === before.value) continue;
    const line = element("div", "weapon-explanation");
    const values = element("div", "weapon-values");
    if (row.value !== before.value) values.append(element("span", "", before.value + " → "));
    values.append(comparedValue("b", row, before));
    line.append(element("strong", "", row.name), values, element("span", "", row.hint));
    info.append(line);
  }
  note(info, "Weapon level shows progression. You can equip any weapon you own. Stats include active upgrades.");
  info.addEventListener("toggle", () => {
    if (info.open && info.firstElementChild === document.activeElement) {
      info.querySelector(".weapon-explanation").scrollIntoView({block:"nearest"});
    }
  });
  panel.replaceChildren(header, weaponTraits(item), weaponHighlights(item, equipped), upgrade, info);
  if (blocked) note(panel, blocked);
}

function armory(left, right, data) {
  const { kits, equipped, blocked, equip } = data;
  const shortcuts = weaponShortcuts(data);
  const current = kits.find(k => k.id === equipped);
  const gallery = element("div", "weapon-gallery");
  const stage = element("div", "gear-stage");
  const strip = element("div", "weapon-strip");
  strip.setAttribute("role", "group");
  strip.setAttribute("aria-label", "Preview owned weapons");
  const panel = element("div", "weapon-panel");
  panel.setAttribute("aria-live", "polite");
  let selected;
  function inspect(item) {
    if (selected === item) return;
    selected = item;
    const canvas = data.preview(item.id, "Kits");
    canvas.setAttribute("aria-label", item.name + " preview");
    stage.replaceChildren(canvas, element("span", "gear-turn", data.pad ? "Right stick to turn" : "Drag to turn"));
    for (const tile of strip.children) tile.setAttribute("aria-pressed", String(tile.dataset.kit === item.id));
    weaponPanel(panel, item, current, blocked, equip);
    shortcuts.update(item);
  }
  const sorted = kits.slice().sort((a,b) => a.level - b.level || a.name.localeCompare(b.name));
  for (const item of sorted) {
    const tile = button("weapon-tile", "", () => inspect(item));
    tile.dataset.kit = item.id;
    tile.title = item.name + " · Weapon Lv " + item.level + (item === current ? " · Equipped" : "");
    tile.setAttribute("aria-label", "Preview " + tile.title);
    tile.append(data.thumbnail(item.id), element("span", "", item.name), element("small", "", "Lv " + item.level));
    if (item === current) tile.append(element("b", "", "✓"));
    strip.append(tile);
  }
  const rack = element("div", "weapon-rack");
  function arrow(direction) {
    const key = button("weapon-arrow", direction < 0 ? "‹" : "›", () => {
      const index = (sorted.indexOf(selected) + direction + sorted.length) % sorted.length;
      inspect(sorted[index]);
      strip.children[index].scrollIntoView({block:"nearest", inline:"center"});
    });
    key.setAttribute("aria-label", direction < 0 ? "Previous weapon" : "Next weapon");
    return key;
  }
  if (kits.length > 1) rack.append(arrow(-1), strip, arrow(1));
  else rack.append(strip);
  gallery.append(stage, rack);
  left.append(gallery);
  right.append(panel, shortcuts.root);
  inspect(kits.find(item => item.id === data.inspected) || current);
}

function apparelList(panel, { apparel, worn, equip, blocked }, preview) {
  heading(panel, "Apparel");
  if (preview) note(panel, blocked || (apparel.length
    ? "Wear one piece per hero for its bonus."
    : "Find apparel in dungeon chests or visit a merchant."));
  for (const item of apparel) {
    const active = item.id === worn;
    const row = itemButton(item, active, active ? "Worn" : "Wear", equip, blocked);
    panel.append(row);
    if (active && preview) equippedSlot(preview, "Apparel", item, row);
  }
}

function loadout(left, right, data) {
  armory(left, right, data);
  if (data.apparel.length) apparelList(right, data);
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
  for (const [index, {id, hint, control, locked, cost, cooldown, damage}] of skills.entries()) {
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
    if (damage.length) {
      const row = element("div", "skill-damage");
      row.append(element("span", "", "Damage"));
      for (const [label, value] of damage) {
        const stat = element("span", "", label);
        stat.append(element("strong", "", String(value)));
        row.append(stat);
      }
      entry.append(row);
    }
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
  heading(right, "Equipment bonuses");
  for (const entry of data.bonuses) effect(right, entry.label, entry.value);
  if (!data.bonuses.length) note(right, "Equip weapons or apparel with bonuses to see their effects here.");
  heading(right, "Perks & boons");
  for (const perk of data.perks) effect(right, perk.name + " · Rank " + perk.rank, perk.summary);
  for (const entry of data.boons) effect(right, entry.label, entry.value);
  if (data.questSources?.length) {
    const sources = element("details", "quest-sources");
    sources.append(element("summary", "", "Bonuses by quest"));
    for (const {id, title, bonus} of data.questSources) {
      const row = element("div", "quest-source");
      row.dataset.reward = id;
      if (data.inspected === id) {
        row.classList.toggle("is-inspected", true);
        sources.open = true;
      }
      row.append(element("strong", "", title), element("span", "", bonus));
      sources.append(row);
    }
    right.append(sources);
  } else if (!data.perks.length && !data.boons.length) note(right, "Finish quests and clear dungeons to earn lasting bonuses.");
}

// Share the preview canvas and its rotation controls between equipment pages.
function showcase(left, data, item, category) {
  const stage = element("div", "gear-stage");
  const canvas = data.preview(item.id, category);
  canvas.setAttribute("aria-label", item.name + " preview");
  stage.append(canvas, element("span", "gear-turn", data.pad ? "Right stick to turn" : "Drag to turn"));
  left.append(stage);
}

// A preview shortcut always points to a real, focusable row on this page.
function equippedSlot(left, label, item, row) {
  slot(left, label, item, "", () => {
    row.focus({preventScroll:true});
    row.scrollIntoView({block:"nearest"});
  });
}

function attire(left, right, data) {
  const { outfits, outfit, blocked, dress } = data;
  const current = outfits.find(o => o.id === outfit);
  if (current) showcase(left, data, current, "Outfits");
  apparelList(right, data, left);
  heading(right, "Outfits");
  note(right, "Colors are shared by all heroes and leave stats unchanged.");
  for (const item of outfits) {
    const active = item === current;
    const row = itemButton(item, active, active ? "Worn" : "Wear", dress, blocked);
    right.append(row);
    if (active) equippedSlot(left, "Outfit", item, row);
  }
}

function mounts(left, right, data) {
  const { stable, activeMount, mountBlocked, chooseMount, finery, dress, blocked } = data;
  const owned = stable.filter(m => !m.disabled);
  const current = owned.find(m => m.id === activeMount);
  if (current) {
    showcase(left, data, current, "Coats");
    heading(left, current.name);
    note(left, current.summary);
  } else {
    const banner = element("div", "gear-emblem");
    banner.append(engraving("horse"));
    left.append(banner);
    heading(left, "Your first mount");
    note(left, "Visit Rowan in East Meadow and complete his quest to earn a horse.");
  }
  heading(right, "Mounts · " + owned.length + " / " + stable.length);
  note(right, mountBlocked || "Gallop " + runDistance + " m to ram one foe. Damage shown is for an unguarded hit.");
  for (const item of [...owned, ...stable.filter(m => m.disabled)]) {
    const active = item.id === activeMount;
    const action = active ? "Active" : item.disabled ? "Locked" : "Select";
    const row = { ...item, ramDamage:unguardedRamDamage(item.id) };
    right.append(itemButton(row, active, action, chooseMount, mountBlocked));
    // Tack stays on the horse when another mount is called. It has no swap action.
    if (item.tack) {
      const fitted = element("div", "mount-tack");
      fitted.dataset.reward = item.tack.id;
      const copy = element("span", "gear-copy");
      copy.append(element("strong", "", item.tack.name),
        element("span", "", item.tack.summary + " · " + item.tack.detail));
      fitted.append(engraving("tack"), copy, element("span", "mount-fitted", "Equipped on Horse"));
      right.append(fitted);
    }
  }
  if (!current) return;
  for (const category of ["Coats", "Armor"]) {
    const options = finery.filter(item => item.category === category);
    if (!options.length) continue;
    heading(right, category === "Armor" ? "Mount armor" : "Coats");
    for (const item of options) {
      const row = itemButton(item, item.equipped, item.equipped ? "Equipped" : "Equip", dress, blocked);
      right.append(row);
      if (item.equipped) equippedSlot(left, category === "Armor" ? "Mount armor" : "Coat", item, row);
    }
  }
}

function familiars(left, right, data) {
  const { companions, companion, call, blocked } = data;
  const rescued = companions.filter(c => c.owned);
  const current = rescued.find(c => c.id === companion);
  if (current) {
    const banner = element("div", "gear-emblem");
    banner.append(iconFor(current));
    left.append(banner);
  }
  heading(left, current?.name || "Traveling alone");
  note(left, current ? current.summary : rescued.length ? "Choose a rescued familiar to travel with you."
    : "Rescue a familiar on your travels to call it to your side.");
  if (current) {
    const dismiss = button("secondary", "Dismiss familiar", () => call("alone"));
    dismiss.disabled = !!blocked;
    left.append(dismiss);
  }
  heading(right, "Familiars · " + rescued.length + " / " + companions.length);
  note(right, blocked || "One familiar can follow you at a time.");
  for (const pet of companions) {
    if (!pet.owned) {
      const row = element("div", "gear-kit");
      row.append(iconFor(pet), itemCopy(pet));
      right.append(row);
      continue;
    }
    const active = companion === pet.id;
    const action = active ? "Following" : "Call";
    right.append(itemButton(pet, active, action, call, blocked));
  }
}

const pages = { gearPage:loadout, skillsPage:training, buffsPage:buffs, mountsPage:mounts, attirePage:attire, familiarsPage:familiars };

export function renderJournalGear(root, data) {
  const left = element("div", "gear-profile");
  const right = element("div", "gear-list");
  pages[root.id](left, right, data);
  root.replaceChildren(left, right);
  if (root.id === "gearPage") {
    if (data.potionInventory) {
      // Reuse the HUD's live slots and drink actions, outside the equipment list.
      const pouch = element("div", "gear-pouch");
      const header = element("header");
      header.append(element("h3", "", "Potion pouch"), element("span", "pouch-health"));
      pouch.append(header, data.potionInventory);
      root.append(pouch);
      updateJournalVitals(pouch, data.player);
    }
    const selected = left.querySelector('[data-kit][aria-pressed="true"]');
    if (selected) selected.parentElement.scrollLeft = selected.offsetLeft - (selected.parentElement.clientWidth - selected.offsetWidth) / 2;
  }
}
