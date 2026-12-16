// Small engraved silhouettes use the same 32-unit grid as the action icons.
const engravings = {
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

export function renderJournalGear(root, { character, health, maxHealth, resource, kits, equipped, perks, blocked, equip }) {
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
  root.replaceChildren(hero);

  const list = element("div", "gear-kits");
  list.setAttribute("role", "group");
  list.setAttribute("aria-label", "Owned kits");
  if (blocked && kits.length > 1) {
    const reason = typeof blocked === "string" ? blocked : "Finish your move before changing kits.";
    list.append(element("p", "gear-reason", reason));
  }
  for (const kit of kits) {
    const active = kit.id === equipped;
    const row = element("button", "gear-kit");
    row.type = "button";
    row.dataset.kit = kit.id;
    row.setAttribute("aria-pressed", String(active));
    // Keep the new selection focusable after the journal redraws.
    if (active) row.setAttribute("aria-disabled", "true");
    else if (blocked) row.disabled = true;
    else row.addEventListener("click", () => equip(kit.id));

    row.append(engraving(kit.id), element("strong", "gear-name", kit.name),
      element("span", "gear-action", active ? "Equipped" : "Equip"),
      element("span", "gear-effect", kit.summary));
    if (kit.detail) row.append(element("span", "gear-detail", kit.detail));
    list.append(row);
  }
  root.append(list);
  if (perks.length) {
    const effects = element("dl", "gear-perks");
    for (const perk of perks) {
      effects.append(element("dt", "gear-name", perk.name), element("dd", "gear-effect", perk.summary));
    }
    root.append(element("h3", "gear-heading", "Perks"), effects);
  }
}
