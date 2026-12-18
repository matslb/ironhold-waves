export const TAU = Math.PI * 2;
export const arenaRadius = 25;
export const SIGIL_WAVES = 5;
export const WAVE_COUNTDOWN = 5;

// A full valley day lasts twelve minutes of active play. New rooms begin
// in daylight; the host shares the transient phase through world snapshots.
export const DAY_CYCLE_SECONDS = 720;
export const DAY_CYCLE_START_PHASE = 0.35;
export const DAY_CYCLE_PREDICTION_SECONDS = 1;

export const BELLWATER_DUNGEON_ID = "bellwaterUnderworks";
export const BELLWATER_DUNGEON_NAME = "Bellwater Underworks";
export const BELLWATER_DUNGEON_CLEAR_XP = 80;
export const SILTWELL_DUNGEON_ID = "siltwellCistern";
export const SILTWELL_DUNGEON_NAME = "Siltwell Cistern";
export const SILTWELL_DUNGEON_CLEAR_XP = 90;

export const ROADWARDEN_TACK_ID = "roadwarden_tack";
export const ROADWARDEN_TACK_NAME = "Roadwarden Tack";
export const ROADWARDEN_TACK_QUEST_ID = "roadwardenTack";

export const EXPLORATION_NPC_UPDATE_DISTANCE_SQ = 70 * 70;
export const EXPLORATION_NPC_VISIBLE_DISTANCE_SQ = 145 * 145;
export const EXPLORATION_ITEM_VISIBLE_DISTANCE_SQ = 92 * 92;
export const ENEMY_CUE_DISTANCE_SQ = 40 * 40;
export const EXPLORATION_ENEMY_DETAIL_DISTANCE_SQ = 50 * 50;
export const EXPLORATION_ENEMY_SEPARATION_DISTANCE = 46;

// Global tuning knob applied to every enemy's base speed at spawn. Bumping this
// scales chase, patrol, and kiting movement together. 1.0 = original speeds.
export const ENEMY_SPEED_MULTIPLIER = 1.25;

// Slow field recovery: recent damage, active attacks/projectiles, nearby
// enemies, and shared combat activities hold this delay instead of healing.
export const PARRY_WINDOW = 0.24;
export const PARRY_RECOVERY = 1.25;
export const PARRY_GUARD_GAIN = 12;
export const PLAYER_REGEN_DELAY = 7.5;
export const PLAYER_REGEN_RATE = 1.8;
export const PLAYER_REGEN_THREAT_RADIUS = 18;
export const POTION_INVENTORY_CAPACITY = 3;
export const POTION_SLOT_UNLOCK_LEVELS = [2, 11, 21];
export function herbSlotsForLevel(level) {
  return 10 + Math.floor(level / 5);
}
// A wizard Healing Draught must sit on the ground this long before a
// full-health player may pocket it, so the caster cannot vacuum a support
// drop back up the moment it lands.
export const WIZARD_DRAUGHT_POCKET_DELAY = 2;

// One outdoor enemy per home. Dungeon and arena rosters are independent.
export const WILDS_ROSTER = [
  { biome:"meadow", type:"barbarian", count:39, waves:3, awareness:[14,22], homeRadius:9.5 },
  { biome:"meadow", type:"banditArcher", count:21, waves:3, awareness:[16,24], homeRadius:11 },
  { biome:"desert", type:"spider", count:15, waves:2, awareness:[13,19], homeRadius:7.5 },
  { biome:"desert", type:"sandViper", count:9, waves:2, awareness:[14,20], homeRadius:9 },
  { biome:"mountain", type:"dragon", count:4, waves:2, awareness:[21,29], homeRadius:18 },
  { biome:"mountain", type:"bonewarden", count:8, waves:3, awareness:[13,20], homeRadius:10 },
  { biome:"swamp", type:"wisp", count:10, waves:2, awareness:[15,21], homeRadius:9.5 },
  { biome:"swamp", type:"bogLurker", count:9, waves:3, awareness:[13,19], homeRadius:9 },
  { biome:"briar", type:"briarBeast", count:21, waves:3, awareness:[14,21], homeRadius:8.5 }
];
export const WILDS_HOME_SPACING = 14;
export const WILDS_RESPAWN_DELAY = 60;
// Beyond the longest detection range, even for dragons.
export const WILDS_MIN_PLAYER_DISTANCE = 32;
export const WILDS_AREA_CAP = 10;
export const WILDS_AREA_RADIUS = 48;
export const WILDS_DIRECTOR_INTERVAL = .25;
export const WILDS_SPAWNS_PER_TICK = 3;

export const QUEST_MAP_UPDATE_INTERVAL = 0.16;
export const MINIMAP_LOGICAL_SIZE = 204;
export const MINIMAP_DPR = 2;

export const AUDIO_MASTER_VOLUME = 1.0;
export const AUDIO_SFX_VOLUME = 1.0;
export const AUDIO_AMBIENCE_VOLUME = 0.22;
export const AUDIO_MUSIC_VOLUME = 0.64;
