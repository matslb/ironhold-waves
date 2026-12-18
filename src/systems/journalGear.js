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
  if (text) node.textContent = text;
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

export function renderJournalGear(root, options) {
  const { next, character, health, maxHealth, resource, kits, equipped, apparel = [], worn, perks, blocked, equip, companions, companion, call, outfits, outfit, dress } = options;
  const hero = element("header", "gear-hero");
  const portrait = element("span", "crest");
  portrait.dataset.hero = character;
  portrait.setAttribute("aria-hidden", "true");
  const hp = Math.max(0, Math.ceil(health));
  const life = element("span", "gear-life");
  life.style.setProperty("--remaining", Math.min(100, hp / maxHealth * 100) + "%");
  hero.append(portrait, element("strong", "gear-class", character[0].toUpperCase() + character.slice(1)),
    element("span", "gear-hp", hp + " / " + maxHealth + " HP"), life,
    element("span", "gear-held", resource));
  if (root.dataset.section === "Mounts") root.replaceChildren();
  else root.replaceChildren(hero);
  if (next && root.dataset.section !== "Mounts") root.append(element("p", "gear-reason", "Next · " + next));

  const controls = element("div","gear-sections");
  controls.setAttribute("role","group");
  controls.setAttribute("aria-label","Gear sections");
  root.append(controls);
  function section(label, count) {
    const button = element("button","secondary",label);
    if (count) button.append(element("span","gear-count"," · " + count));
    button.type = "button";
    button.dataset.section = label;
    button.setAttribute("aria-pressed",String((root.dataset.section || "Loadout") === label));
    button.addEventListener("click",()=>{
      root.dataset.section = label;
      renderJournalGear(root, options);
      root.querySelector('[data-section="' + label + '"]').focus({preventScroll:true});
      root.closest("#journalDetails")?.scrollTo(0,0);
    });
    controls.append(button);
  }
  section("Loadout");
  section("Outfits");
  const { stable, activeMount, mountBlocked, chooseMount } = options;
  section("Mounts",stable.filter(m=>!m.disabled).length+"/"+stable.length);
  section("Familiars",companions.filter(c=>c.owned).length+"/"+companions.length);
  const mountsOpen = root.dataset.section === "Mounts";
  if (blocked && !mountsOpen) {
    const reason = typeof blocked === "string" ? blocked : "Finish your move before changing gear.";
    root.append(element("p", "gear-reason", reason));
  }
  function itemButton(kit, active, action, select = equip) {
    const row = element("button", "gear-kit");
    row.type = "button";
    row.dataset.kit = kit.id;
    row.setAttribute("aria-pressed", String(active));
    // Keep the new selection focusable after the journal redraws.
    if (active) row.setAttribute("aria-disabled", "true");
    else if ((mountsOpen ? mountBlocked : blocked) || kit.disabled) row.disabled = true;
    else row.addEventListener("click", () => select(kit.id));

    const icon = kit.affix ? marketIcon(kit.affix) : kit.marketIcon ? marketIcon(kit.marketIcon) : engraving(kit.id);
    if (kit.color) icon.style.stroke = "#" + kit.color.toString(16).padStart(6,"0");
    if (kit.affix) icon.style.stroke = "#" + kitColors[kit.affix].toString(16).padStart(6, "0");
    row.append(icon, element("strong", "gear-name", kit.name),
      element("span", "gear-action", action),
      element("span", "gear-effect", kit.summary));
    if (kit.detail) row.append(element("span", "gear-detail", kit.detail));
    return row;
  }
  if (mountsOpen) {
    const note = mountBlocked || ("Gallop " + runDistance + " m to charge your next primary attack.");
    root.append(element("p","gear-reason",note));
    const list = element("div","gear-kits");
    for (const mount of stable) {
      const active = activeMount === mount.id;
      const action = active ? "Active" : mount.disabled ? "Locked" : "Select";
      list.append(itemButton(mount,active,action,chooseMount));
    }
    root.append(list);
    return;
  }
  if (root.dataset.section === "Familiars") {
    const note = companions.every(c=>c.owned)
      ? "All four rescued. One familiar can travel with you at a time."
      : "Gather both fragments and defeat the guardian. Rescue your familiar at the last ladder.";
    root.append(element("p","gear-reason",note));
    const list = element("div","gear-kits");
    for (const pet of companions) {
      const active = companion === pet.id;
      const action = active ? "Following" : pet.owned ? "Call" : pet.tracked ? "Clear route" : "Route";
      list.append(itemButton(pet,active,action,call));
    }
    if (companion) list.append(itemButton({id:"alone",name:"Travel alone",summary:"Your familiar will wait for your call."},false,"Dismiss",call));
    root.append(list);
    return;
  }
  if (root.dataset.section === "Outfits") {
    root.append(element("p","gear-reason","Preview and buy colors in the Market. Your outfit is shared across classes."));
    const list = element("div","gear-kits gear-wear");
    for (const item of outfits) {
      const active = outfit === item.id;
      list.append(itemButton(item,active,active ? "Worn" : "Wear",dress));
    }
    root.append(list);
    return;
  }
  function choices(items, selected, label, on, off) {
    const list = element("div", items === apparel ? "gear-kits gear-wear" : "gear-kits");
    list.setAttribute("role", "group");
    list.setAttribute("aria-label", label);
    if (apparel.length) root.append(element("h3", "gear-heading", label));
    for (const item of items) {
      const active = item.id === selected;
      list.append(itemButton(item, active, active ? on : off));
    }
    root.append(list);
  }
  if (apparel.length) choices(apparel, worn, "Apparel", "Worn", "Wear");
  choices(kits, equipped, "Weapons", "Equipped", "Equip");
  if (perks.length) {
    const effects = element("dl", "gear-perks");
    for (const perk of perks) {
      effects.append(element("dt", "gear-name", perk.name + " " + perk.rank), element("dd", "gear-effect", perk.summary));
    }
    root.append(element("h3", "gear-heading", "Perks"), effects);
  }
}
