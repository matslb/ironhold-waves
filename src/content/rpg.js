import { marketKits } from "./marketKits.js";

export const knightBashGuardCost = 30;
export const wizardLightningManaCost = 17;
export const wizardBurstManaCost = 24;
export const rangerArrowFocusCost = 11;
export const rangerPierceFocusCost = 32;
export const rangerRollFocusCost = 22;
export const sentinelShoveVigorCost = 16;
export const sentinelMoulinetVigorCost = 24;
export const fableStorageKey = "ironholdProgressV2";
export const progressStorageKey = "ironholdProgressV3";

export const defaultWeaponByCharacter = {
  knight: "knight_arming_sword",
  wizard: "wizard_oak_staff",
  ranger: "ranger_ash_bow",
  sentinel: "sentinel_ironshod_halberd"
};

// A cache unlocks its contents for all heroes. Each hero can wear one
// piece of apparel alongside their chosen weapon.
export const apparelDefs = {
  sash: { level:5, price:105, name: "Wayfarer Sash", summary: "+25% healing from small potions", healing: 1.25 },
  flaskbelt: { level:9, price:130, name:"Hedgefolk Belt", summary:"+15% small potion healing, +3% speed on foot", healing:1.15, speed:1.03 },
  gorget: { level:14, price:155, name:"Bellfounder’s Gorget", summary:"+14 maximum Guard, Magica, Focus or Vigor", reserve:14 },
  pinions: { level:20, price:180, name:"Gryphon Pinions", summary:"+5 max HP, +6% resource recovery", health:5, regen:1.06 },
  bracers: { level:25, price:210, name: "Copper Bracers", summary: "+12% resource recovery", regen: 1.12 },
  medic: { level:32, price:305, name:"Field Surgeon’s Cape", summary:"+35% small potion healing, +6 HP", healing:1.35, health:6, cloth:0x177c65 },
  herald: { level:37, price:390, name:"Courier’s Cape", summary:"+7% speed, +6 reserve", speed:1.07, reserve:6, cloth:0xc94338 },
  carillon: { level:42, price:480, name:"Chimekeeper’s Cape", summary:"+16% recovery, +6 reserve", regen:1.16, reserve:6, cloth:0x543192 },
  bastion: { level:47, price:575, name:"High Guard Cape", summary:"+26 HP, −3% speed", health:26, speed:.97, cloth:0x324469 },
  mint: { name:"Regent’s Pennant", summary:"+16 HP, +8 reserve", health:16, reserve:8, cloth:0xa56226 },
  orchard: { name:"Thornsilk", summary:"+20% small potion healing, +10% recovery", healing:1.2, regen:1.1, cloth:0x93264a },
  furnace: { name:"Blown Glass Mantle", summary:"+24 reserve, +5% speed", reserve:24, speed:1.05, cloth:0xdd4920 },
  keel: { name:"Tideweave", summary:"+14 HP, +12% recovery", health:14, regen:1.12, cloth:0x096976 },
  zenith: { name:"Starfall Mantle", summary:"+18 reserve, +12% recovery, +5% speed", reserve:18, regen:1.12, speed:1.05, cloth:0x40309c },
  tide: { name: "Tideguard Mantle", summary: "+8 max HP", health: 8 },
  sun: { name: "Dune Boots", summary: "+6% speed on foot", speed: 1.06 }
};

export const frostKits = {
  knight: "knight_rimeguard_falchion",
  wizard: "wizard_rimeglass_staff",
  ranger: "ranger_snowfin_bow",
  sentinel: "sentinel_glacier_trident"
};

