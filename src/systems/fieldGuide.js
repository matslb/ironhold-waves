import { setPromptText } from "./gamepadPrompts.js";
import { runDistance } from "./mountedCombat.js";
import { skillButtons } from "../core/controls.js";
import { actionIcons, helpClassGuide, helpSourceLabels } from "../content/help.js?v=20261216-duel";
import { weaponLevel, trainingFor, perkAtLevel, abilityDescriptions, abilityDisplayNames, abilityUnlockLevels, equipmentDefs, apparelDefs, perkDefs } from "../content/rpg.js?v=20261216-duel";
import { FOLLOW_GAIN, FOLLOW_TIME, TIP_DISTANCE, resolveStrike, rollDamage, techniqueFor } from "./combat.js";

const controlsIcon = '<svg viewBox="0 0 32 32"><rect x="2" y="7" width="28" height="19" rx="2"/><path d="M7 12h1m4 0h1m4 0h1m4 0h2M7 17h1m4 0h1m4 0h1m4 0h2M11 21h10"/></svg>';
const worldIcon = '<svg viewBox="0 0 32 32"><path d="m2 7 9-4 10 4 9-4v22l-9 4-10-4-9 4zM11 3v22M21 7v22"/></svg>';

const gearIcon = '<svg viewBox="0 0 32 32"><path d="M12 6V4h8v2M4 11h24v16H4zM3 16V8h26v8l-11 3h-4zM14 16h4v6h-4z"/></svg>';
const partyIcon = '<svg viewBox="0 0 32 32"><circle cx="12" cy="10" r="5"/><path d="M3 26v-2a9 7 0 0 1 18 0v2zM21 6a4 4 0 0 1 0 8M23 18q6 1 6 8h-4"/></svg>';

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) setPromptText(node, text);
  return node;
}

function icon(svg) {
  const node = el("span", "guide-icon");
  node.setAttribute("aria-hidden", "true");
  node.innerHTML = svg; // Static action art shared with the combat dock.
  return node;
}

function binding(keys) {
  const row = el("span", "guide-binding");
  const mouse = { LMB: "Left click", RMB: "Right click", MMB: "Middle click" };
  for (const key of keys.split(" / ")) {
    if (row.firstChild) row.append(el("span", "guide-or", "or"));
    row.append(el("kbd", "", mouse[key] || key));
  }
  return row;
}

function disclosure(title, hint, svg) {
  const details = el("details");
  details.name = "guide-entry";
  const summary = el("summary");
  const copy = el("span", "guide-caption");
  copy.append(el("strong", "", title), el("span", "", hint));
  summary.append(icon(svg), copy);
  details.append(summary);
  details.addEventListener("toggle", () => {
    if (details.open) details.scrollIntoView({ block: "nearest" });
  });
  return details;
}

// Preview one unguarded target before any conditional weapon effects.
// Each roll gets a fresh target and attack because contact consumes marks.
function skillDamage(action, tuning) {
  if (tuning[action + "DamageMin"] === undefined) return [];
  function hit(roll, { technique, distance = 1, marked, shotPower } = {}) {
    const enemy = marked ? { sparkTime: 1 } : {};
    const attack = { action, tuning, technique, shotPower };
    return resolveStrike(enemy, attack, distance, rollDamage(action, tuning, () => roll)).damage;
  }
  function range(options) {
    const low = hit(0, options), high = hit(1 - Number.EPSILON, options);
    return low === high ? String(low) : low + "–" + high;
  }
  // Charged arrows use the midpoint roll in launchShot, even at half draw.
  if (["arrow", "pierce", "heartseeker"].includes(action)) {
    const shot = power => hit(.5, { shotPower:power, technique:techniqueFor(action, "draw", power) });
    const values = [["Half draw", shot(.5)], ["Full draw", shot(1)]];
    if (action === "pierce") values.push(["Burn", "+" + tuning.pierceBurnTicks * tuning.pierceBurnTickDamage]);
    return values;
  }
  const values = [["", range()]];
  if (action === "slash") values.push(["Riposte", range({ technique:"riposte" })]);
  if (action === "thrust") values.push(["At " + TIP_DISTANCE + " m+", range({ distance:TIP_DISTANCE })]);
  if (["lightning", "burst", "stormcrown"].includes(action)) values.push(["Marked", range({ marked:true })]);
  return values;
}

