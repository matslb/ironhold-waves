import { marketKits } from "./marketKits.js";
import { defaultCombatTuning, frostKits } from "./rpg.js?v=20261216-duel";

// This order matches the action dock and touch controls.
export const helpClassGuide = [
  {
    character: "knight", name: "Knight", resource: "Guard", combo: "Parry → Riposte",
    tagline: "Parry just before impact, then strike for a riposte.",
    lesson: "Block just before impact. Strike back within 1.6 seconds for 225% damage.",
    abilities: [
      { id: "slash", keys: "LMB", touch: "Strike", hint: "Cut through foes in front." },
      { id: "block", keys: "RMB / Shift", touch: "Guard", hint: "Hold to block. Time it to parry." },
      { id: "bash", keys: "Q / MMB", touch: "Bash", hint: "Break a guard or interrupt a swing." },
      { id: "resolve", keys: "F", touch: "Resolve", hint: "Take less damage and regain Guard." },
      { id: "sweep", keys: "C", touch: "Sweep", hint: "Stagger a crowd in a wide arc." }
    ]
  },
  {
    character: "wizard", name: "Wizard", resource: "Magica", combo: "Bolt → Burst",
    tagline: "Mark once. Switch targets or Burst up close for +30.",
    lesson: "Mark once. Burst up close for +30 damage. Flank raised shields.",
    abilities: [
      { id: "lightning", keys: "LMB", touch: "Bolt", hint: "Mark a foe and recover 8 Magica." },
      { id: "burst", keys: "RMB / Shift", touch: "Burst", hint: "Detonate marks and scatter foes." },
      { id: "potion", keys: "Q / MMB", touch: "Draught", hint: "Drop a potion that fully heals others or restores some of your HP." },
      { id: "frostbind", keys: "F", touch: "Frost", hint: "Freeze a line of foes and break shields." },
      { id: "stormcrown", keys: "C", touch: "Storm", hint: "Detonate marks through shields." }
    ]
  },
  {
    character: "ranger", name: "Ranger", resource: "Focus", combo: "Aim → Full draw",
    tagline: "Hold to draw. Stand still for gold. Release to fire.",
    lesson: "Stop to finish the draw. A gold Quick Shot hits hardest and costs no Focus.",
    abilities: [
      { id: "arrow", keys: "LMB", touch: "Shoot", hint: "Tap for speed. Hold any arrow for power." },
      { id: "roll", keys: "RMB / Shift", touch: "Roll", hint: "Dodge in the direction you move." },
      { id: "pierce", keys: "Q / MMB", touch: "Flame", hint: "Burn every foe in a line." },
      { id: "parting", keys: "F", touch: "Retreat", hint: "Push enemies away and leap back." },
      { id: "heartseeker", keys: "C", touch: "Seeker", hint: "Stagger one target with a heavy shot." }
    ]
  },
  {
    character: "sentinel", name: "Sentinel", resource: "Vigor", combo: "Shove → Thrust",
    tagline: "Shove, then thrust from 2.65 m or farther for +65%.",
    lesson: "Push foes back. Thrust from at least 2.65 m for +65% damage and 6 Vigor.",
    abilities: [
      { id: "thrust", keys: "LMB", touch: "Thrust", hint: "Strike in a line at no cost." },
      { id: "shove", keys: "RMB / Shift", touch: "Shove", hint: "Stagger nearby foes and make space." },
      { id: "moulinet", keys: "Q / MMB", touch: "Moulinet", hint: "Sweep all around you." },
      { id: "hook", keys: "F", touch: "Hook", hint: "Pull the nearest foe toward you." },
      { id: "skewer", keys: "C", touch: "Skewer", hint: "Lunge through a group." }
    ]
  }
];