// Each kit has combat tuning plus at most 1-2 light stat modifiers (kit*
// keys) so swapping kits is a build choice. `summary` is the compact UI tag
// line shown in the kit readout; keep it short.
export const equipmentDefs = {
  knight_arming_sword: {
    character: "knight",
    name: "Arming Sword",
    summary: "Cheaper Bash and Sweep",
    tuning: {
      bashGuardCost: 24,
      sweepGuardCost: 18
    }
  },
  knight_roadwarden_blade: {
    character: "knight",
    name: "Roadwarden Blade",
    summary: "Long reach · More Guard per hit",
    tuning: {
      slashDamageBonus: 1,
      slashRange: 3.08,
      guardOnSlashHit: 7
    }
  },
  knight_crownring_maul: {
    character: "knight",
    name: "Crownring Maul",
    summary: "Heavy hits · No Guard on slash",
    tuning: {
      slashRange: 2.52,
      slashDamageBonus: 2,
      slashKnockback: 0.62,
      guardOnSlashHit: 0,
      bashDamageMin: 21,
      bashKnockback: 0.88,
      kitHealthBonus: 8,
      kitMoveSpeedMul: 0.96
    }
  },
  knight_briarfall_hookblade: {
    character: "knight",
    name: "Briarfall Hookblade",
    summary: "Faster movement · Stronger Bash",
    tuning: {
      slashDamageBonus: 3,
      slashRange: 2.85,
      slashKnockback: 0.54,
      bashDamageMin: 20,
      bashKnockback: 1.08,
      bashVelocity: 8.8,
      kitMoveSpeedMul: 1.03
    }
  },
  wizard_oak_staff: {
    character: "wizard",
    name: "Oak Staff",
    summary: "Strong homing · Cheaper Frostbind",
    tuning: {
      lightningTurnRate: 1.05,
      frostbindManaCost: 22
    }
  },
  wizard_wayfinder_focus: {
    character: "wizard",
    name: "Wayfinder Focus",
    summary: "Longer bolt range · Faster Magica recovery",
    tuning: {
      lightningDamageBonus: 1,
      lightningLife: 2.86,
      kitManaRegenMul: 1.06
    }
  },
  wizard_briar_focus: {
    character: "wizard",
    name: "Briar Focus",
    summary: "Stronger Burst · Costlier bolts",
    tuning: {
      lightningDamageBonus: 3,
      lightningManaCost: 20,
      burstManaCost: 22,
      burstDamageMin: 22
    }
  },
  ranger_ash_bow: {
    character: "ranger",
    name: "Ash Bow",
    summary: "Faster movement · Cheaper Parting Shot",
    tuning: {
      partingFocusCost: 16,
      kitMoveSpeedMul: 1.05
    }
  },
  ranger_roadwarden_bow: {
    character: "ranger",
    name: "Roadwarden Bow",
    summary: "Stronger, faster arrows · More Focus",
    detail: "Shorter Parting Shot cooldown",
    tuning: {
      arrowDamageBonus: 1,
      arrowSpeed: 32,
      partingCooldown: 4.5,
      kitManaBonus: 6
    }
  },
  ranger_crownring_recurve: {
    character: "ranger",
    name: "Crownring Recurve",
    summary: "Heavier hits · Costlier shots",
    tuning: {
      arrowDamageBonus: 2,
      arrowFocusCost: 14,
      pierceDamageMin: 33,
      kitManaBonus: 6,
      kitMoveSpeedMul: 0.96
    }
  },
  ranger_briarstring_bow: {
    character: "ranger",
    name: "Briarstring Bow",
    summary: "Longer shots · Cheaper rolls and fire arrows",
    tuning: {
      arrowDamageBonus: 3,
      arrowLife: 2,
      pierceDamageMin: 34,
      pierceFocusCost: 29,
      rollFocusCost: 20
    }
  },
  sentinel_ironshod_halberd: {
    character: "sentinel",
    name: "Ironshod Halberd",
    summary: "Longer stagger · Wider Moulinet",
    tuning: {
      shoveVigorCost: 14,
      shoveStun: 0.63,
      moulinetRadius: 3.5
    }
  },
  sentinel_roadwarden_glaive: {
    character: "sentinel",
    name: "Roadwarden Glaive",
    summary: "Longer thrust · +6 Vigor · Quicker Moulinet",
    tuning: {
      kitManaBonus: 6,
      moulinetVigorCost: 22,
      moulinetCooldown: 1.05,
      thrustDamageBonus: 1,
      thrustRange: 3.8
    }
  },
  sentinel_briarfall_bill: {
    character: "sentinel",
    name: "Briarfall Bill",
    summary: "Longer Shove stun · Faster Pull · Costlier Shove",
    tuning: {
      thrustDamageBonus: 3,
      skewerDamageMin: 58,
      shoveStun: 0.8,
      hookVigorCost: 19,
      hookCooldown: 5.5,
      shoveVigorCost: 17
    }
  },
  sentinel_crownring_partisan: {
    character: "sentinel",
    name: "Crownring Partisan",
    summary: "Longer, stronger thrusts · Costlier Shove",
    tuning: {
      thrustDamageBonus: 2,
      thrustRange: 4,
      shoveVigorCost: 19,
      skewerDamageMin: 56,
      kitHealthBonus: 6,
      kitMoveSpeedMul: 0.96
    }
  },
  [frostKits.knight]: {
    character: "knight",
    name: "Rimeguard Falchion",
    summary: "+4 Guard per hit · Faster Resolve",
    tuning: { guardOnSlashHit: 10, resolveCooldown: 11, slashDamageBonus: 4 }
  },
  [frostKits.wizard]: {
    character: "wizard",
    name: "Rimeglass Staff",
    summary: "+8 Magica · Faster Frostbind · Costlier bolts",
    tuning: { lightningDamageBonus: 4, frostbindCooldown: 3.5, frostbindManaCost: 20, lightningManaCost: 19, kitManaBonus: 8 }
  },
  [frostKits.ranger]: {
    character: "ranger",
    name: "Snowfin Bow",
    summary: "Fast arrows · Cheaper rolls · Faster Heartseeker",
    tuning: { arrowDamageBonus: 4, arrowSpeed: 34, pierceDamageMin: 35, rollFocusCost: 16, heartseekerCooldown: 3 }
  },
  [frostKits.sentinel]: {
    character: "sentinel",
    name: "Glacier Trident",
    summary: "Stronger Shove · Costlier Moulinet",
    tuning: { thrustDamageBonus: 4, skewerDamageMin: 60, shoveDamageMin: 16, shoveStun: 0.75, shoveVelocity: 9, moulinetVigorCost: 28 }
  },
  wizard_stormcall_rod: {
    character: "wizard",
    name: "Stormcall Rod",
    summary: "Heavy bolts · Weak homing",
    tuning: {
      lightningDamageBonus: 2,
      lightningManaCost: 20,
      lightningTurnRate: 0.32,
      stormcrownDamageMin: 46,
      kitManaBonus: 10,
      kitMoveSpeedMul: 0.97
    }
  },
  ...marketKits
};