export function guideSkills(page, { level, unlocked, tuning }, touch, pad) {
  const resourceKey = page.resource === "Magica" ? "Mana" : page.resource;
  return page.abilities.map(({ id, hint, keys, touch: label }, i) => ({
    id, hint, control: pad ? pad[skillButtons[i]] : touch ? label : keys,
    locked: !unlocked && level < abilityUnlockLevels[id],
    damage: skillDamage(id, tuning),
    cost: tuning[id + resourceKey + "Cost"], cooldown: tuning[id + "Cooldown"]
  }));
}

function renderHero(body, page, progress, touch, pad) {
  const { character, name, combo, lesson, abilities, resource } = page;
  const { level, weaponId, kits, perks } = progress;
  const layout = el("div", "guide-hero");
  const intro = el("div", "guide-intro");
  const print = el("div", "guide-print");
  print.dataset.hero = character;
  print.append(el("h3", "", name), el("span", "", "Level " + level));
  intro.append(print, el("h4", "", combo), el("p", "", lesson));

  const list = el("div", "guide-list");
  for (const { id, hint, control, locked, cost, cooldown } of guideSkills(page, progress, touch, pad)) {
    const entry = disclosure(abilityDisplayNames[id], hint, actionIcons[id]);
    const summary = entry.firstChild;
    if (locked) {
      const required = abilityUnlockLevels[id];
      entry.classList.add("guide-locked");
      const lock = el("small", "", "Lv " + required);
      lock.setAttribute("aria-label", "Unlocks at level " + required);
      summary.querySelector("strong").append(lock);
    }
    summary.append(binding(control));
    entry.append(el("p", "", abilityDescriptions[id]));
    const stats = [cost && cost + " " + resource, cooldown && cooldown + " s cooldown"].filter(Boolean);
    if (id === "lightning" && !touch && !pad) stats.push("J also casts Bolt");
    if (stats.length) entry.append(el("p", "guide-stat", stats.join("  ·  ")));
    list.append(entry);
  }
  const gear = disclosure("Gear & perks", equipmentDefs[weaponId].name, gearIcon);
  gear.append(el("p", "", "Buy weapons from merchants or earn them from quests and chests. In Journal → Loadout, preview a weapon and select a shortcut to assign it. Select it again to clear it. Weapon levels indicate progression. Only purchases require a hero level."));
  for (const id of [...kits, ...(progress.apparel || [])]) {
    const def = equipmentDefs[id] || apparelDefs[id];
    const line = el("p");
    const rating = equipmentDefs[id] ? " · Weapon Lv " + weaponLevel(def, level) : "";
    const source = helpSourceLabels[id] || (def.price ? "Market" : "Raid reward");
    line.append(el("strong", "", def.name + rating), " · " + def.summary + (def.detail ? " · " + def.detail : "") + " (" + source + ")");
    if (def.upgrade) line.append(" · " + (level < def.upgrade.level ? "Upgrade at hero Lv " + def.upgrade.level : "Upgrade active") + " · " + def.upgrade.summary);
    gear.append(line);
  }
  for (const id of perks) {
    const def = perkDefs[id];
    if (!def) continue;
    const { rank, next, savings } = perkAtLevel(id, level);
    const effects = abilities.flatMap(skill => {
      const cost = Object.keys(savings).find(k => k.startsWith(skill.id) && k.endsWith("Cost"));
      return cost ? [skill.touch + " −" + savings[cost] + " " + resource] : [];
    });
    if (effects.length) {
      const line = el("p");
      line.append(el("strong", "", def.name + " " + rank), " · " + effects.join(" · ") + (next ? " · Next rank at Lv " + next : ""));
      gear.append(line);
    }
  }
  list.append(gear);
  const practice = disclosure("Class training", "Permanent upgrades for every kit", gearIcon);
  for (const step of trainingFor(character)) {
    practice.append(el("p", level >= step.level ? "guide-stat" : "", "Lv " + step.level + " · " + step.name));
  }
  list.append(practice);
  layout.append(intro, list);
  body.append(layout);
}