export const actionIcons = {
  ram: '<svg viewBox="0 0 32 32"><path d="M3 8h8l8 8-8 8H3l8-8zM16 6l10 10-10 10M24 6l3-3M26 10l4-1M24 26l3 3M26 22l4 1"/></svg>',
  burst: '<svg viewBox="0 0 32 32"><path d="M16 4v5M16 23v5M4 16h5M23 16h5M8.5 8.5l3.5 3.5M20 20l3.5 3.5M23.5 8.5L20 12M12 20l-3.5 3.5"/><circle cx="16" cy="16" r="5"/></svg>',
  roll: '<svg viewBox="0 0 32 32"><path d="M6 16c4-7 16-7 20 0-4 7-16 7-20 0z"/><path d="M10 16h12M16 10v12"/></svg>',
  shove: '<svg viewBox="0 0 32 32"><path d="M10 6v20"/><path d="M16 11h10M26 11l-4-3M26 11l-4 3"/><path d="M16 21h10M26 21l-4-3M26 21l-4 3"/></svg>',
  block: '<svg viewBox="0 0 32 32"><path d="M16 3l10 4v7c0 7-4 12-10 15C10 26 6 21 6 14V7z"/><path d="M16 7v17"/></svg>',
  lightning: '<svg viewBox="0 0 32 32"><path d="M17 2L7 17h7l-2 13 12-17h-8z"/></svg>',
  arrow: '<svg viewBox="0 0 32 32"><path d="M8 24C8 13 13 8 24 8"/><path d="M8 24L24 8"/><path d="M24 8l-6 1.5M24 8l-1.5 6"/></svg>',
  thrust: '<svg viewBox="0 0 32 32"><path d="M4 28L22 10"/><path d="M21 11l-2-8 8 2z"/><path d="M9 21l2 2"/></svg>',
  slash: '<svg viewBox="0 0 32 32"><path d="M22 4l6 6M18 8l6 6M4 28l6-2 15-15-4-4L6 22zM6 22l4 4"/></svg>',
  potion: '<svg viewBox="0 0 32 32"><path d="M12 3h8M14 3v7l-5 8a7 7 0 0 0 6 11h2a7 7 0 0 0 6-11l-5-8V3"/><path d="M10 21h12"/></svg>',
  pierce: '<svg viewBox="0 0 32 32"><path d="M5 18h19M24 18l-5-4M24 18l-5 4"/><path d="M9 11c2.7 2.1 0.5 4.5 3 6 1.2-2.4 4.6-3.1 5.7-0.2 1.4 3.6-2 6.2-5.2 6.2-3.1 0-5.4-2-5.4-4.8 0-2.1 1-3.6 1.9-7.2z"/><path d="M10 18h7"/></svg>',
  moulinet: '<svg viewBox="0 0 32 32"><path d="M26 16a10 10 0 1 1-4.5-8.3"/><path d="M22 3l-0.5 5.2 5.2 0.5"/><path d="M16 12v8"/></svg>',
  bash: '<svg viewBox="0 0 32 32"><path d="M15 3l9 4v7c0 6-3.5 10.5-9 13-5.5-2.5-9-7-9-13V7z"/><path d="M15 8v14M9.5 15h11M24 12l5 4-5 4"/></svg>',
  frostbind: '<svg viewBox="0 0 32 32"><path d="M16 4v24M6 10l20 12M26 10L6 22"/><circle cx="16" cy="16" r="3"/></svg>',
  parting: '<svg viewBox="0 0 32 32"><path d="M27 12H7M7 12l5-4M7 12l5 4"/><path d="M12 21h14M17 26h9"/></svg>',
  hook: '<svg viewBox="0 0 32 32"><path d="M26 5c-8 0-13 5-13 11a6 6 0 0 0 11.5 2.4"/><path d="M13 18l-8 8M5 26l5.5-1M5 26l1-5.5"/></svg>',
  resolve: '<svg viewBox="0 0 32 32"><path d="M16 8l8 3v6c0 5.5-3 9.5-8 12-5-2.5-8-6.5-8-12v-6z"/><path d="M16 2v3.5M7.5 4.5L10 7.2M24.5 4.5L22 7.2"/></svg>',
  stormcrown: '<svg viewBox="0 0 32 32"><path d="M7 21l1.6-9 5 4.6L16 9l2.4 7.6 5-4.6 1.6 9z"/><path d="M7 25h18"/><path d="M16 2l-2 4h4l-2 4"/></svg>',
  heartseeker: '<svg viewBox="0 0 32 32"><path d="M16 27c-6.5-5-10-9-10-13.4C6 10.5 8.4 8 11.4 8c1.9 0 3.6 1 4.6 2.6C17 9 18.7 8 20.6 8c3 0 5.4 2.5 5.4 5.6C26 18 22.5 22 16 27z"/><path d="M4 28L26 6M26 6l-5.5 1.2M26 6l-1.2 5.5"/></svg>',
  skewer: '<svg viewBox="0 0 32 32"><path d="M3 27L24 9"/><path d="M23 10l-1.5-7 7 1.5z"/><circle cx="12" cy="19" r="3"/><circle cx="18" cy="14" r="2.4"/></svg>',
  sweep: '<svg viewBox="0 0 32 32"><path d="M5 26a17 17 0 0 1 23-10"/><path d="M28 16l.6-5.5M28 16l-5.5-.6"/><path d="M8 6l7 7M8 13l4-4"/></svg>'
};