// Every class earns one alternative per kit quest. Use the same rewards
// when restoring older saves, without changing the player's equipped kit.
export const questGear = {
  raiders: {
    kits: {
      knight: "knight_roadwarden_blade", wizard: "wizard_wayfinder_focus",
      ranger: "ranger_roadwarden_bow", sentinel: "sentinel_roadwarden_glaive"
    }
  },
  cityWrits: { perk: "crownford_drill" },
  crownringTrial: {
    kits: {
      knight: "knight_crownring_maul", wizard: "wizard_stormcall_rod",
      ranger: "ranger_crownring_recurve", sentinel: "sentinel_crownring_partisan"
    }
  },
  briarStalkers: {
    kits: {
      knight: "knight_briarfall_hookblade", wizard: "wizard_briar_focus",
      ranger: "ranger_briarstring_bow", sentinel: "sentinel_briarfall_bill"
    },
    perk: "briarfall_pathcraft"
  }
};

// Quests teach rank I immediately. Subsequent ranks are personal and
// retroactive. Store total discounts so kit surcharges always survive.
export const perkDefs = {
  crownford_drill: {
    name: "Crownford Drill",
    levels: [1, 9, 19, 27],
    discounts: {
      bashGuardCost: [1, 2, 3, 4],
      burstManaCost: [1, 2, 2, 3],
      pierceFocusCost: [1, 2, 3, 4],
      shoveVigorCost: [1, 2, 2, 3],
      sweepGuardCost: [0, 0, 1, 2],
      stormcrownManaCost: [0, 0, 2, 4],
      heartseekerFocusCost: [0, 0, 2, 3],
      skewerVigorCost: [0, 0, 2, 3]
    }
  },
  briarfall_pathcraft: {
    name: "Briarfall Pathcraft",
    levels: [1, 11, 21, 29],
    discounts: {
      bashGuardCost: [1, 2, 2, 2],
      sweepGuardCost: [0, 0, 1, 2],
      burstManaCost: [1, 1, 2, 2],
      frostbindManaCost: [0, 2, 3, 4],
      rollFocusCost: [1, 2, 2, 3],
      partingFocusCost: [0, 1, 2, 3],
      moulinetVigorCost: [1, 2, 2, 3],
      hookVigorCost: [0, 1, 2, 3]
    }
  }
};