function renderControls(body, touch, pad) {
  const groups = pad ? [
    ["In the valley", [["Left stick", "Move or steer"], ["Right stick", "Look and aim"], [pad.A, "Jump or climb"],
      [pad.X, "Talk, use or enter"], [pad.Y, "Ride or dismount"], [pad.RT, "Attack or fire in flight"],
      [pad.LT, "Guard or class ability"], [pad.RB+" · "+pad.LB, "Class skills"],
      [pad.B, "Utility skill · Dive in flight"], ["↑", "Drink a stored potion"], ["←", "Cycle assigned weapons"], ["→", "Change mount"]]],
    ["Menus & rooms", [[pad.Menu, "Pause or resume"], [pad.View, "Toggle Field Journal"],
      ...(pad.Map ? [[pad.Map, "Toggle map"]] : []), [pad.A+" · "+pad.B, "Choose · Back"],
      ["D-pad", "Navigate or adjust"], [pad.LB+" · "+pad.RB, "Previous or next control"],
      [pad.LT+" · "+pad.RT, "Change page or category"], ["Right stick", "Scroll or turn market preview"], ["R3", "First / third person"], ["↓", "Party chat"], ["L3", "PvP standings"]]]
  ] : touch ? [
    ["Movement", [["Left stick", "Move"], ["Swipe", "Look and aim"], ["Jump", "Leap over low rocks"], ["Ride", "Mount or dismount"], ["Talk", "Speak to a villager"], ["Brew", "Use a potion bench"]]],
    ["Play", [["Hold attack", "Repeat attacks or draw your bow"], ["Drink", "Use a stored potion"], ["Minimap", "Open the Map page in the Field Journal"], ["Menu", "Field journal, settings and scores"], ["Chat", "Message your party"]]]
  ] : [
    ["Movement", [["WASD", "Move"], ["Mouse", "Look and aim"], ["Mouse wheel", "Zoom in third person"], ["V", "First / third person"], ["Z · X", "Turn without the mouse"], ["E", "Talk, enter or interact"], ["R", "Mount or dismount"], ["T", "Change mount"], ["1–5", "Equip a weapon from Journal → Loadout"], ["G", "Cycle assigned weapons"], ["H", "Drink a stored potion"]]],
    ["Play", [["Space", "Jump or climb on a flyer"], ["LMB", "Hold to repeat or draw a bow"], ["RMB · Shift", "Guard or class ability"], ["Q · F · C", "Class skills"], ["Tab · M", "Journal · Map"], ["1–9", "Switch journal pages"], ["Enter", "Chat with your party"], ["B", "PvP standings"], ["U", "Mute sound"], ["Esc", "Pause or go back"]]]
  ];
  const grid = el("div", "guide-controls");
  for (const [heading, rows] of groups) {
    const col = el("div");
    col.append(el("h3", "", heading));
    for (const [keys, action] of rows) {
      const line = el("div");
      line.append(binding(keys), el("span", "", action));
      col.append(line);
    }
    grid.append(col);
  }
  body.append(grid, el("p", "guide-note", "Tap an attack skill during a basic attack to use it next. A gold diamond marks the queued skill."), el("p", "guide-note", pad
    ? "Select the map with " + pad.A + ", aim with the left stick and press " + pad.A + " to mark it. Hold a bow shot to draw, release to fire."
    : touch ? "Play in landscape. Rangers can drag a held shot to aim, then lift to fire."
    : "Click the game to aim with the mouse. Rangers hold to draw and release to shoot."));
}