const helpTuningLabels = {
  slashRange: "Slash reach",
  slashDamageMin: "Slash base damage",
  slashDamageSpread: "Slash damage spread",
  slashDamageBonus: "Slash damage bonus",
  slashKnockback: "Slash knockback",
  guardOnSlashHit: "Guard on slash hit",
  bashGuardCost: "Shield bash guard cost",
  bashDamageMin: "Shield bash base damage",
  bashDamageSpread: "Shield bash damage spread",
  bashKnockback: "Shield bash knockback",
  bashVelocity: "Shield bash lunge",
  lightningManaCost: "Lightning magica cost",
  lightningDamageMin: "Lightning base damage",
  lightningDamageSpread: "Lightning damage spread",
  lightningDamageBonus: "Lightning damage bonus",
  lightningTurnRate: "Lightning homing",
  lightningLife: "Lightning duration",
  burstManaCost: "Arcane burst magica cost",
  burstDamageMin: "Arcane burst base damage",
  burstDamageSpread: "Arcane burst damage spread",
  arrowFocusCost: "Quick Shot focus cost",
  arrowDamageMin: "Quick Shot base damage",
  arrowDamageSpread: "Quick Shot damage spread",
  arrowDamageBonus: "Quick Shot damage bonus",
  arrowSpeed: "Quick Shot speed",
  arrowLife: "Quick Shot duration",
  pierceFocusCost: "Flaming Arrow focus cost",
  pierceDamageMin: "Flaming Arrow base damage",
  pierceDamageSpread: "Flaming Arrow damage spread",
  rollFocusCost: "Roll focus cost",
  resolveCooldown: "Resolve cooldown",
  resolveDuration: "Resolve duration",
  resolveDamageTaken: "Resolve damage taken",
  sweepGuardCost: "Sweeping Cut guard cost",
  sweepCooldown: "Sweeping Cut cooldown",
  sweepRange: "Sweeping Cut range",
  sweepDamageMin: "Sweeping Cut base damage",
  sweepDamageSpread: "Sweeping Cut damage spread",
  sweepStun: "Sweeping Cut stun",
  frostbindManaCost: "Frostbind magica cost",
  frostbindCooldown: "Frostbind cooldown",
  frostbindDamageMin: "Frostbind base damage",
  frostbindDamageSpread: "Frostbind damage spread",
  frostbindStun: "Frostbind bind time",
  stormcrownManaCost: "Crown of Storms magica cost",
  stormcrownCooldown: "Crown of Storms cooldown",
  stormcrownRadius: "Crown of Storms radius",
  stormcrownDamageMin: "Crown of Storms base damage",
  stormcrownDamageSpread: "Crown of Storms damage spread",
  partingFocusCost: "Parting Shot focus cost",
  partingCooldown: "Parting Shot cooldown",
  partingDamageMin: "Parting Shot base damage",
  partingDamageSpread: "Parting Shot damage spread",
  heartseekerFocusCost: "Heartseeker focus cost",
  heartseekerCooldown: "Heartseeker cooldown",
  heartseekerDamageMin: "Heartseeker base damage",
  heartseekerDamageSpread: "Heartseeker damage spread",
  thrustRange: "Thrust reach",
  thrustDamageMin: "Thrust base damage",
  thrustDamageSpread: "Thrust damage spread",
  thrustDamageBonus: "Thrust damage bonus",
  thrustKnockback: "Thrust knockback",
  shoveVigorCost: "Haft Shove vigor cost",
  shoveDamageMin: "Haft Shove base damage",
  shoveDamageSpread: "Haft Shove damage spread",
  shoveStun: "Haft Shove stagger",
  shoveVelocity: "Haft Shove push",
  moulinetVigorCost: "Moulinet vigor cost",
  moulinetRadius: "Moulinet radius",
  moulinetDamageMin: "Moulinet base damage",
  moulinetDamageSpread: "Moulinet damage spread",
  moulinetCooldown: "Moulinet cooldown",
  hookVigorCost: "Billhook Pull vigor cost",
  hookCooldown: "Billhook Pull cooldown",
  hookRange: "Billhook Pull reach",
  hookDamageMin: "Billhook Pull base damage",
  hookDamageSpread: "Billhook Pull damage spread",
  hookStun: "Billhook Pull stun",
  hookPull: "Billhook Pull drag",
  skewerVigorCost: "Skewer Charge vigor cost",
  skewerCooldown: "Skewer Charge cooldown",
  skewerRange: "Skewer Charge reach",
  skewerDamageMin: "Skewer Charge base damage",
  skewerDamageSpread: "Skewer Charge damage spread",
  kitHealthBonus: "Max health",
  kitGuardBonus: "Max guard",
  kitManaBonus: "Max magica/focus",
  kitManaRegenMul: "Magica/focus regen",
  kitMoveSpeedMul: "Move speed"
};