// Build each rank once. Combat and the journal use the same discounts.
function perkRanks({name, levels, discounts}) {
  return levels.map((level, index) => {
    const savings = {};
    for (const [key, amounts] of Object.entries(discounts)) {
      if (amounts[index]) savings[key] = amounts[index];
    }
    return { name, level, rank:index + 1, next:levels[index + 1], savings };
  });
}

const ranks = Object.fromEntries(Object.entries(perkDefs).map(([id, perk]) => [id, perkRanks(perk)]));

export function perkAtLevel(id, level) {
  const choices = ranks[id];
  let index = choices.length - 1;
  while (index > 0 && level < choices[index].level) index--;
  return choices[index];
}

export const defaultCombatTuning = {
  slashRange: 2.75,
  slashDamageMin: 20,
  slashDamageSpread: 5,
  slashDamageBonus: 0,
  slashKnockback: 0.42,
  guardOnSlashHit: 6,
  bashGuardCost: knightBashGuardCost,
  bashDamageMin: 18,
  bashDamageSpread: 5,
  bashKnockback: 0.82,
  bashVelocity: 6.4,
  lightningManaCost: wizardLightningManaCost,
  lightningDamageMin: 19,
  lightningDamageSpread: 5,
  lightningDamageBonus: 0,
  lightningTurnRate: 0.7,
  lightningLife: 2.45,
  lightningSpeed: 12.8,
  burstManaCost: wizardBurstManaCost,
  burstDamageMin: 16,
  burstDamageSpread: 5,
  arrowFocusCost: rangerArrowFocusCost,
  arrowDamageMin: 15,
  arrowDamageSpread: 5,
  arrowDamageBonus: 0,
  arrowSpeed: 31,
  arrowLife: 1.5,
  pierceFocusCost: rangerPierceFocusCost,
  pierceDamageMin: 30,
  pierceDamageSpread: 7,
  // A pierced target takes three additional hits of burn damage.
  pierceBurnTicks: 3,
  pierceBurnTickDamage: 2,
  pierceBurnTickInterval: 0.8,
  rollFocusCost: rangerRollFocusCost,
  // Sentinel halberd kit. Vigor reuses the mana fields. Thrust is the free
  // bread-and-butter poke; everything else spends vigor.
  thrustRange: 3.6,
  thrustDamageMin: 15,
  thrustDamageSpread: 5,
  thrustDamageBonus: 0,
  thrustKnockback: 0.35,
  shoveVigorCost: sentinelShoveVigorCost,
  shoveDamageMin: 10,
  shoveDamageSpread: 5,
  shoveStun: 0.35,
  shoveVelocity: 7.5,
  moulinetVigorCost: sentinelMoulinetVigorCost,
  moulinetRadius: 3.0,
  moulinetDamageMin: 26,
  moulinetDamageSpread: 5,
  moulinetCooldown: 1.15,
  hookVigorCost: 22,
  hookCooldown: 7,
  hookRange: 7.5,
  hookDamageMin: 11,
  hookDamageSpread: 5,
  hookStun: 0.7,
  hookPull: 10,
  skewerVigorCost: 32,
  skewerCooldown: 8,
  skewerRange: 6.0,
  skewerDamageMin: 52,
  skewerDamageSpread: 9,
  // Utility slot (F key): resolve / frostbind / parting / hook.
  // Payoff slot (C key): sweep / stormcrown / heartseeker / skewer.
  resolveCooldown: 16,
  resolveDuration: 4,
  resolveDamageTaken: 0.65,
  sweepGuardCost: 24,
  sweepCooldown: 6,
  sweepRange: 3.75,
  sweepDamageMin: 32,
  sweepDamageSpread: 7,
  sweepStun: 0.65,
  frostbindManaCost: 30,
  frostbindCooldown: 5,
  frostbindDamageMin: 14,
  frostbindDamageSpread: 5,
  frostbindStun: 1.5,
  stormcrownManaCost: 48,
  stormcrownCooldown: 9,
  stormcrownRadius: 5.2,
  stormcrownDamageMin: 43,
  stormcrownDamageSpread: 7,
  partingFocusCost: 22,
  partingCooldown: 5,
  partingDamageMin: 24,
  partingDamageSpread: 5,
  heartseekerFocusCost: 38,
  heartseekerCooldown: 4,
  heartseekerDamageMin: 46,
  heartseekerDamageSpread: 9,
  // Wizard healer identity: the Healing Draught drop is the wizard's first
  // upgradable ability. Tiers are gated by character level (host-authoritative
  // heal/cooldown/radius replicate via the existing potion drop + snapshot).
  wizardPotionHealT1: 24,
  wizardPotionHealT2: 32,
  wizardPotionHealT3: 42,
  wizardPotionCooldownT1: 16,
  wizardPotionCooldownT2: 13,
  wizardPotionCooldownT3: 10,
  wizardPotionRadiusT1: 1.0,
  wizardPotionRadiusT2: 1.4,
  wizardPotionRadiusT3: 1.8,
  wizardPotionTier2Level: 9,
  wizardPotionTier3Level: 19,
  wizardPotionSplashHeal: 14,
  wizardPotionCooldownFloor: 7,
  // Kit stat identity defaults (overridden per kit in equipmentDefs).
  kitHealthBonus: 0,
  kitGuardBonus: 0,
  kitManaBonus: 0,
  kitManaRegenMul: 1,
  kitMoveSpeedMul: 1
};