function renderWorld(body, rewards, touch, pad) {
  const journal = pad ? "Press " + pad.View : touch ? "Open Menu → Field journal" : "Press Tab";
  const yieldKey = pad ? "Use " + pad.Menu : touch ? "Use Menu" : "Press Y";
  const entries = [
    ["First steps", "Talk to villagers and follow the gold trail.", worldIcon,
      (pad ? "Press " + pad.X : touch ? "Tap Talk" : "Press E") + " near a villager. Choose what to track when you accept. " + journal + " → Quests to switch. Other quests still progress.",
      "Read signposts to reveal roads. Patrols ignore you on roads and in churchyards unless you attack or they’re already chasing you. Visit beacons to unlock solo travel from safe stops."],
    ["Moonwake Observatory", "Restore the northern sky.", worldIcon,
      "Mark Moonwake on the Map. Dismount at the central dial. Turn mirrors to light each star at once. Prisms split light and paired gold gears turn together.",
      "Restore all three constellations to ride the starwhale. Steer through 14 stars for a first-crossing reward. Blue stars widen your reach. Catch all 20 in one flight to unlock the Starwhale mount."],
    ["Mounted combat", "Ram a foe with your mount.", actionIcons.ram,
      journal + " → Mounts to choose a steed. Gallop " + runDistance + " m, then " + (pad ? "press " + pad.RT : touch ? "tap Ram" : "left-click or press I") + " to ram one foe straight ahead.",
      "Harder-to-earn mounts hit harder. Compare ram damage and effects in Mounts. Slowing down or missing costs the charge. Dismount to use weapons and class skills.",
      (pad ? "Press " + pad.A : touch ? "Tap Jump" : "Press Space") + " to clear small rocks and spider lunges on foot or on a ground mount. Flyers climb instead."],
    ["Above the clouds", "The Hidden Mountains · three chimes and six wild roosts.", worldIcon,
      "Ride the Skyhatched Drake or Starwhale. "+(pad ? "Hold "+pad.A+" to climb or "+pad.B+" to dive." : touch ? "Hold Rise or Dive." : "Hold Space to climb or Shift to descend.")+" Follow the compass to a chime. Fly through turquoise rings for a tailwind. Descend beyond the rim to return to the valley.",
      (pad ? "Hold "+pad.RT : touch ? "Hold Fire" : "Hold left click or J")+" facing a guardian. Guardians anticipate steady turns. Reverse or change altitude as they fire. Every fourth hit is stronger. Double-tap climb or dive through an incoming bolt to charge it instantly. Within 17 m, Drake breath hits harder and a fourth hit interrupts a windup. A Starwhale note deflects one bolt within 6 m.",
      "Clear the sky, land and dismount. Repeat Bellflower’s melody, fill every pool at Hanging Tides and turn the Storm Crown prisms to guide lightning to the centre. Collect each chime once per player.",
      "Dismount to fight with your equipped weapon and class skills. On wild roosts, "+(pad ? "press "+pad.A : touch ? "tap Dodge" : "press Space")+" to dodge as the red warning fills. Strike while the beast’s health bar has a gold rim for extra damage. Clear the pack to restore a healing spring."],
    ["Deep caverns", "Find four descents in Map → Mark a route.", worldIcon,
      "Dismount at the glowing arch. Follow the compass to two gold fragments and defeat the guardian. Claim your rewards at the last ladder.",
      "Green dots mark ladders. The first two lead out at any time. Keep your fragments when you leave or resume at the entrance. Underground hunts pay crowns directly."],
    ["Combat cues", "Dodge red. Strike gold. Flank blue shields.", actionIcons.block,
      "Enemy health bars turn green below your level and yellow at your level. Orange means 1–2 levels higher, red 3–5 and purple 6 or more.",
      "Leave the red area before it fills. A miss or interrupt exposes a gold diamond. The next hit deals 50% extra damage.",
      "A first hit in the valley or a dungeon can draw a nearby patrol. Make space before drawing your bow.",
      "When STUN appears, leave the strike zone or block facing the attacker. An unguarded hit stops movement and new actions for about half a second.",
      "Raiders and bonewardens brace during heavy swings. Blue shields cut frontal damage by 70% and block marks and Burst stuns. Flank or strike as the shield drops.",
      "Archers, vipers and spiders sidestep shots and basic swings. Follow up quickly or pin them against a wall."],
    ["Healing & revival", "Brew at a well. Revive in a churchyard.", actionIcons.potion,
      "Leveling up heals 15% of your maximum health. Your cooldowns keep running.",
      "Look for cream flowers on road verges and mint greenfire by lakes. Walk over cream flowers to collect potion herbs. At a potion bench, spend 3 for 32 HP or 7 for a full heal. Rest indoors to heal and choose a boon.",
      "Visit a town to bind its churchyard. Falling outside the Crownring costs a quarter of the XP earned this level, up to 60 XP. You keep levels and gear."],
    ["Co-op", "Join by room code. Follow an ally’s hit.", partyIcon,
      "Share the host’s four digits. Online play continues in menus. Your progress saves in this browser.",
      "Green chevrons give you " + FOLLOW_TIME + " seconds to land a hit. Both players recover up to " + FOLLOW_GAIN + " resource points.",
      "Blue chevrons show an ally’s target. Hit it within 10 seconds of defeat and stay within 80 m for shared valley credit."],
    ["Crownring", "Choose a sigil. Bank bonuses at the bell.", actionIcons.stormcrown,
      "One sigil stays active for five waves. After waves 5, 10 and so on, keep it or replace it. The countdown waits for your choice.",
      "Each clear saves base XP. Take no damage for +10 bonus XP or risk Blood oath for a bigger bonus against faster foes.",
      "Retire at a bell to keep bonuses. " + yieldKey + " to leave mid-wave and forfeit them. In co-op the host chooses sigils."],
    ["Merchants", "Look for a gold shop sign.", actionIcons.slash,
      "Find Tilda in East Meadow, Farid in Amber Dunes, Pippa in Crownford or Quartermaster Pell in Crownring. Track them under Map → Merchants, then speak to them and choose Trade.",
      "Walk or ride near fallen enemies to collect your crowns. Allies who helped get their own drops.",
      "Quests and trials pay directly. Complete treasure sets at beacons and in dungeon side halls for extra crowns.",
      "Your hero needs the listed level to buy a kit or apparel. Each swing or shot can trigger one kit effect. Kits belong to one class. Apparel and outfits are shared."],
    ["Dungeons", "Clear the halls. Find both seals.", actionIcons.slash,
      "Ask Mason Vale in Crownford for directions. Walk in or out at any time. Claim the altar after the last kill for XP and a first-clear boon.",
      "Read the sealed door for a clue. Each player can loot the hidden cache and equip the find in Attire.",
      "Cleared halls refill with one extra foe and 4 extra altar crowns per dungeon beaten, up to three."]
  ];
  const list = el("div", "guide-list guide-world");
  for (const [title, hint, svg, ...lines] of entries) {
    const row = disclosure(title, hint, svg);
    for (const line of lines) row.append(el("p", "", line));
    list.append(row);
  }
  if (rewards.length) {
    const row = disclosure("Quest rewards", "From your journal", actionIcons.resolve);
    for (const { label, text } of rewards) {
      const line = el("p");
      line.append(el("strong", "", label), " · " + text);
      row.append(line);
    }
    list.append(row);
  }
  body.append(list);
}