export const helpSourceLabels = {
  sash: "Market",
  bracers: "Market",
  ...Object.fromEntries(Object.keys(marketKits).map(id => [id, "Market"])),
  tide: "Bellwater Underworks",
  sun: "Siltwell Cistern",
  ...Object.fromEntries(Object.values(frostKits).map(id => [id, "Rimehorn Sanctum"])),
  knight_arming_sword: "Starting kit",
  wizard_oak_staff: "Starting kit",
  ranger_ash_bow: "Starting kit",
  sentinel_ironshod_halberd: "Starting kit",
  sentinel_crownring_partisan: "First Bell of the Crownring",
  knight_roadwarden_blade: "Quiet the Road",
  wizard_wayfinder_focus: "Quiet the Road",
  ranger_roadwarden_bow: "Quiet the Road",
  sentinel_roadwarden_glaive: "Quiet the Road",
  knight_crownring_maul: "First Bell of the Crownring",
  wizard_stormcall_rod: "First Bell of the Crownring",
  ranger_crownring_recurve: "First Bell of the Crownring",
  knight_briarfall_hookblade: "Rootmaws on the Timber Road",
  wizard_briar_focus: "Rootmaws on the Timber Road",
  ranger_briarstring_bow: "Rootmaws on the Timber Road",
  sentinel_briarfall_bill: "Rootmaws on the Timber Road",
  crownford_drill: "The Beacon Writs",
  briarfall_pathcraft: "Rootmaws on the Timber Road"
};

export const helpPermanentRewardItems = [
  { label: "Greenfire Remedies", text: "+12 max health, full heal, and XP." },
  { label: "Quiet the Road", text: "Road kits for all classes, +8 max guard/magica/focus/vigor, and XP." },
  { label: "Map the Hearths", text: "Full recovery potion, -4s wizard potion-drop cooldown, and XP." },
  { label: "Silk in the Sand", text: "+6 max health, field potion, and XP." },
  { label: "Smoke on the Peaks", text: "+10 max magica/focus, +6 max guard, and XP." },
  { label: "Lights in the Mist", text: "+8 max magica/focus, +5 max health, and XP." },
  { label: "Rootmaws on the Timber Road", text: "Briarfall kits and Pathcraft for all classes, +4 max health, +5 max guard/magica/focus/vigor, field potion, and XP." },
  { label: "Relics Under Reed", text: "Full recovery potion, full restore, and XP." },
  { label: "Hooves for the Long Road", text: "Horse · 20% faster on roads, with an optional speed boost from Roadwarden Tack." },
  { label: "Shoes for the Long Road", text: "Roadwarden Tack, faster mounted travel, and XP." },
  { label: "The Skyhatched Brood", text: "Skyhatched Drake · 12% faster and hovers over rivers at full speed." },
  { label: "The Well-Road Courser", text: "Dune Courser · 6% faster, with another 20% in the dunes." },
  { label: "The Silver Stag", text: "Ask at the stables or follow the silver, gold and violet prints. Stand still on foot at each mark. The stag rides 18% faster off road and fits through narrow gaps." },
  { label: "The Beacon Writs", text: "Crownford Drill perk, +6 max guard, +6 max magica/focus, and XP." },
  { label: "Sanctuary Lamps", text: "+8 max health, field potion, and XP." },
  { label: "First Bell of the Crownring", text: "Crownring kits for all classes, +5 max health, +5 max guard, +5 max magica/focus, field potion, and XP." },
  { label: "Bellwater Underworks", text: "+3 max health, +3 max guard, +3 max magica/focus on first clear." },
  { label: "Siltwell Cistern", text: "+4 max health, +2 max guard, +2 max magica/focus on first clear." },
  { label: "Rimehorn Sanctum", text: "+4 max health, guard and magica/focus on first clear." }
];

function formatHelpNumber(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return String(value);
  }
  if (Math.abs(value - Math.round(value)) < 0.001) {
    return String(Math.round(value));
  }
  return value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}

function formatTuningValue(key, value) {
  const amount = formatHelpNumber(value);
  if (key.endsWith("Mul")) {
    return "x" + amount;
  }
  if (key.endsWith("Cooldown") || key.endsWith("Duration") || key.endsWith("Stun") || key.endsWith("Life")) {
    return amount + "s";
  }
  if (key.endsWith("Range") || key.endsWith("Radius")) {
    return amount + "m";
  }
  return amount;
}

function formatTuningLine(key, value) {
  const label = helpTuningLabels[key] || key.replace(/([A-Z])/g, " $1").replace(/^./, char => char.toUpperCase());
  const base = defaultCombatTuning[key];
  const valueText = formatTuningValue(key, value);
  if (base !== undefined && base !== value) {
    return label + " " + valueText + " (base " + formatTuningValue(key, base) + ")";
  }
  return label + " " + valueText;
}

export function formatTuningSummary(tuning) {
  const entries = Object.entries(tuning || {});
  if (!entries.length) {
    return "standard tuning";
  }
  return entries.map(([key, value]) => formatTuningLine(key, value)).join("; ");
}