export const abilityUnlockLevels = {
  slash: 1,
  lightning: 1,
  arrow: 1,
  thrust: 1,
  block: 1,
  roll: 1,
  shove: 1,
  potion: 3,
  bash: 3,
  pierce: 3,
  moulinet: 3,
  burst: 1,
  resolve: 8,
  parting: 8,
  frostbind: 8,
  hook: 8,
  heartseeker: 15,
  sweep: 15,
  stormcrown: 15,
  skewer: 15
};

export const abilityDisplayNames = {
  slash: "Sword slash",
  lightning: "Lightning ball",
  arrow: "Quick Shot",
  block: "Shield block",
  roll: "Tumble roll",
  bash: "Shield bash",
  burst: "Arcane burst",
  pierce: "Flaming Arrow",
  potion: "Healing Draught",
  resolve: "Warden's Resolve",
  sweep: "Sweeping Cut",
  frostbind: "Frostbind Bolt",
  stormcrown: "Crown of Storms",
  parting: "Parting Shot",
  heartseeker: "Heartseeker",
  thrust: "Halberd Thrust",
  shove: "Haft Shove",
  moulinet: "Moulinet",
  hook: "Billhook Pull",
  skewer: "Skewer Charge"
};

// Extra tactics revealed when an ability is expanded in How to play.
export const abilityDescriptions = {
  slash: "After a parry, your next slash reaches farther. Strike before the riposte bar empties.",
  block: "Raise the shield in the last 0.24 seconds to prevent all damage and recover Guard. Face the attacker.",
  bash: "Bash during a windup. Hit the gold diamond for 50% extra damage.",
  resolve: "Use it before a heavy hit. Guard recovers even while you block.",
  sweep: "Face the group before swinging. The cut pushes enemies back and interrupts attacks.",
  lightning: "Marks last 3.5 seconds. Repeat bolts deal half damage without refreshing the mark or refunding Magica.",
  burst: "Detonate one or more marks to regain 12 Magica. Raised shields block the stun and protect existing marks.",
  potion: "Fully heals other players. Your own healing scales with level. At full health, let it settle to store it.",
  frostbind: "Line up foes behind a shield. The bolt pierces the group and holds them in place.",
  stormcrown: "Use it when a shield rises over a mark. The storm breaks the guard and hits a wider circle than Burst.",
  arrow: "Hold to draw, release to fire. Longer pulls hit harder. Stand still for a free shot at gold.",
  roll: "Evade hits for 0.32 seconds. Stop after rolling to finish a full draw.",
  pierce: "Stand still and draw fully for extra impact damage. The arrow pierces and burns every foe in its path.",
  parting: "Hit every foe in front of you within 2.5 m as you leap back. Stop on landing to finish a full draw.",
  heartseeker: "Stop a dangerous windup from range. This fast arrow hits one target.",
  thrust: "Line up several foes. Long hits restore Vigor once per thrust.",
  shove: "Interrupt a swing to expose a gold diamond. Follow with a long thrust.",
  moulinet: "Let foes close from both sides, then spin to stagger them all.",
  hook: "Aim past the front line to isolate a distant attacker. The first foe in your path gets pulled in.",
  skewer: "Line up a group before charging. The lunge staggers every foe it hits."
};