export function createFieldGuide({ tabs, body, hero, rewards }) {
  const pages = [...helpClassGuide, { name: "Controls", icon: controlsIcon }, { name: "World", icon: worldIcon }];
  let touch, pad;
  function show(index) {
    const page = pages[index];
    const tab = tabs.children[index];
    for (const button of tabs.children) {
      button.tabIndex = button === tab ? 0 : -1;
      button.setAttribute("aria-selected", String(button === tab));
    }
    body.setAttribute("aria-labelledby", tab.id);
    body.replaceChildren();
    if (page.character) renderHero(body, page, hero(page.character), touch, pad);
    else if (page.name === "Controls") renderControls(body, touch, pad);
    else renderWorld(body, rewards(), touch, pad);
    body.scrollTop = 0;
    tab.focus({ preventScroll: true });
  }
  for (const [i, page] of pages.entries()) {
    const button = el("button");
    button.type = "button";
    button.id = "guide-" + (page.character || page.name.toLowerCase());
    button.setAttribute("role", "tab");
    button.setAttribute("aria-controls", body.id);
    button.append(icon(page.icon || actionIcons[page.abilities[0].id]), page.name);
    button.addEventListener("click", () => show(i));
    button.addEventListener("keydown", event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: pages.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      show((next + pages.length) % pages.length);
    });
    tabs.append(button);
  }
  return {
    setInput(handheld, buttons) {
      touch = handheld;
      pad = buttons;
      show([...tabs.children].findIndex(b => b.tabIndex === 0));
    },
    open(character, handheld, buttons) {
      pad = buttons;
      touch = handheld;
      show(Math.max(0, pages.findIndex(page => page.character === character)));
    }
  };
}
