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
  sash: { name: "Wayfarer Sash", summary: "+25% healing from small potions", healing: 1.25 },
  bracers: { name: "Copper Bracers", summary: "+12% resource recovery", regen: 1.12 },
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
      slashRange: 2.88,
      guardOnSlashHit: 9,
      kitGuardBonus: 6
    }
  },
  knight_crownring_maul: {
    character: "knight",
    name: "Crownring Maul",
    summary: "Heavy hits · No Guard on slash",
    tuning: {
      slashRange: 2.32,
      slashDamageBonus: 4,
      slashKnockback: 0.62,
      guardOnSlashHit: 0,
      bashDamageMin: 23,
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
      slashRange: 2.43,
      slashKnockback: 0.54,
      bashDamageMin: 21,
      bashKnockback: 1.08,
      bashVelocity: 8.8,
      kitMoveSpeedMul: 1.05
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
    summary: "More range · Faster Magica regen",
    tuning: {
      lightningLife: 2.86,
      lightningManaCost: 16,
      kitManaRegenMul: 1.14
    }
  },
  wizard_briar_focus: {
    character: "wizard",
    name: "Briar Focus",
    summary: "Stronger Burst · Costlier bolts",
    tuning: {
      lightningManaCost: 20,
      burstManaCost: 20,
      burstDamageMin: 20,
      kitHealthBonus: 6
    }
  },
  ranger_ash_bow: {
    character: "ranger",
    name: "Ash Bow",
    summary: "Faster movement and arrows",
    tuning: {
      arrowSpeed: 31,
      partingFocusCost: 16,
      kitMoveSpeedMul: 1.05
    }
  },
  ranger_roadwarden_bow: {
    character: "ranger",
    name: "Roadwarden Bow",
    summary: "More Focus · Parting Shot every 3.5 s",
    tuning: {
      partingCooldown: 3.5,
      kitManaBonus: 12
    }
  },
  ranger_crownring_recurve: {
    character: "ranger",
    name: "Crownring Recurve",
    summary: "Heavier hits · Costlier shots",
    tuning: {
      arrowDamageBonus: 3,
      arrowFocusCost: 15,
      pierceDamageMin: 36,
      kitManaBonus: 6,
      kitMoveSpeedMul: 0.96
    }
  },
  ranger_briarstring_bow: {
    character: "ranger",
    name: "Briarstring Bow",
    summary: "Cheaper rolls and fire arrows",
    tuning: {
      arrowLife: 2,
      pierceFocusCost: 27,
      rollFocusCost: 18,
      kitManaRegenMul: 1.08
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
    summary: "Faster, cheaper Moulinet · Shorter thrust",
    tuning: {
      moulinetVigorCost: 19,
      moulinetCooldown: 0.9,
      thrustRange: 3.25
    }
  },
  sentinel_briarfall_bill: {
    character: "sentinel",
    name: "Briarfall Bill",
    summary: "Faster, cheaper Pull · Costlier Shove",
    tuning: {
      hookVigorCost: 16,
      hookCooldown: 4.5,
      shoveVigorCost: 19
    }
  },
  sentinel_crownring_partisan: {
    character: "sentinel",
    name: "Crownring Partisan",
    summary: "Long reach · Costlier Shove",
    tuning: {
      thrustDamageBonus: 2,
      thrustRange: 4,
      shoveVigorCost: 19,
      skewerDamageMin: 52,
      kitHealthBonus: 6,
      kitMoveSpeedMul: 0.96
    }
  },
  [frostKits.knight]: {
    character: "knight",
    name: "Rimeguard Falchion",
    summary: "+4 Guard per hit · Faster Resolve · −2 slash",
    tuning: { guardOnSlashHit: 10, resolveCooldown: 11, slashDamageBonus: -2 }
  },
  [frostKits.wizard]: {
    character: "wizard",
    name: "Rimeglass Staff",
    summary: "+8 Magica · Faster Frostbind · Costlier bolts",
    tuning: { frostbindCooldown: 3.5, frostbindManaCost: 25, lightningManaCost: 19, kitManaBonus: 8 }
  },
  [frostKits.ranger]: {
    character: "ranger",
    name: "Snowfin Bow",
    summary: "Cheaper rolls · Seeker every 3 s · Slower arrows",
    tuning: { rollFocusCost: 16, heartseekerCooldown: 3, arrowSpeed: 23 }
  },
  [frostKits.sentinel]: {
    character: "sentinel",
    name: "Glacier Trident",
    summary: "Stronger Shove · Costlier Moulinet",
    tuning: { shoveDamageMin: 16, shoveVelocity: 9, moulinetVigorCost: 28 }
  },
  wizard_stormcall_rod: {
    character: "wizard",
    name: "Stormcall Rod",
    summary: "Heavy bolts · Weak homing",
    tuning: {
      lightningDamageBonus: 4,
      lightningManaCost: 22,
      lightningTurnRate: 0.32,
      stormcrownDamageMin: 50,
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

// Entries show the price of each ability with this perk alone on the base
// kit. Each discount also applies to kit-specific prices and stacks once.
export const perkDefs = {
  crownford_drill: {
    name: "Crownford Drill",
    tuning: {
      bashGuardCost: 25,
      burstManaCost: 21,
      pierceFocusCost: 29,
      partingFocusCost: 20,
      shoveVigorCost: 14
    }
  },
  briarfall_pathcraft: {
    name: "Briarfall Pathcraft",
    tuning: {
      bashGuardCost: 27,
      burstManaCost: 22,
      rollFocusCost: 20,
      moulinetVigorCost: 21
    }
  }
};

export const defaultCombatTuning = {
  slashRange: 2.55,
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
  burstManaCost: wizardBurstManaCost,
  burstDamageMin: 16,
  burstDamageSpread: 5,
  arrowFocusCost: rangerArrowFocusCost,
  arrowDamageMin: 15,
  arrowDamageSpread: 5,
  arrowDamageBonus: 0,
  arrowSpeed: 26,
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
  skewerDamageMin: 48,
  skewerDamageSpread: 9,
  // Level 5-9 kit expansion. Utility slot (F key): resolve / frostbind / parting / hook.
  // Payoff slot (C key): sweep / stormcrown / heartseeker / skewer.
  resolveCooldown: 16,
  resolveDuration: 4,
  resolveDamageTaken: 0.65,
  sweepGuardCost: 24,
  sweepCooldown: 6,
  sweepRange: 3.55,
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
  partingDamageMin: 14,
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
  wizardPotionTier2Level: 3,
  wizardPotionTier3Level: 7,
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
  potion: 1,
  bash: 3,
  pierce: 3,
  moulinet: 3,
  burst: 1,
  resolve: 5,
  parting: 5,
  frostbind: 5,
  hook: 5,
  heartseeker: 7,
  sweep: 8,
  stormcrown: 8,
  skewer: 8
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
  potion: "Anyone wounded can pick it up. At full health, let it settle and store it in an empty slot.",
  frostbind: "Line up foes behind a shield. The bolt pierces the group and holds them in place.",
  stormcrown: "Use it when a shield rises over a mark. The storm breaks the guard and hits a wider circle than Burst.",
  arrow: "Quick hits return 3 Focus. For a full draw, wait 1.2 seconds between shots and stand still for the last 0.4 seconds.",
  roll: "Evade hits for 0.32 seconds. Stop after rolling to finish a full draw.",
  pierce: "Line up the pack before firing. Each target takes three extra hits from the flames.",
  parting: "Use it when a foe closes in. Stop on landing to finish a full draw.",
  heartseeker: "Stop a dangerous windup from range. This fast arrow hits one target.",
  thrust: "Line up several foes. Long hits restore Vigor once per thrust.",
  shove: "Interrupt a swing to expose a gold diamond. Follow with a long thrust.",
  moulinet: "Let foes close from both sides, then spin to stagger them all.",
  hook: "Aim past the front line to isolate a distant attacker. The first foe in your path gets pulled in.",
  skewer: "Line up a group before charging. The lunge staggers every foe it hits."
};

export function xpForLevel(level) {
  const steps = Math.max(0, Math.floor(level) - 1);
  return steps * 65 + (steps * (steps - 1) / 2) * 20;
}