// A weapon's level describes its place in progression. Any owned weapon can
// be equipped. Its rating rises when training activates the combat bonuses.
export function weaponLevel(kit, heroLevel) {
  if (kit.upgrade && heroLevel >= kit.upgrade.level) return kit.upgrade.level;
  return kit.baseLevel ?? kit.level ?? 1;
}

function trainKits(kits, baseLevel, level, bonuses) {
  for (const [hero, id] of Object.entries(kits)) {
    const [summary, changes] = bonuses[hero];
    equipmentDefs[id].baseLevel = baseLevel;
    equipmentDefs[id].upgrade = { level, summary, changes };
  }
}

// Torren's first reward builds on the entire starter kit. Later rewards
// specialize in burst damage, mobility and control respectively.
for (const [hero, id] of Object.entries(questGear.raiders.kits)) {
  const starter = equipmentDefs[defaultWeaponByCharacter[hero]];
  equipmentDefs[id].tuning = { ...starter.tuning, ...equipmentDefs[id].tuning };
}

trainKits(questGear.raiders.kits, 3, 5, {
  knight: ["+2 Guard per slash · +6 max Guard", {guardOnSlashHit:2, kitGuardBonus:6}],
  wizard: ["−1 Magica per bolt · +8% base recovery", {lightningManaCost:-1, kitManaRegenMul:.08}],
  ranger: ["+6 Focus · −1s Parting Shot", {kitManaBonus:6, partingCooldown:-1}],
  sentinel: ["−3 Vigor per Moulinet · −0.15s cooldown", {moulinetVigorCost:-3, moulinetCooldown:-.15}]
});
trainKits(questGear.crownringTrial.kits, 7, 13, {
  knight: ["+1 Slash · +7 Bash damage", {slashDamageBonus:1, bashDamageMin:7}],
  wizard: ["+1 bolt · +8 Storm damage", {lightningDamageBonus:1, stormcrownDamageMin:8}],
  ranger: ["+1 arrow · +7 Flaming Arrow damage", {arrowDamageBonus:1, pierceDamageMin:7}],
  sentinel: ["+1 Thrust · +8 Skewer damage", {thrustDamageBonus:1, skewerDamageMin:8}]
});
trainKits(questGear.briarStalkers.kits, 15, 20, {
  knight: ["+4 Bash damage · +2% speed", {bashDamageMin:4, kitMoveSpeedMul:.02}],
  wizard: ["−2 Burst cost · +6 HP", {burstManaCost:-2, kitHealthBonus:6}],
  ranger: ["−2 Roll & Flaming Arrow cost · +8% recovery", {rollFocusCost:-2, pierceFocusCost:-2, kitManaRegenMul:.08}],
  sentinel: ["−3 Vigor per Pull · −1s cooldown", {hookVigorCost:-3, hookCooldown:-1}]
});
trainKits(frostKits, 21, 26, {
  knight: ["+1s Resolve · +8 Guard", {resolveDuration:1, kitGuardBonus:8}],
  wizard: ["+0.5s Frostbind stun · +8 Magica", {frostbindStun:.5, kitManaBonus:8}],
  ranger: ["+6 Heartseeker damage · +8 Focus", {heartseekerDamageMin:6, kitManaBonus:8}],
  sentinel: ["+0.25s Shove stun · +8 Vigor", {shoveStun:.25, kitManaBonus:8}]
});

