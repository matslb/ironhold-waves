import { defaultCombatTuning } from "./rpg.js?v=20261216-duel";

export const helpClassGuide = [
  {
    character: "knight",
    tagline: "Parry just before impact, then strike for a riposte.",
    abilities: [
      { id: "slash", keys: "LMB / Space" },
      { id: "block", keys: "Hold RMB / K" },
      { id: "bash", keys: "MMB / J" },
      { id: "resolve", keys: "F" },
      { id: "sweep", keys: "C" }
    ]
  },
  {
    character: "wizard",
    tagline: "Mark once. Switch targets or Burst up close for +30.",
    abilities: [
      { id: "potion", keys: "MMB / L" },
      { id: "lightning", keys: "LMB / Space / J" },
      { id: "burst", keys: "RMB / K" },
      { id: "frostbind", keys: "F" },
      { id: "stormcrown", keys: "C" }
    ]
  },
  {
    character: "ranger",
    tagline: "Stand still to finish a full draw. Fire when the crosshair turns gold.",
    abilities: [
      { id: "arrow", keys: "LMB / Space" },
      { id: "roll", keys: "RMB / K", note: "spend Focus to dodge in your movement direction and evade hits briefly." },
      { id: "pierce", keys: "MMB / J", note: "fires an ember-tipped arrow that punches through a narrow line of enemies." },
      { id: "parting", keys: "F" },
      { id: "heartseeker", keys: "C" }
    ]
  },
  {
    character: "sentinel",
    tagline: "Shove, then thrust from 2.65 m or farther for +65%.",
    abilities: [
      { id: "thrust", keys: "LMB / Space", note: "free long-reach jab; narrow, so line your point up." },
      { id: "shove", keys: "RMB / K", note: "wide haft push that staggers and makes space - your survival tool." },
      { id: "moulinet", keys: "MMB / J", note: "full-circle cut around you; the answer to being surrounded." },
      { id: "hook", keys: "F", note: "hooks the nearest enemy along your spear-line and drags it onto your point, briefly stunned." },
      { id: "skewer", keys: "C" }
    ]
  }
];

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
  knight_arming_sword: "starting kit",
  wizard_oak_staff: "starting kit",
  ranger_ash_bow: "starting kit",
  sentinel_ironshod_halberd: "starting kit",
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
  { label: "Hooves for the Long Road", text: "Loyal horse mount and XP." },
  { label: "Shoes for the Long Road", text: "Roadwarden Tack, faster mounted travel, and XP." },
  { label: "The Skyhatched Brood", text: "Skyhatched Drake mount - hovers over the ground and rides faster than a horse - and XP." },
  { label: "The Well-Road Courser", text: "Dune Courser mount - a swift desert strider quicker than an untacked horse - and XP." },
  { label: "The Beacon Writs", text: "Crownford Drill perk, +6 max guard, +6 max magica/focus, and XP." },
  { label: "Sanctuary Lamps", text: "+8 max health, field potion, and XP." },
  { label: "First Bell of the Crownring", text: "Crownring kits for all classes, +5 max health, +5 max guard, +5 max magica/focus, field potion, and XP." },
  { label: "Bellwater Underworks", text: "+3 max health, +3 max guard, +3 max magica/focus on first clear, plus shared XP." },
  { label: "Siltwell Cistern", text: "+4 max health, +2 max guard, +2 max magica/focus on first clear, plus shared XP." }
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