// Training applies to every weapon, including starters. Keep each class's
// signature timing, resource constraints and tradeoffs intact.
const training = {
  knight: [
    [7, "Bash +3 damage", {bashDamageMin:3}],
    [9, "Slash +1 damage", {slashDamageBonus:1}],
    [17, "Resolve +1s duration", {resolveDuration:1}],
    [19, "Slash +1 damage", {slashDamageBonus:1}],
    [20, "Sweep +4 damage", {sweepDamageMin:4}],
    [23, "Slash +1 damage", {slashDamageBonus:1}],
    [25, "Resolve −2s cooldown", {resolveCooldown:-2}],
    [30, "Sweep +4 damage · +0.5 m", {sweepDamageMin:4, sweepRange:.5}]
  ],
  wizard: [
    [7, "Burst +3 damage", {burstDamageMin:3}],
    [17, "Frostbind +0.4s stun", {frostbindStun:.4}],
    [20, "Storm +4 damage", {stormcrownDamageMin:4}],
    [23, "Bolt +2 damage", {lightningDamageBonus:2}],
    [25, "Frostbind −0.5s cooldown", {frostbindCooldown:-.5}],
    [30, "Storm +5 damage · +0.8 m", {stormcrownDamageMin:5, stormcrownRadius:.8}]
  ],
  ranger: [
    [7, "Flaming Arrow +1 burn per tick", {pierceBurnTickDamage:1}],
    [9, "Arrow +1 damage", {arrowDamageBonus:1}],
    [17, "Parting Shot +6 damage", {partingDamageMin:6}],
    [19, "Arrow +1 damage", {arrowDamageBonus:1}],
    [20, "Heartseeker +4 damage", {heartseekerDamageMin:4}],
    [23, "Arrow +1 damage", {arrowDamageBonus:1}],
    [25, "Parting Shot −0.5s cooldown", {partingCooldown:-.5}],
    [30, "Heartseeker +6 damage · −0.5s cooldown", {heartseekerDamageMin:6, heartseekerCooldown:-.5}]
  ],
  sentinel: [
    [7, "Moulinet +4 damage", {moulinetDamageMin:4}],
    [9, "Thrust +1 damage", {thrustDamageBonus:1}],
    [17, "Pull +1 m reach", {hookRange:1}],
    [19, "Thrust +1 damage", {thrustDamageBonus:1}],
    [20, "Skewer +4 damage", {skewerDamageMin:4}],
    [23, "Shove +4 damage", {shoveDamageMin:4}],
    [25, "Pull −1s cooldown", {hookCooldown:-1}],
    [30, "Skewer +6 damage · +1 m", {skewerDamageMin:6, skewerRange:1}]
  ]
};

// Veteran ranks alternate technique practice, market stock and fieldcraft.
// Additive changes preserve weapon differences, including the starter kits.
const veteran = {
  knight: [
    ["Slash +2", {slashDamageBonus:2}], ["Bash +5", {bashDamageMin:5}],
    ["Resolve +0.5s", {resolveDuration:.5}], ["Sweep −0.5s cooldown", {sweepCooldown:-.5}],
    ["Bash +0.12 push", {bashKnockback:.12}], ["Slash +2", {slashDamageBonus:2}],
    ["Sweep +6", {sweepDamageMin:6}], ["Resolve −1s cooldown", {resolveCooldown:-1}],
    ["Slash +0.15 m", {slashRange:.15}], ["Bash +5", {bashDamageMin:5}],
    ["Sweep +0.25s stun", {sweepStun:.25}], ["Slash +2", {slashDamageBonus:2}],
    ["Sweep +10 · +0.4 m", {sweepDamageMin:10,sweepRange:.4}]
  ],
  wizard: [
    ["Bolt +2", {lightningDamageBonus:2}], ["Burst +4", {burstDamageMin:4}],
    ["Draught +8 HP", {wizardPotionHealT3:8}], ["Storm −1s cooldown", {stormcrownCooldown:-1}],
    ["Frostbind +5", {frostbindDamageMin:5}], ["Bolt +2", {lightningDamageBonus:2}],
    ["Storm +7", {stormcrownDamageMin:7}], ["Draught splash +6", {wizardPotionSplashHeal:6}],
    ["Frostbind +0.3s", {frostbindStun:.3}], ["Burst +5", {burstDamageMin:5}],
    ["Draught +0.5 m", {wizardPotionRadiusT3:.5}], ["Bolt +2", {lightningDamageBonus:2}],
    ["Storm +10 · +1 m", {stormcrownDamageMin:10,stormcrownRadius:1}]
  ],
  ranger: [
    ["Arrow +2", {arrowDamageBonus:2}], ["Flaming Arrow +5", {pierceDamageMin:5}],
    ["Parting Shot −0.5s cooldown", {partingCooldown:-.5}], ["Heartseeker +6", {heartseekerDamageMin:6}],
    ["Arrow speed +2 m/s", {arrowSpeed:2}], ["Arrow +2", {arrowDamageBonus:2}],
    ["Parting Shot +6", {partingDamageMin:6}], ["Burn +1 per tick", {pierceBurnTickDamage:1}],
    ["Arrow flight +0.2s", {arrowLife:.2}], ["Flaming Arrow +5", {pierceDamageMin:5}],
    ["Heartseeker −0.25s cooldown", {heartseekerCooldown:-.25}], ["Arrow +2", {arrowDamageBonus:2}],
    ["Heartseeker +12", {heartseekerDamageMin:12}]
  ],
  sentinel: [
    ["Thrust +2", {thrustDamageBonus:2}], ["Shove +4", {shoveDamageMin:4}],
    ["Pull +0.25s stun", {hookStun:.25}], ["Skewer −1s cooldown", {skewerCooldown:-1}],
    ["Moulinet +0.25 m", {moulinetRadius:.25}], ["Thrust +2", {thrustDamageBonus:2}],
    ["Skewer +7", {skewerDamageMin:7}], ["Pull −0.5s cooldown", {hookCooldown:-.5}],
    ["Thrust +0.2 m", {thrustRange:.2}], ["Moulinet +5", {moulinetDamageMin:5}],
    ["Shove +0.2s stun", {shoveStun:.2}], ["Thrust +2", {thrustDamageBonus:2}],
    ["Skewer +12 · +1 m", {skewerDamageMin:12,skewerRange:1}]
  ]
};
for (const [hero, ranks] of Object.entries(veteran)) {
  const levels=[31,33,34,35,36,38,39,40,41,43,44,48,50];
  training[hero].push(...ranks.map(([name,bonus],i)=>[levels[i],name,bonus]),
    [45,"Field endurance · +6 HP",{kitHealthBonus:6}],
    [46,"Deep reserves · +8",{[hero==="knight" ? "kitGuardBonus" : "kitManaBonus"]:8}],
    [49,"Quickstep · +2% speed",{kitMoveSpeedMul:.02}]);
  training[hero].sort((a,b)=>a[0]-b[0]);
}

export function trainingFor(character) {
  const steps = training[character].map(([level, name]) => ({level, name}));
  if (character === "wizard") {
    const t = defaultCombatTuning;
    steps.push(
      {level:t.wizardPotionTier2Level, name:"Healing Draught II · " + t.wizardPotionHealT2 + " HP"},
      {level:t.wizardPotionTier3Level, name:"Healing Draught III · " + t.wizardPotionHealT3 + " HP · +"+t.wizardPotionSplashHeal+" to caster"}
    );
    steps.sort((a,b) => a.level - b.level);
  }
  return steps;
}

export function trainedTuning(kit, perks, level) {
  const tuning = { ...defaultCombatTuning, ...kit.tuning };
  if (kit.affix) tuning.kit = kit;
  function apply(changes) {
    for (const [key, amount] of Object.entries(changes)) {
      tuning[key] = Math.round((tuning[key] + amount) * 100) / 100;
    }
  }
  if (kit.upgrade && level >= kit.upgrade.level) apply(kit.upgrade.changes);
  for (const [required, , changes] of training[kit.character]) {
    if (level >= required) apply(changes);
  }
  for (const id of perks) {
    for (const [key, discount] of Object.entries(perkAtLevel(id, level).savings)) {
      tuning[key] = Math.max(1, tuning[key] - discount);
    }
  }
  return tuning;
}

export const maxLevel = 50;

// Keep the first five thresholds, then grow each new level by 12 XP.
// Thresholds never exceed the former curve, so saved XP keeps its value.
const thresholds = [0, 0];
for (let level = 1; level < maxLevel; level++) {
  const cost = 65 + 20 * Math.min(level - 1, 4) + 12 * Math.max(level - 5, 0);
  thresholds.push(thresholds[level] + cost);
}

export function xpForLevel(level) {
  return thresholds[Math.max(1, Math.floor(level))] ?? Infinity;
}
