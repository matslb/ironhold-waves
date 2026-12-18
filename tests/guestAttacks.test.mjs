import { buildChurchyards } from "../src/systems/churchyards.js";
import { createDifficulty } from "../src/systems/difficulty.js";
import { PLAYER_REGEN_THREAT_RADIUS, EXPLORATION_NPC_VISIBLE_DISTANCE_SQ, EXPLORATION_ENEMY_SEPARATION_DISTANCE,
  POTION_INVENTORY_CAPACITY, POTION_SLOT_UNLOCK_LEVELS, WIZARD_DRAUGHT_POCKET_DELAY } from "../src/config/gameplay.js";
import * as skyIsles from "../src/systems/skyIsles.js";
import * as skyTrials from "../src/systems/skyTrials.js";
import { islandCombat } from "../src/systems/skyCombat.js";
import { createSkyFlight } from "../src/systems/skyFlight.js";
import { valleyRadius } from "../src/systems/windTrails.js";
import { starwhaleMount } from "../src/systems/skyArt.js";
import { drakeTrials } from "../src/content/localHelp.js";
import { wildDragon } from "../src/systems/drakeQuest.js";
import { mountIds, mounts } from "../src/systems/mounts.js";
import { caveAt } from "../src/systems/caverns.js";
import { alertPatrol, enemyMove, nextEnemyMove, pursuitSpeed, tryEvade } from "../src/systems/enemyTactics.js";
import { helpClassGuide } from "../src/content/help.js";
import { ARC_DAMAGE, kitColors } from "../src/content/marketKits.js";
import { resolveKitStrike } from "../src/systems/kitCombat.js";
import {huntPay} from "../src/systems/market.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { validPvpLife } from "../src/core/pvpLedger.js";
import * as roomCombat from "../src/systems/roomCombat.js";
import { roomEvents } from "../src/systems/roomEvents.js";
import { startVault } from "../src/systems/valleyMotion.js";
import * as mountedCombat from "../src/systems/mountedCombat.js";
import { readJump } from "../src/systems/jump.js";
import * as combat from "../src/systems/combat.js";
import * as rpg from "../src/content/rpg.js";
import { familiarId, familiars, selectedFamiliar, assistTarget } from "../src/systems/familiars.js";
import { contactBeat } from "../src/systems/heroMotion.js";
import { sigilStrike } from "../src/systems/crownring.js";
import { disposeProjectileResources } from "../src/systems/projectileResources.js";
import { EYE_HEIGHT, RETICLE_NDC_Y, SIGHT_OFFSET, placeEyes, setPerspective } from "../src/systems/firstPerson.js";

// Give each player an isolated copy of the actual handlers. A local queue
// replaces the transport so the action, relay and hit all cross JSON.
const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
const actions = [
  "dropWizardHealthPotion", "wizardPotionTier", "createHealthPotion", "assignPotionId", "serializePotionState",
  "upsertPotionSnapshot", "isJoinedClient", "handleRemotePotionDrop", "updatePotions", "potionPickupColor",
  "handlePotionPickupRequest", "handlePotionPicked", "removePotionById", "potionFullyHeals", "potionValue",
  "potionSlotsUnlockedForLevel", "storedPotions", "normalizePotionInventory", "normalizePotionInventoryItem",
  "storedPotionFromDrop", "storedPotionFromMessage", "potionStorableNow", "canStorePotionDrop", "storePotionItem",
  "unlockedPotionSlotCount", "storedPotionName", "storedPotionLabel",
  "updateExplorationEnemies", "distanceToRoadSegment", "overlapsRoad", "shelteredFromPatrols", "explorationCombatTargets",
  "canPursueTarget", "nearestCombatTarget", "updateEnemyIntent", "approachEnemyTarget", "yawFromDirection",
  "explorationPatrolStep", "patrolTargetReached", "playerHasNearbyCombatThreat", "enemyIsCombatEngaged",
  "enemyHasNearbyLivingCombatTarget", "enemyCombatResetRadius", "maybeResetAbandonedEnemyCombat",
  "updatePlayer", "toggleHorseMount", "releaseGuard",
  "commitAttack", "abilityReadyForUse", "assistHit", "showAssist", "combatTargetById", "makeCylinder", "makeSphere", "makeBox", "startAttack", "releaseBow", "localAttack", "serializePlayerState", "sendOnlineAction", "sendOnlineMessage", "encodeOnlineMessage",
  "combatKey", "netRound", "numberOrZero", "messageFromKnownHost", "handleOnlineMessage", "upsertRemotePlayer",
  "characterKey", "validEquipmentForCharacter", "sanitizedCombatProfile", "combatTuningFor", "canSimulateSharedWorld",
  "applyRemoteAction", "triggerRemoteActionPose", "releaseRemoteContact", "updateRemoteActionPose", "endRemoteActionPose",
  "broadcastOnlineEffect", "applyOnlineEffect", "applyEnemyImpact", "showStrikeCue", "applyRemoteActionToEnemies", "releaseAttack", "damageEnemy",
  "enemyMatchesActiveCombat", "forwardFromYaw", "launchShot", "aimDirectionFromYawPitch", "nextNetworkId",
  "isProjectileAction", "captureRangedAim", "resolveReticleTarget", "firstPersonActive", "firstPersonPitch", "turnCamera",
  "createArrowProjectile", "createLightningProjectile",
  "tagActiveCombatActor", "updatePlayerProjectiles", "findLightningTarget", "getEnemyAimPosition",
  "enemyBodyHeight", "projectileSegmentHitsEnemy", "hitRoomCombatWithShot", "removeProjectile", "igniteEnemyBurn", "updateEnemyBurn",
  "combatTargets", "roomCombatant", "roomCombatTargets", "applyRoomCombatContact",
  "combatTargetGroundY", "resetAbandonedEnemyCombat", "grantExplorationKill", "fieldXp", "updateQuestProgress",
  "resolveFollowUp", "rewardStrike", "applyExplorationEnemyReward", "handleEnemyReward", "explorationRewardForEnemy",
  "explorationProgressForEnemy", "horizontalDistanceSq", "arenaListIncludes"
];
const bodies = actions.map(name => {
  const start = source.indexOf("  function " + name + "(");
  assert.ok(start >= 0, name);
  return source.slice(start, source.indexOf("\n  }", start) + 4);
}).join("\n");
const telegraphs = source.match(/  const REMOTE_TELEGRAPH_STATES = [^;]+;/)[0];
const duration = source.match(/  const remoteDuration = [^;]+;/)[0];
const noop = () => {};
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const materials = new Proxy({}, { get: (obj, name) => obj[name] ||= new THREE.MeshStandardMaterial() });

function peer(id, character, queue, trial, handheldMode = false) {
  const effects = [], sounds = [], confirmations = [], notices = [], xp = [], drops = [];
  const quests = {
    spiders: { state: "active", progress: 0, target: 5 },
    raiders: { state: "active", progress: 0, target: 3 }
  };
  const ring = trial ? { activityId: "test", wave: 1, phase: "wave", participants: ["host", "guest"],
    strikes: new Map(), sigils: [] } : null;
  const game = {
    mode: "exploration", state: "playing", enemies: [], playerProjectiles: [], cameraYaw: 0,
    kills: 0, nextProjectileId: 1, nextPotionId: 1, potions: [], exploration: { origin: v(), radius: 220, arenaActivity: ring,
      spawn: v(100, 0, 100), villages: [], delves: [], crownDrops: { add: (x,z,value) => drops.push({x,z,value}) } }
  };
  const player = { character, health: 60, maxHealth: 60, mana: 40, maxMana: 80, guard: 15, maxGuard: 75,
    group: { position: v(0, trial ? 0 : 7, 0) },
    yaw: 0, position: v(), weapon: rpg.defaultWeaponByCharacter[character], attackAimPitch: 0 };
  const firstPersonMode = { checked: false };
  const camera = new THREE.PerspectiveCamera();
  setPerspective(camera, null, false);
  camera.position.copy(player.group.position).add(v(0, 1.5, 0));
  camera.rotation.x = -SIGHT_OFFSET;
  camera.updateMatrixWorld();
  const online = {
    localId: id, hostId: "host", role: id === "host" ? "host" : "join", connected: true, topic: "test",
    combatRules: ["coop", 0], effectSeq: 0, kickedIds: new Set(), absentSince: new Map(), remotePlayers: new Map(),
    client: { publish: payload => queue.push(payload) }
  };
  const difficulty = createDifficulty(online, "medium", {
    render:noop, save:noop, publish:() => api.sendOnlineMessage({kind:"difficulty"})
  });
  const env = {
    difficulty, keys: new Set(), handheldInput: null, padInput: { held: () => false }, hasSigil: () => false,
    movementInputX: () => 0, movementInputZ: () => 0, tmpVec: v(), tmpVec2: v(), lerp: THREE.MathUtils.lerp,
    updatePlayerHealthRegen: noop, constrainExplorationPlayer: noop, currentCave: noop, canUseHandheldControls: () => true,
    poseRiderLegs: noop, poseHero: noop, updateCharacterGrips: noop, updateTalkPrompt: noop, settleRoll: noop,
    familiarId, familiars, selectedFamiliar, assistTarget, progression:{exploration:{dungeonClears:{}}},
    wallBetween: (a,b) => game.wallBetween?.(a,b) || false,
    enemyMove, nextEnemyMove, pursuitSpeed, tryEvade, PLAYER_REGEN_THREAT_RADIUS,
    EXPLORATION_NPC_VISIBLE_DISTANCE_SQ, EXPLORATION_ENEMY_SEPARATION_DISTANCE,
    enemyGroups: null, enemySeparationGrid: { rebuild: noop, apply: noop, update: noop },
    updateExplorationNpcs: noop, tickKitStatus: noop, groundWalker: () => false, constrainExplorationEnemy: noop,
    updateEnemyPose: noop, updateEnemyMovementAudio: noop, updateWildsDirector: noop,
    ENEMY_COMBAT_RESET_MIN_RADIUS: 12, ENEMY_COMBAT_RESET_EXTRA_RADIUS: 8,
    caveAt, alertPatrol, helpClassGuide, ARC_DAMAGE, kitColors, resolveKitStrike, kitEffects:{strike:(...args) => effects.push(args)}, quietMotion:{checked:false},
    ...roomCombat, validPvpLife, settlement: {}, simulationActive: () => true,
    handlePlayerDamageMessage: hit => notices.push(hit),
    ...rpg, ...combat, ...mountedCombat, readJump, sigilStrike, THREE, online, game, player, materials, contactBeat, disposeProjectileResources,
    clock: { elapsedTime: 1 }, scene: new THREE.Group(), brush: { burst: noop, scatter: noop }, up: v(0,1,0),
    burnTickDirection: v(), clamp: THREE.MathUtils.clamp, REMOTE_LAG_COMP_MAX: .35, ROADWARDEN_TACK_ID: "",
    AIM_PITCH_MIN: -1.15, AIM_PITCH_MAX: 1, questDialog: { hidden: true }, hasAbility: () => true,
    CAMERA_PITCH_MIN: -1.05, CAMERA_PITCH_MAX: .61, lookSpeed: { valueAsNumber: 100 },
    playerAimPitch: () => 0, firstPersonMode, camera, handheldMode, EYE_HEIGHT, RETICLE_NDC_Y, sightPitchOffset:SIGHT_OFFSET,
    aimRayOrigin: v(), aimRayDir: v(), aimRayTmp: v(), aimTargetVec: v(),
    huntPay, drakeTrials, wildDragon,
    equippedWeapon: () => player.weapon, getCharacterProgress: () => ({ perks: [] }), getCharacterLevel: () => player.level ?? 15,
    ceiling: skyIsles.ceiling, buildMountModel: starwhaleMount, mountIds, mounts, isPlayerMounted: () => !!game.exploration.horse?.mounted, currentMountId: noop, currentMountTackId: noop, setHorseTack: noop,
    startVault, createRemotePlayerModel: character => ({ character, modeKey: game.mode, motion: {}, group: new THREE.Group(), rider: new THREE.Group(),
      targetPosition: v(), horse: { group: new THREE.Group(), seatHeight:1.382 }, renderedMountId: "horse" }),
    cachedPrimitiveGeometry: (type, args, factory) => factory(), addShadow: mesh => mesh,
    explorationGroundWorldY: () => ring ? 0 : 7, activeCombatActivity: () => ring,
    arenaActivityActive: () => !!ring, localPlayerInSharedActivity: () => !!ring, dungeonActivityActive: () => false,
    atBell: () => false, maybeQueueArenaLateParticipant: noop, maybeQueueDungeonLateParticipant: noop,
    currentRoomPhase: () => "playing", sanitizeRoomPhase: x => x, sendWorldSnapshot: noop,
    updateRoomRoster: noop, updateSessionMenu: noop, updateOnlineStatus: noop, playSfx: id => sounds.push(id),
    playPositionalSfx: id => sounds.push(id), spawnImpact: noop, updateWizardCastLight: noop, getQuest: id => quests[id],
    fieldBoon: () => false, updateEnemyHealthBillboard: noop, saveProgress: noop, updateQuestLog: noop, showBanner: noop,
    POTION_INVENTORY_CAPACITY, POTION_SLOT_UNLOCK_LEVELS, WIZARD_DRAUGHT_POCKET_DELAY,
    fieldGoods: { flask: noop, marker: noop, layMarker: noop }, gathering: { take: noop }, animateBottle: noop,
    localPlayerInArenaActivity: () => !!ring, localGodModeEnabled: () => false, updateHud: noop,
    dropDragonHealthPotion: noop, trimPotionDrops: noop, scheduleWildsRespawn: noop, awardExplorationXp: n => xp.push(n),
    confirmHit: kill => confirmations.push(kill), showDefense: message => notices.push(message)
  };
  const api = new Function(...Object.keys(env), duration + "\n" + telegraphs + "\n" + bodies +
    "\nreturn { " + actions.join(",") + " };")(...Object.values(env));
  online.events = roomEvents(api.handleOnlineMessage);
  return { ...api, difficulty, progression:env.progression, game, online, player, camera, firstPersonMode, ring, effects, sounds, confirmations, notices, xp, drops, quests, clock: env.clock };
}

function room(character, trial = false) {
  const queue = [];
  const host = peer("host", "knight", queue, trial), guest = peer("guest", character, queue, trial);
  const witness = peer("witness", "knight", queue, trial);
  function flush() {
    while (queue.length) {
      const raw = queue.shift();
      for (const receiver of [host, guest, witness]) receiver.online.events.incoming(JSON.parse(raw));
    }
  }
  function enemy(x, z, height = 0) {
    const position = v(x, (trial ? 0 : 7) + height, z);
    const foe = { netId: "e" + host.game.enemies.length, maxHealth: 500, position, group: { position: position.clone() }, state: "chase", type: "barbarian",
      health: 500, radius: .6, velocity: v(), yaw: Math.PI, exploration: !trial, activityId: trial ? "test" : "" };
    host.game.enemies.push(foe);
    return foe;
  }
  function tick(dt) {
    const steps = Math.ceil(dt * 60);
    for (const actor of [host, witness]) {
      const remote = actor.online.remotePlayers.get("guest");
      for (let i = 0; i < steps; i++) actor.updateRemoteActionPose(remote, dt / steps);
    }
    flush();
  }
  function windup(action, hold = combat.DRAW_TIME) {
    if (action) guest.sendOnlineAction(action);
    else {
      guest.startAttack();
      if (guest.player.draw) {
        combat.advanceDraw(guest.player, hold, true, false);
        guest.releaseBow();
      }
    }
    flush();
    const remote = host.online.remotePlayers.get("guest");
    const beat = contactBeat[remote.actionAnim] * remote.actionAnimDuration;
    tick(Math.max(0, beat - remote.actionAnimTimer - .001));
    return remote;
  }
  function contact() {
    tick(.002);
    tick(.03);
  }
  function fly(seconds) {
    for (let step = 0; step < Math.round(seconds * 60); step++) {
      for (const peer of [host, guest, witness]) peer.updatePlayerProjectiles(1/60);
    }
    flush();
  }
  return { host, guest, witness, enemy, tick, windup, contact, fly, flush, queue };
}

test("a Healing Draught fully heals anyone except its caster, including another wizard", () => {
  for (const caster of ["host", "guest"]) {
    for (const picker of ["host", "guest", "witness"]) {
      for (const store of [false, true]) {
        const party = room("wizard");
        const { host, flush } = party;
        host.player.character = "wizard";
        host.player.weapon = rpg.defaultWeaponByCharacter.wizard;
        const recipient = party[picker];
        if (!store) recipient.player.health = 1;
        assert.equal(party[caster].dropWizardHealthPotion(), true);
        flush();
        const drop = host.game.potions[0];
        if (recipient !== host) recipient.upsertPotionSnapshot(host.serializePotionState(drop));
        host.clock.elapsedTime = recipient.clock.elapsedTime = 1 + WIZARD_DRAUGHT_POCKET_DELAY;
        recipient.updatePotions(1 / 60);
        flush();
        const scenario = [caster, picker, store].join(" / ");
        assert.equal(host.game.potions.length, 0, scenario);
        const self = caster === picker;
        if (store) {
          assert.deepEqual(recipient.storedPotions(), [self ? { kind: "small", healAmount: 32 } : { kind: "full" }], scenario);
        } else {
          assert.equal(recipient.player.health, self ? 33 : recipient.player.maxHealth, scenario);
          if (recipient !== host) assert.equal(host.online.remotePlayers.get(picker).health, recipient.player.health, scenario);
        }
      }
    }
  }
});

test("a guest riposte cleaves at contact and refunds the equipped blade's guard once", () => {
  const { guest, host, witness, enemy, windup, contact } = room("knight");
  guest.player.weapon = "knight_roadwarden_blade";
  guest.player.riposteTime = combat.RIPOSTE_TIME;
  const targets = [enemy(.7,-2), enemy(-.8,-2.1)], behind = enemy(0,1);
  const queued = enemy(0,-1);
  queued.entryDelay = 1;
  windup();
  assert.equal(guest.player.riposteTime, 0);
  assert.deepEqual(targets.map(e => e.health), [500,500]);
  assert.equal(guest.player.guard, 15);
  contact();
  for (const foe of targets) assert.ok(500 - foe.health >= rpg.defaultCombatTuning.slashDamageMin * 2.25);
  assert.equal(behind.health, 500);
  assert.equal(queued.health, 500);
  assert.equal(guest.player.guard, 15 + guest.combatTuningFor().guardOnSlashHit);
  assert.deepEqual(guest.confirmations, [false, false]);
  assert.match(guest.notices[0], /Riposte/);
  assert.equal(host.player.guard, 15);
  assert.equal(witness.confirmations.length, 0);
});

test("guest arrows use recorded pitch, flight time and owner, including a second guest's visual", () => {
  const { host, guest, witness, windup, contact, enemy, fly } = room("ranger");
  const near = enemy(2.5,-6), high = enemy(.32,-24,3);
  guest.camera.rotation.x += .125;
  guest.camera.updateMatrixWorld();
  const remote = windup();
  assert.equal(host.game.playerProjectiles.length, 0);
  guest.releaseAttack(guest.localAttack("arrow"), guest.player.position, 0);
  contact();
  for (const peer of [host, guest, witness]) {
    assert.equal(peer.game.playerProjectiles.length, 1);
    const [shot] = peer.game.playerProjectiles;
    assert.equal(shot.visualOnly, peer !== host);
    assert.equal(shot.life, host.game.playerProjectiles[0].life);
    assert.equal(shot.speed, host.game.playerProjectiles[0].speed);
    assert.equal(shot.attack.technique, "draw");
  }
  const [shot] = host.game.playerProjectiles;
  assert.equal(shot.attack.sourceId, "guest");
  assert.equal(shot.attack.technique, "draw");
  assert.equal(remote.pendingAttack, null);
  assert.ok(Math.abs(shot.velocity.y / shot.speed - Math.sin(.125)) < 1e-6);
  assert.ok(shot.netId);
  fly(.5);
  assert.equal(high.health, 500);
  fly(.5);
  assert.equal(near.health, 500);
  assert.ok(high.health < 500);
  assert.equal(shot.resourcesDisposed, true);
  assert.match(guest.notices[0], /Full draw/);
  assert.equal(guest.confirmations.length, 1);
  assert.equal(host.confirmations.length, 0);
});

test("handheld look uses the full first-person pitch range and fires along the centered sight", () => {
  const guest = peer("guest", "ranger", [], false, true);
  guest.game.cameraPitch = 0;
  guest.turnCamera(0, -2);
  assert.equal(guest.game.cameraPitch, .61);
  guest.firstPersonMode.checked = true;
  for (const [dy, pitch] of [[-2, 1], [3, -1.15]]) {
    guest.turnCamera(.25, dy);
    guest.captureRangedAim();
    assert.equal(guest.player.attackFirstPerson, true);
    assert.equal(guest.player.attackAimYaw, guest.game.cameraYaw);
    assert.equal(guest.player.attackAimPitch, pitch);
    // No dead travel when reversing a swipe at the edge of the view.
    guest.turnCamera(0, -Math.sign(dy) * .1);
    assert.ok(Math.abs(guest.firstPersonPitch() - pitch - Math.sign(dy) * .1) < 1e-8);
  }
  guest.player.passage = { kind: "arrival" };
  assert.equal(guest.firstPersonActive(), false);
  guest.player.passage = null;
  assert.equal(guest.firstPersonActive(), true);
});

test("first-person shots keep the close-range sight line on every peer through a camera change", () => {
  for (const action of ["arrow", "pierce", "heartseeker", "lightning", "frostbind"]) {
    const spell = action === "lightning" || action === "frostbind";
    const { host, guest, witness, windup, contact, enemy, fly } = room(spell ? "wizard" : "ranger", spell);
    guest.firstPersonMode.checked = true;
    guest.game.cameraYaw = .83;
    guest.game.cameraPitch = -.33 - SIGHT_OFFSET;
    placeEyes(guest.camera, guest.player.group.position, guest.game.cameraYaw, guest.firstPersonPitch());
    const ray = guest.camera.getWorldDirection(v());
    const target = enemy(ray.x * 1.5, ray.z * 1.5);
    if (action === "arrow" || action === "lightning") windup();
    else {
      guest.captureRangedAim();
      windup(action);
    }
    guest.firstPersonMode.checked = false;
    guest.game.cameraYaw = guest.game.cameraPitch = 0;
    guest.releaseAttack(guest.localAttack(action), guest.player.position, 0);
    contact();
    const muzzle = guest.camera.position.clone().addScaledVector(ray, spell ? .72 : .62);
    for (const peer of [host, guest, witness]) {
      const [shot] = peer.game.playerProjectiles;
      assert.ok(shot.group.position.distanceTo(muzzle) < 1e-6, action);
      assert.ok(shot.velocity.clone().normalize().distanceTo(ray) < 1e-6, action);
    }
    fly(.1);
    assert.ok(target.health < 500, action);
  }
});

test("a wall between the eye and the muzzle blocks first-person shots on every peer", () => {
  const { host, guest, witness, windup, contact } = room("ranger");
  for (const peer of [host, guest, witness]) peer.game.wallBetween = (a,b) => a.z > -.3 && b.z < -.3;
  guest.firstPersonMode.checked = true;
  guest.game.cameraPitch = -SIGHT_OFFSET;
  windup();
  guest.releaseAttack(guest.localAttack("arrow"), guest.player.position, 0);
  contact();
  for (const peer of [host, guest, witness]) assert.equal(peer.game.playerProjectiles.length, 0);
});

test("piercing projectiles keep unique IDs and burn kills credit the guest only", () => {
  const { host, guest, witness, windup, contact, fly, enemy, flush } = room("ranger");
  const first = enemy(.32,-4), second = enemy(.32,-8);
  windup("pierce");
  contact();
  fly(.45);
  assert.equal(guest.confirmations.length, 2);
  assert.equal(first.burnSourceId, "guest");
  assert.equal(second.burnSourceId, "guest");
  assert.equal(host.game.playerProjectiles[0].hitIds.size, 2);
  second.health = 1;
  host.updateEnemyBurn(second, second.burnTickInterval);
  flush();
  assert.equal(host.game.kills, 1);
  assert.equal(guest.xp.length, 1);
  assert.deepEqual([host.xp, witness.xp], [[],[]]);
  windup("arrow");
  contact();
  const [a,b] = host.game.playerProjectiles;
  assert.ok(a.netId && b.netId && a.netId !== b.netId);
  assert.equal(guest.confirmations.length, 3);
});

test("a guest wizard earns lightning and overload returns while the host only tracks the spark", () => {
  const { host, guest, enemy, windup, contact, fly } = room("wizard");
  const foe = enemy(.55,-2.9);
  windup();
  contact();
  fly(.3);
  const afterCast = 40 - guest.combatTuningFor().lightningManaCost;
  assert.equal(guest.player.mana, afterCast + 8);
  assert.equal(foe.sparkTime, combat.SPARK_TIME);
  windup("burst");
  contact();
  assert.equal(foe.sparkTime, 0);
  assert.equal(guest.player.mana, afterCast + 8 + 12);
  assert.equal(host.player.mana, 40);
  assert.match(guest.notices.at(-1), /Overload/);
});

test("a raised crest denies a guest bolt and Burst until the guard commits", () => {
  const { guest, enemy, windup, contact, fly } = room("wizard");
  const foe = enemy(.55, -2.9);
  foe.vanguard = true;
  windup();
  contact();
  fly(.3);
  const paid = 40 - guest.combatTuningFor().lightningManaCost;
  assert.match(guest.notices.at(-1), /Guarded/);
  assert.equal(foe.sparkTime || 0, 0);
  assert.equal(guest.player.mana, paid);
  windup("burst");
  contact();
  assert.match(guest.notices.at(-1), /Guarded/);
  assert.equal(guest.player.mana, paid);
  const guarded = roll => ["lightning", "burst"].reduce((sum, skill) =>
    sum + Math.round(combat.rollDamage(skill, guest.combatTuningFor(), () => roll) * .3), 0);
  assert.ok(500 - foe.health >= guarded(0) && 500 - foe.health <= guarded(.999));
  assert.equal(foe.velocity.length(), 0);
  assert.ok(!foe.stunned && !foe.openTime && !foe.followUp);
  assert.equal(combat.crestRaised(foe), true);

  foe.state = "attack";
  windup("lightning");
  contact();
  fly(.3);
  assert.equal(foe.sparkTime, combat.SPARK_TIME);
  windup("burst");
  contact();
  assert.match(guest.notices.at(-1), /Overload/);
  assert.equal(foe.sparkTime, 0);
  assert.equal(guest.player.mana, paid + 8 + 12);
  assert.equal(foe.stunned, .4);
  assert.equal(foe.openTime, foe.stunned);
  // The next bolt cannot land until Burst finishes and the bolt is released.
  const earliest = .58 * (1 - contactBeat.burst) + .46 * contactBeat.lightning;
  combat.tickEnemyCombat(foe, earliest);
  foe.stunned = Math.max(0, foe.stunned - earliest);
  assert.equal(combat.crestRaised(foe), true);
  windup("lightning");
  contact();
  fly(.3);
  assert.match(guest.notices.at(-1), /Guarded/);
  assert.equal(foe.sparkTime, 0);
});

test("flanking still earns a mark and advanced spells can break the returning shield", () => {
  for (const skill of ["frostbind", "stormcrown"]) {
    const { guest, enemy, windup, contact, fly } = room("wizard");
    const foe = enemy(.55, -2.9);
    foe.vanguard = true;
    foe.yaw = Math.PI / 2;
    windup();
    contact();
    fly(.3);
    assert.equal(foe.sparkTime, combat.SPARK_TIME);
    const mana = guest.player.mana;
    foe.yaw = Math.PI;
    windup(skill);
    contact();
    fly(.3);
    assert.match(guest.notices.at(-1), /Guard break/);
    assert.equal(foe.openTime, combat.OPEN_TIME);
    assert.equal(foe.sparkTime, skill === "stormcrown" ? 0 : combat.SPARK_TIME);
    assert.equal(guest.player.mana, mana + (skill === "stormcrown" ? 12 : 0));
  }
});

test("a covered mark survives Burst and leaves its one refund for an exposed target", () => {
  const { guest, enemy, windup, contact } = room("wizard");
  const shield = enemy(0, -2), exposed = enemy(1, -2);
  shield.vanguard = true;
  shield.sparkTime = exposed.sparkTime = 1.8;
  windup("burst");
  contact();
  assert.equal(shield.sparkTime, 1.8);
  assert.ok(!shield.stunned && !shield.openTime && !shield.followUp);
  assert.equal(exposed.sparkTime, 0);
  assert.equal(exposed.stunned, .64);
  assert.equal(guest.player.mana, 52);
  assert.match(guest.notices[0], /Guarded/);
  assert.match(guest.notices[1], /Overload/);
});

test("Thunder still breaks a crest on the third strike without marking through it", () => {
  const { host, guest, enemy, windup, contact, fly } = room("wizard", true);
  host.ring.sigils = ["echo"];
  host.ring.strikes.set("guest", 2);
  const foe = enemy(.55, -2.9);
  foe.vanguard = true;
  windup();
  contact();
  fly(.3);
  assert.match(guest.notices.at(-1), /Guard break/);
  assert.ok(foe.stunned && foe.openTime && !foe.sparkTime);
  assert.equal(guest.player.mana, 40 - guest.combatTuningFor().lightningManaCost);
});

test("front guard, break and punish replicate in order to a guest", () => {
  const { guest, enemy, windup, contact } = room("knight");
  const foe = enemy(0,-1.8);
  foe.vanguard = true;
  for (const [action, expected] of [["slash", /Guarded/], ["bash", /Guard break/], ["slash", /Punish/]]) {
    windup(action);
    contact();
    assert.match(guest.notices.at(-1), expected);
  }
  assert.equal(foe.openTime, 0);
});

test("halberd windups cannot land in the next wave or refund its vigor", () => {
  const { host, guest, enemy, windup, contact } = room("sentinel", true);
  const foe = enemy(0,-3.3);
  windup();
  host.ring.wave++;
  contact();
  assert.equal(foe.health, 500);
  assert.equal(guest.player.mana, 40);
  guest.ring.wave++;
  windup("thrust");
  contact();
  assert.equal(guest.player.mana, 46);
  assert.equal(host.ring.strikes.get("guest"), 1);
  assert.match(guest.notices.at(-1), /Long reach/);
});

test("pending contact is cancelled when a guest mounts or leaves the wave", () => {
  for (const mounts of [true, false]) {
    const { host, guest, enemy, windup, contact } = room("knight", !mounts);
    const foe = enemy(0,-2);
    const remote = windup();
    if (mounts) remote.mounted = true;
    else host.ring.participants = ["host"];
    contact();
    assert.equal(foe.health, 500);
    assert.equal(guest.player.guard, 15);
  }
});

test("old hit confirmations do not grant vigor to a new wave", () => {
  const { guest, enemy, windup, contact } = room("sentinel", true);
  const foe = enemy(0,-3.3);
  windup();
  guest.ring.wave++;
  contact();
  assert.ok(foe.health < 500);
  assert.equal(guest.player.mana, 40);
  assert.equal(guest.confirmations.length, 0);
});

test("the host measures a guest arrow from release, even if the archer moves before impact", () => {
  const { host, guest, windup, contact, fly, enemy } = room("ranger", true);
  const foe = enemy(.32,-21);
  host.ring.sigils = ["star"];
  windup(undefined, .35);
  contact();
  const shot = host.game.playerProjectiles[0];
  host.online.remotePlayers.get("guest").targetPosition.z = -20;
  fly(.8);
  const expected = combat.resolveStrike({}, { ...shot.attack }, 21, shot.damage);
  assert.equal(500 - foe.health, Math.round(expected.damage * 1.65));
  assert.equal(guest.player.mana, 40 - guest.combatTuningFor().arrowFocusCost + 3);
});

test("a weak guest bolt cannot charge or spend the next Thunder proc", () => {
  const { host, guest, windup, contact, fly, enemy } = room("wizard", true);
  const foe = enemy(.55,-4);
  guest.player.mana = 0;
  host.ring.sigils = ["echo"];
  host.ring.strikes.set("guest", 2);
  windup();
  contact();
  const shot = host.game.playerProjectiles[0];
  assert.equal(shot.turnRate, 0);
  fly(.4);
  assert.equal(500 - foe.health, Math.round(shot.damage * .4));
  assert.equal(host.ring.strikes.get("guest"), 2);
  assert.ok(!foe.sparkTime);
  assert.equal(guest.player.mana, 0);
});

test("an outdoor guest assist gives full XP, active quests and one confirmation per kill", () => {
  const { host, guest, witness, enemy, windup, contact, flush, queue } = room("knight");
  const spider = enemy(0, -2);
  spider.type = "spider";
  spider.xpMul = 1.6;
  guest.quests.spiders.state = "available";
  host.upsertRemotePlayer(witness.serializePlayerState());
  windup();
  contact();
  windup("bash");
  contact();
  host.damageEnemy(spider, spider.health, v(), 0, "host");
  const grant = queue.map(packet => JSON.parse(packet)).find(packet => packet.kind === "enemyReward");
  assert.equal(grant.targetId, "guest");
  assert.equal(grant.assist, true);
  assert.ok(grant.claimId);
  flush();
  guest.handleOnlineMessage(grant);
  assert.equal(host.game.kills, 1);
  assert.equal(spider.recentHits, null);
  assert.deepEqual(host.xp, [16]);
  assert.deepEqual(guest.xp, [16]);
  assert.deepEqual(host.drops,[{x:0,z:-2,value:1}]);
  assert.deepEqual(guest.drops,host.drops);
  assert.deepEqual(witness.drops,[]);
  assert.deepEqual(witness.xp, []);
  assert.equal(host.quests.spiders.progress, 1);
  assert.equal(guest.quests.spiders.progress, 0);
  assert.equal(guest.quests.raiders.progress, 1);
  assert.equal(witness.quests.raiders.progress, 0);
  assert.match(guest.notices.at(-1), /Assist.*\+16 XP/);
});

test("wild dragon assists earn a single ember only for players who have rescued an egg", () => {
  const {host,guest,enemy,windup,contact,flush} = room("knight");
  host.quests.skyDrake = {state:"active",progress:0,target:5};
  guest.quests.skyDrake = {state:"active",progress:1,target:5};
  const foe = enemy(0,-2);
  foe.type = "dragon";
  windup();
  contact();
  host.damageEnemy(foe,foe.health,v(),0,"host");
  flush();
  assert.equal(host.quests.skyDrake.progress,0);
  assert.equal(guest.quests.skyDrake.progress,2);
  assert.equal(guest.quests.skyDrake.objective,drakeTrials[2].objective);
  const kill = extra => guest.grantExplorationKill(60,host.explorationProgressForEnemy({type:"dragon",...extra}),false,0,0);
  kill({});
  assert.equal(guest.quests.skyDrake.progress,2);
  guest.quests.skyDrake.progress=1;
  kill({delveId:"rimehorn"});
  kill({activityId:"arena"});
  assert.equal(guest.quests.skyDrake.progress,1);
});

test("a guest burn finisher shares credit with the host and another guest", () => {
  const { host, guest, witness, windup, contact, fly, enemy, flush } = room("ranger");
  const foe = enemy(.32, -8);
  host.upsertRemotePlayer(witness.serializePlayerState());
  windup("pierce");
  contact();
  fly(.45);
  host.damageEnemy(foe, 2, v(), 0, "host");
  host.damageEnemy(foe, 2, v(), 0, "witness");
  foe.health = 1;
  host.updateEnemyBurn(foe, foe.burnTickInterval);
  flush();
  for (const actor of [host, guest, witness]) {
    assert.deepEqual(actor.xp, [12]);
    assert.deepEqual(actor.drops,[{x:.32,z:-8,value:1}]);
    assert.equal(actor.quests.raiders.progress, 1);
  }
  assert.match(host.notices.at(-1), /Assist/);
  assert.match(witness.notices.at(-1), /Assist/);
  assert.ok(!guest.notices.some(text => text.includes("Assist")));
});

test("assists require recent damage to this enemy by a live player still in reach", () => {
  for (const reason of ["reset", "distant", "expired", "dead", "rejoined", "zero", "other foe"]) {
    const { host, guest, enemy, flush } = room("ranger");
    const foe = enemy(0, -3);
    host.upsertRemotePlayer(guest.serializePlayerState());
    const remote = host.online.remotePlayers.get("guest");
    host.damageEnemy(reason === "other foe" ? enemy(0,-2) : foe, reason === "zero" ? 0 : 1, v(), 0, "guest");
    if (reason === "reset") host.resetAbandonedEnemyCombat(foe);
    if (reason === "distant") remote.targetPosition.x = 120;
    if (reason === "expired") host.clock.elapsedTime += 11;
    if (reason === "dead") remote.health = 0;
    if (reason === "rejoined") {
      host.online.remotePlayers.delete("guest");
      host.upsertRemotePlayer(guest.serializePlayerState());
    }
    host.damageEnemy(foe, foe.health, v(), 0, "host");
    flush();
    assert.deepEqual(guest.xp, [], reason);
    assert.deepEqual(host.xp, [12], reason);
  }
});

test("outdoor reward packets are host-only, scoped to play and bounded against duplicates", () => {
  const { host, guest } = room("knight");
  const trial = room("knight", true);
  const grant = { kind: "enemyReward", targetId: "guest", id: "host", xp: 12,
    progress: ["raiders"], claimId: "e1", assist: true };
  host.handleOnlineMessage({ ...grant, id: "guest", targetId: "host" });
  guest.handleOnlineMessage({ ...grant, id: "witness" });
  trial.guest.handleOnlineMessage(grant);
  guest.game.state = "menu";
  guest.handleOnlineMessage(grant);
  assert.deepEqual([host.xp, guest.xp, trial.guest.xp], [[], [], []]);
  guest.game.state = "playing";
  for (let i = 1; i <= 150; i++) {
    const packet = { ...grant, claimId: "e" + i };
    guest.handleOnlineMessage(packet);
    guest.handleOnlineMessage(packet);
  }
  assert.equal(guest.xp.length, 150);
  assert.equal(guest.drops.length,150);
  assert.deepEqual(guest.drops[0],{x:0,z:0,value:1});
  assert.equal(guest.online.enemyRewardClaims.size, 128);
});

test("an impact changes the right monster before the next frame, exactly once", () => {
  const { host, guest, witness, enemy, queue, flush } = room("knight");
  const foe = enemy(0, -1.5);
  const onGuest = { ...foe, group: { visible: true } };
  guest.game.enemies.push({ ...foe, netId: "another" }, onGuest);
  witness.game.enemies.push({ ...foe, group: { visible: true } });
  foe.state = "attack";
  onGuest.state = "attack";
  host.damageEnemy(foe, 20, v(0,0,-1), .4, "host", host.localAttack("slash"));
  const packet = JSON.parse(queue[0]);
  assert.equal(packet.effect.enemyId, foe.netId);
  guest.handleOnlineMessage({ ...packet, id: "witness" });
  assert.equal(onGuest.health, 500);
  flush();
  assert.equal(onGuest.health, foe.health);
  assert.equal(onGuest.openTime, foe.openTime);
  assert.equal(onGuest.state, "chase");
  assert.equal(guest.game.enemies[0].health, 500);
  assert.equal(onGuest.allyHitUntil, guest.clock.elapsedTime + 3);
  assert.equal(witness.game.enemies[0].health, foe.health);
  host.damageEnemy(foe, 1000, v(0,0,-1), 0, "guest");
  const kill = JSON.parse(queue[0]);
  flush();
  guest.handleOnlineMessage(kill);
  assert.equal(onGuest.dead, true);
  assert.equal(onGuest.group.visible, false);
  assert.equal(witness.game.enemies[0].dead, true);
  assert.deepEqual(guest.confirmations, [true]);
});

test("a drawn guest arrow and host follow-up restore both pools once across impact replays", () => {
  for (const trial of [false, true]) {
    const { host, guest, witness, enemy, queue, flush, windup, contact, fly } = room("ranger", trial);
    const foe = enemy(.32, -2);
    const remote = { ...foe };
    guest.game.enemies.push(remote);
    windup();
    contact();
    fly(.3);
    assert.equal(foe.followUp.id, "guest");
    assert.deepEqual(remote.followUp, { id: "guest", time: combat.FOLLOW_TIME });
    const before = foe.health;
    host.damageEnemy(foe, 20, v(), 0, "host", host.localAttack("slash"));
    assert.equal(foe.health, before - 20);
    assert.equal(foe.followUp, null);
    const packet = JSON.parse(queue[0]);
    assert.equal(packet.effect.reward.partner, "guest");
    assert.equal(guest.player.mana, 40, "wait for the host");
    guest.handleOnlineMessage({ ...packet, id: "witness" });
    assert.equal(guest.player.mana, 40);
    flush();
    guest.handleOnlineMessage(packet);
    guest.online.events.incoming({ kind: "state", id: "host", recent: [packet] });
    assert.equal(remote.followUp, null);
    assert.equal(host.player.guard, 15 + rpg.defaultCombatTuning.guardOnSlashHit + combat.FOLLOW_GAIN);
    assert.equal(guest.player.mana, 40 + combat.FOLLOW_GAIN);
    assert.match(guest.notices.at(-1), /Teamwork.*Focus/);
    assert.match(host.notices.at(-1), /Teamwork.*Guard/);
    assert.equal(witness.player.guard, 15);
    assert.equal(witness.notices.length, 0);
    assert.deepEqual(guest.confirmations, [false], "a teammate's strike is not a second personal hit");
  }
});

test("two guests can follow up without the host receiving a reward, even on the killing blow", () => {
  const { host, guest, witness, enemy, flush, windup, contact } = room("sentinel");
  const foe = enemy(0, -3);
  host.upsertRemotePlayer(witness.serializePlayerState());
  windup();
  contact();
  assert.equal(foe.followUp.id, "guest");
  guest.player.mana = guest.player.maxMana - 1;
  host.damageEnemy(foe, foe.health, v(), 0, "witness", witness.localAttack("slash"));
  flush();
  assert.equal(foe.dead, true);
  assert.equal(guest.player.mana, guest.player.maxMana);
  assert.equal(host.player.guard, 15);
  assert.equal(witness.player.guard, 15 + rpg.defaultCombatTuning.guardOnSlashHit + combat.FOLLOW_GAIN);
  assert.deepEqual(witness.confirmations, [true]);
});

test("interrupts invite a partner but burns, weak shots, guarded hits and the opener cannot claim", () => {
  const { host, guest, enemy, flush } = room("wizard");
  const foe = enemy(0, -2);
  host.upsertRemotePlayer(guest.serializePlayerState());
  foe.state = "attack";
  host.damageEnemy(foe, 12, v(), .4, "host", host.localAttack("bash"));
  assert.equal(foe.followUp.id, "host");
  combat.tickEnemyCombat(foe, .5);
  host.damageEnemy(foe, 8, v(), 0, "guest");
  host.damageEnemy(foe, 20, v(), 0, "guest", { ...guest.localAttack("lightning"), technique: "spent" });
  host.damageEnemy(foe, 12, v(), 0, "host", { ...host.localAttack("slash"), technique: "riposte" });
  foe.openTime = foe.stunned = 0;
  foe.vanguard = true;
  host.damageEnemy(foe, 20, v(0,0,-1), 0, "guest", guest.localAttack("burst"));
  assert.equal(foe.followUp.time, combat.FOLLOW_TIME - .5, "no refresh");
  flush();
  assert.equal(guest.player.mana, 40);
  host.damageEnemy(foe, 20, v(0,0,1), 0, "guest", guest.localAttack("burst"));
  flush();
  assert.equal(guest.player.mana, 40 + combat.FOLLOW_GAIN);
  assert.equal(foe.followUp, null);
});

test("one cleave cannot collect several Overload follow-ups or refresh a consumed window", () => {
  const { host, guest, enemy, flush } = room("wizard");
  host.upsertRemotePlayer(guest.serializePlayerState());
  const foes = [enemy(.4, -1.7), enemy(-.4, -1.7)];
  const attack = guest.localAttack("burst");
  for (const foe of foes) {
    foe.sparkTime = 2;
    host.damageEnemy(foe, 20, v(), 0, "guest", attack);
    assert.equal(foe.followUp.id, "guest");
  }
  host.releaseAttack(host.localAttack("slash"), host.player.position, 0);
  flush();
  assert.equal(guest.player.mana, 40 + 12 + combat.FOLLOW_GAIN);
  assert.equal(host.player.guard, 15 + rpg.defaultCombatTuning.guardOnSlashHit + combat.FOLLOW_GAIN);
  assert.equal(foes.filter(foe => foe.followUp).length, 1);
});

test("a follow-up expires and cannot cross a reset, a reconnect, death or a trial boundary", () => {
  for (const reason of ["expired", "reset", "rejoin", "dead", "outside", "solo"]) {
    const { host, guest, enemy, flush } = room("knight", reason === "outside");
    const foe = enemy(0, -2);
    if (reason !== "solo") host.upsertRemotePlayer(guest.serializePlayerState());
    const id = reason === "solo" ? "host" : "guest";
    host.damageEnemy(foe, 20, v(), 0, id, { ...host.localAttack("slash"), technique: "riposte" });
    assert.equal(!!foe.followUp, reason !== "solo");
    if (reason === "expired") combat.tickEnemyCombat(foe, combat.FOLLOW_TIME);
    if (reason === "reset") host.resetAbandonedEnemyCombat(foe);
    if (reason === "dead") host.online.remotePlayers.get("guest").health = 0;
    if (reason === "rejoin") {
      host.online.remotePlayers.delete("guest");
      host.upsertRemotePlayer(guest.serializePlayerState());
    }
    if (reason === "outside") host.ring.participants = ["host"];
    const before = host.player.guard;
    host.damageEnemy(foe, 12, v(), 0, "host", host.localAttack("bash"));
    flush();
    assert.equal(host.player.guard, before, reason);
    assert.ok(!host.notices.some(x => x.includes("Teamwork")), reason);
    assert.ok(!guest.notices.some(x => x.includes("Teamwork")), reason);
  }
});

test("guest contact compensates for transit without releasing twice or hitting early", () => {
  const { guest, host, enemy, tick, flush } = room("knight");
  const foe = enemy(0, -1.7);
  guest.online.viewDelaySeconds = .08;
  guest.player.velocity = v(4,0,-3);
  guest.startAttack();
  flush();
  const remote = host.online.remotePlayers.get("guest");
  assert.equal(remote.worldWire, 1);
  assert.deepEqual(remote.networkVelocity, guest.player.velocity);
  assert.equal(remote.networkAge, .08);
  const when = contactBeat.slash * remote.actionAnimDuration - .08;
  tick(when - .001);
  assert.equal(foe.health, 500);
  tick(.002);
  assert.ok(foe.health < 500);
  const hp = foe.health;
  tick(.5);
  assert.equal(foe.health, hp);
  assert.deepEqual(guest.confirmations, [false]);
});

test("missed guest action and host kill recover once on later movement updates", () => {
  const { host, guest, enemy, queue, tick, flush } = room("knight");
  const target = enemy(0, -1.5);
  target.health = 1;
  guest.game.enemies.push({ ...target, group: { visible: true } });
  const frame = peer => peer.sendOnlineMessage({ kind: "state", state: peer.serializePlayerState() });
  guest.startAttack();
  frame(guest);
  queue.length = 0; // Lose both the attack and its first recovery frame.
  frame(guest);
  flush();
  assert.equal(host.online.remotePlayers.get("guest").actionAnim, "slash");
  // The host now owns contact. Lose the whole group of original responses.
  host.updateRemoteActionPose(host.online.remotePlayers.get("guest"), .16);
  assert.equal(target.dead, true);
  queue.length = 0;
  frame(host);
  frame(host);
  flush();
  assert.equal(guest.game.enemies[0].dead, true);
  assert.deepEqual(guest.confirmations, [true]);
  assert.equal(guest.xp.length, 1);
  assert.equal(guest.quests.raiders.progress, 1);
  frame(guest);
  assert.equal(JSON.parse(queue[0]).recent, undefined);
});

test("recovery expires and cannot change senders or replay room controls", () => {
  const seen = [];
  let time = 0;
  const delivery = roomEvents(m => seen.push(m), () => time);
  const replay = delivery.outgoing({ kind: "action", id: "someone", action: "bash" });
  time = 900;
  assert.deepEqual(delivery.outgoing({ kind: "world" }), { kind: "world" });
  delivery.incoming({ kind: "state", id: "guest", recent: [
    { eventKey: "bad", kind: "roomClosed" }, replay, replay, null
  ] });
  assert.deepEqual(seen.map(m => [m.id, m.kind]), [["guest", "action"], ["guest", "state"]]);
});

test("a joiner's visible arrow stops at a body without guessing damage or confirming a hit", () => {
  const { guest, enemy } = room("ranger");
  const target = { ...enemy(.32, -4) };
  guest.game.enemies.push(target);
  guest.startAttack();
  combat.advanceDraw(guest.player, .6, true, false);
  guest.releaseBow();
  guest.releaseAttack(guest.localAttack("arrow"), guest.player.position, 0);
  const [arrow] = guest.game.playerProjectiles;
  assert.equal(arrow.visualOnly, true);
  for (let i = 0; i < 20; i++) guest.updatePlayerProjectiles(1/60);
  assert.equal(guest.game.playerProjectiles.length, 0);
  assert.equal(arrow.resourcesDisposed, true);
  assert.equal(target.health, 500);
  assert.deepEqual(guest.confirmations, []);
});

test("a guest arc can finish a second foe and drops its crowns once, without another sigil strike",()=>{
  for (const trial of [false,true]) {
    const {host, guest, witness, enemy, windup, contact} = room("knight",trial);
    guest.player.weapon = "knight_storm";
    const target=enemy(0,-2), second=enemy(3,-2), third=enemy(4,-2);
    second.health=10;
    windup();
    contact();
    assert.ok(target.health<500);
    assert.equal(second.dead,true);
    assert.equal(third.health,500);
    for (const peer of [host,guest,witness]) {
      assert.deepEqual(peer.effects.map(e=>e[0]),["storm"]);
      assert.equal(peer.effects[0][2].x,3);
    }
    assert.equal(host.game.kills,1);
    assert.equal(guest.player.guard,21);
    assert.deepEqual(host.drops,[]);
    if (trial) assert.equal(host.ring.strikes.get("guest"),1);
    assert.deepEqual(guest.drops,trial ? [] : [{x:3,z:-2,value:1}]);
  }
});

test("guest Dawn healing is personal, capped and consumed once on a target",()=>{
  const {host,guest,enemy,windup,contact,flush}=room("ranger");
  guest.player.weapon="ranger_dawn";
  guest.player.health=57;
  const target=enemy(.32,-5);
  windup();contact();
  guest.player.weapon="ranger_storm";
  host.updatePlayerProjectiles(.16);
  host.updatePlayerProjectiles(.04);
  flush();
  assert.equal(guest.player.health,60);
  assert.equal(host.effects[0][0],"dawn");
  guest.player.health=40;
  guest.player.weapon="ranger_dawn";
  const shot={...guest.localAttack("arrow"),technique:"draw"};
  host.damageEnemy(target,10,v(0,0,-1),0,"guest",shot);
  flush();
  assert.equal(guest.player.health,40);
  assert.equal(guest.effects.length,1);
});

test("a remote kit cannot activate another class's action or an ability below its unlock level",()=>{
  const {host,guest,enemy}=room("knight");
  const state = {...guest.serializePlayerState(),level:1,weaponId:"knight_void"};
  const target=enemy(0,-1.8);
  host.upsertRemotePlayer(state);
  for (const action of ["lightning","thrust","parting","bash"]) {
    host.applyRemoteAction(action,state,{damageEnemies:true});
    const remote=host.online.remotePlayers.get("guest");
    assert.ok(!remote.pendingAttack && !remote.actionAnim);
    assert.equal(target.health,500);
  }
});

test("a buffered guest Burst cannot erase a bolt delivered in the same network frame",()=>{
  const {host,guest,witness,enemy,tick,fly,flush}=room("wizard");
  const target=enemy(.55,-2.2);
  guest.player.weapon="wizard_dawn";
  guest.player.health=42;
  guest.sendOnlineAction("lightning");
  guest.sendOnlineAction("burst");
  flush();
  assert.equal(host.game.playerProjectiles.length,1);
  assert.equal(witness.game.playerProjectiles.length,1);
  fly(.15);
  assert.ok(target.sparkTime>0);
  tick(.24);
  assert.equal(target.sparkTime,0);
  assert.equal(guest.player.health,48);
  assert.equal(guest.confirmations.length,2);
  assert.equal(host.effects.length,1);
});

test("a guest sees their own combo timer and clearing it costs a real follow-up",()=>{
  const {guest,enemy,windup,contact}=room("sentinel");
  const target=enemy(0,-2);
  const visible={...target};
  guest.game.enemies.push(visible);
  guest.player.weapon="sentinel_thorn";
  windup("shove");contact();
  assert.equal(visible.combos.get("guest").time,3);
  windup("thrust");contact();
  assert.equal(visible.combos.size,0);
  assert.match(guest.notices.at(-1),/Thorns/);
});

test("a guest's nock, release strength and resulting hit agree across the room", () => {
  for (const kind of ["arrow", "pierce", "heartseeker"]) {
    const damage = [];
    for (const [hold, moving] of [[.14, false], [.43, false], [1, true], [1, false]]) {
      const { guest, host, witness, contact, fly, enemy, flush } = room("ranger", true);
      if (kind === "arrow") guest.player.level = 1;
      const target = enemy(.32, -6);
      guest.player.velocity = v(moving ? 4 : 0, 0, 0);
      combat.beginDraw(guest.player, kind);
      combat.advanceDraw(guest.player, hold, true, moving);
      const power = guest.player.draw.power;
      guest.sendOnlineMessage({kind:"state", state:guest.serializePlayerState()});
      flush();
      assert.equal(host.game.playerProjectiles.length, 0);
      const remote = host.online.remotePlayers.get("guest");
      assert.equal(remote.draw.kind, kind);
      assert.ok(Math.abs(remote.draw.power - power) < .001);
      guest.releaseBow();
      guest.releaseAttack(guest.localAttack(kind), guest.player.position, 0);
      flush();
      contact();
      for (const peer of [host,guest,witness]) {
        assert.equal(peer.game.playerProjectiles.length, 1);
        const projectile = peer.game.playerProjectiles[0];
        assert.equal(projectile.attack.shotPower, power);
        assert.equal(projectile.speed, host.game.playerProjectiles[0].speed);
      }
      fly(.35);
      damage.push(500 - target.health);
    }
    assert.ok(damage[0] < damage[1] && damage[1] < damage[2] && damage[2] < damage[3], kind + " " + damage);
    if (kind === "arrow") assert.deepEqual(damage, [4, 12, 23, 37]);
    else if (kind === "pierce") assert.equal(damage[3] - damage[2], 17);
    else assert.ok(damage[3] - damage[2] <= 2);
  }
});

test("the host resolves training from the attacking guest's level", () => {
  for (const [level, refund] of [[4, 7], [5, 9]]) {
    const {guest, host, enemy, windup, contact} = room("knight");
    host.player.level = level === 4 ? 30 : 1;
    guest.player.level = level;
    guest.player.weapon = "knight_roadwarden_blade";
    enemy(0, -2);
    windup();
    contact();
    assert.equal(guest.player.guard, 15 + refund);
  }
});

function roadside() {
  const party = room("knight");
  const {host, enemy} = party;
  // Road centred on world z=0, with the valley origin offset on both axes.
  Object.assign(host.game.exploration, {
    origin: v(100,0,50),
    roads: [{fromX:-110, toX:-90, fromZ:-50, toZ:-50, width:4}],
    roadJunctions: [{x:-100, z:-50, radius:2.6}]
  });
  const foe = Object.assign(enemy(0,-6), {state:"patrol", speed:3, awareness:14, cooldown:2, stunned:0, patrolTarget:v(4,7,-6)});
  const step = () => host.updateExplorationEnemies(1/60);
  return {...party, foe, step};
}

function churchyard() {
  const party = roadside();
  // The home revival point is at world (0,0), facing a road 10.5 m away.
  const world = Object.assign(party.host.game.exploration, {
    origin:v(0,0,29.5), spawn:v(), villages:[], colliders:[], roadJunctions:[],
    roads:[{fromX:-16,toX:16,fromZ:-40,toZ:-40,width:4}]
  });
  world.churchyards = buildChurchyards(new THREE.Group(), {
    world, ground:()=>0, blocked:()=>false, collider:()=>{}
  });
  return party;
}

test("a churchyard and its path allow recovery, but re-entry does not stop a chase", () => {
  const {host, foe, step} = churchyard();
  host.online.connected = false;
  host.online.role = null;
  const pos = host.player.position;
  for (const z of [0, -4, -6, -8, -10.5]) {
    pos.z = z;
    step();
    assert.equal(foe.state, "patrol");
    assert.equal(host.playerHasNearbyCombatThreat(), false);
  }
  pos.set(6,0,0);
  step();
  assert.equal(foe.state, "chase");
  pos.set(0,0,0);
  step();
  assert.equal(foe.targetId, "host");
  assert.equal(host.playerHasNearbyCombatThreat(), true);
});

test("a patrol ignores a sheltered guest until that guest attacks", () => {
  const {host, guest, foe, step, windup, contact} = churchyard();
  host.player.position.x = 60;
  foe.position.z = -1.8;
  host.upsertRemotePlayer(guest.serializePlayerState());
  step();
  assert.equal(foe.state, "patrol");
  windup();
  contact();
  step();
  assert.equal(foe.state, "chase");
  assert.equal(foe.targetId, "guest");
});

test("roads and junctions prevent new encounters but do not cancel pursuit or change the leash", () => {
  const {host, foe, step} = roadside();
  const pos = host.player.position;
  step();
  assert.equal(foe.state, "patrol");
  assert.ok(foe.velocity.x > 0);
  assert.equal(host.playerHasNearbyCombatThreat(), false);
  pos.z = -2.5;
  step();
  assert.equal(foe.state, "patrol");
  pos.z = -3;
  step();
  assert.equal(foe.state, "chase");
  pos.z = 0;
  step();
  assert.equal(foe.targetId, "host");
  assert.equal(foe.state, "chase");
  assert.equal(host.playerHasNearbyCombatThreat(), true);
  pos.x = 60;
  step();
  assert.equal(foe.state, "patrol");
  pos.x = 0;
  step();
  assert.equal(foe.targetId, "");
});

test("a closer road traveller cannot distract a monster from another player", () => {
  const {host, guest, foe, step} = roadside();
  guest.player.position.z = 4;
  host.upsertRemotePlayer(guest.serializePlayerState());
  step();
  assert.equal(foe.targetId, "guest");
  host.online.remotePlayers.get("guest").targetPosition.set(5,7,0);
  step();
  assert.equal(foe.targetId, "guest");
  host.online.remotePlayers.delete("guest");
  step();
  assert.equal(foe.state, "patrol");
});

test("a host or guest attacking from the road provokes the monster and its nearby ally", () => {
  for (const id of ["host", "guest"]) {
    const {host, guest, enemy, foe, step, windup, contact} = roadside();
    foe.position.z = -1.8;
    const ally = Object.assign(enemy(0,-6), {state:"patrol", speed:3, awareness:14, cooldown:2, stunned:0, patrolTarget:v(4,7,-6)});
    host.upsertRemotePlayer(guest.serializePlayerState());
    step();
    assert.equal(foe.state, "patrol");
    if (id === "guest") {
      windup();
      contact();
    } else {
      host.damageEnemy(foe, 12, v(0,0,-1), 0, id, host.localAttack("slash"));
    }
    step();
    for (const monster of [foe, ally]) {
      assert.equal(monster.state, "chase");
      assert.equal(monster.targetId, id);
      combat.tickEnemyCombat(monster, 6);
    }
    step();
    assert.equal(foe.targetId, id);
    assert.equal(ally.targetId, id);
  }
});

test("the first guest hit alerts only the closest visible patrol in the same hall", () => {
  const { host, enemy, windup, contact } = room("knight");
  const foe = enemy(0, -1.8);
  foe.delveId = "crypt";
  const patrol = (z, delveId = "crypt") => Object.assign(enemy(0, z), { state:"patrol", delveId });
  const outside = patrol(-5, "other"), hidden = patrol(-6), near = patrol(-7), far = patrol(-8);
  host.game.wallBetween = (a,b) => b === hidden.position;
  windup();
  contact();
  assert.ok(foe.health < foe.maxHealth);
  assert.equal(near.state, "chase");
  assert.equal(near.hitGrace, 5);
  for (const idle of [outside, hidden, far]) assert.equal(idle.state, "patrol");
});

test("a guest's rescued fox assists once per cooldown on the host and never earns another sigil strike", () => {
  const {host,guest,enemy,flush} = room("knight",true);
  const save = guest.progression.exploration;
  save.familiar = "amber";
  assert.equal(guest.serializePlayerState().familiarId,undefined);
  save.dungeonClears.amber = true;
  host.upsertRemotePlayer(guest.serializePlayerState());
  const actor = host.online.remotePlayers.get("guest");
  assert.equal(actor.familiarId,"amber");
  const foe = enemy(0,-3);
  const hit = () => host.damageEnemy(foe,10,v(0,0,-1),0,"guest",guest.localAttack("slash"));
  hit();
  assert.equal(foe.health,481);
  assert.equal(host.ring.strikes.get("guest"),1);
  assert.equal(actor.bondCooldown,6);
  hit();
  assert.equal(foe.health,471);
  save.dungeonClears.blackice = true;
  save.familiar = "blackice";
  host.upsertRemotePlayer(guest.serializePlayerState());
  hit();
  assert.equal(foe.health,461);
  assert.ok(!foe.chill);
  actor.bondCooldown = 0;
  hit();
  assert.equal(foe.health,445);
  assert.equal(foe.chill,2.5);
  flush();
  host.upsertRemotePlayer({...guest.serializePlayerState(),familiarId:"constructor"});
  assert.equal(actor.familiarId,"");
});

test("the local ray arcs to an engaged target only following a direct hit", () => {
  const {host,enemy} = room("knight");
  const save = host.progression.exploration;
  save.dungeonClears.undertow = true;
  save.familiar = "undertow";
  const a = enemy(0,-3), b = enemy(2,-3), idle = enemy(1,-3);
  idle.state = "patrol";
  a.hitGrace = 1; // Already fighting, so no first-hit patrol alert.
  host.damageEnemy(a,3,v(),0,"host");
  assert.equal(b.health,500);
  host.damageEnemy(a,10,v(0,0,-1),0,"host",host.localAttack("slash"));
  assert.equal(b.health,492);
  assert.equal(idle.health,500);
  assert.equal(host.player.bondCooldown,5);
});

test("a guest's flight altitude crosses the wire and the host stops targeting them until landing",()=>{
  const {guest,host}=room("knight");
  guest.game.exploration.horse={mountId:"starwhale",mounted:true,position:v(),yaw:0};
  guest.game.exploration.sky={air:{y:104.5}};
  const sync=()=>host.upsertRemotePlayer(JSON.parse(JSON.stringify(guest.serializePlayerState())));
  sync();
  const remote=host.online.remotePlayers.get("guest");
  assert.equal(remote.renderedMountId,"starwhale");
  assert.equal(remote.targetPosition.y,104.5);
  assert.equal(remote.horseTargetPosition.y,104.5);
  assert.equal(host.combatTargetById("guest"),null);
  assert.equal(guest.combatTargetById("guest"),null);
  guest.game.exploration.sky.air=null;
  sync();
  assert.equal(remote.targetPosition.y,7);
  assert.ok(host.combatTargetById("guest"));
  assert.ok(guest.combatTargetById("guest"));
});

test("guest blows resolve on the host only, and respect room rules and protected ground", () => {
  const match = room("knight");
  const { host, guest, witness, windup, contact, flush } = match;
  host.player.position.set(0, 0, -1.7);
  const strike = () => { windup("slash"); contact(); };
  strike();
  assert.equal(host.notices.some(value => value.kind === "playerDamage"), false);
  host.online.combatRules = ["friendly", 1];
  host.sendOnlineMessage({ kind: "roomCombat" });
  flush();
  assert.deepEqual(guest.online.combatRules, ["friendly", 1]);
  guest.sendOnlineMessage({ kind: "roomCombat", combatRules: ["pvp", 2] });
  flush();
  assert.deepEqual(witness.online.combatRules, ["friendly", 1]);
  host.game.exploration.villages.push({ x: 0, z: -1.7, radius: 5 });
  strike();
  assert.equal(host.notices.some(value => value.kind === "playerDamage"), false);
  host.game.exploration.villages.length = 0;
  strike();
  const hit = host.notices.find(value => value.kind === "playerDamage");
  assert.deepEqual(hit.playerCombat, { attacker: "guest", revision: 1 });
  assert.equal(hit.targetId, "host");
  assert.equal(guest.notices.some(value => value.kind === "playerDamage"), false);
});

test("the host resolves a guest's arrow against another guest once and never grants XP", () => {
  const { host, guest, witness, windup, contact, fly, flush } = room("ranger");
  host.player.position.x = 8;
  witness.player.position.z = -4;
  witness.sendOnlineMessage({ kind: "state", state: witness.serializePlayerState() });
  host.online.combatRules = ["pvp", 1];
  host.sendOnlineMessage({ kind: "roomCombat" });
  flush();
  windup();
  contact();
  fly(.5);
  const hits = witness.notices.filter(value => value.kind === "playerDamage");
  assert.equal(hits.length, 1);
  assert.deepEqual(hits[0].playerCombat, { attacker: guest.online.localId, revision: 1 });
  assert.equal(hits[0].targetId, witness.online.localId);
  assert.deepEqual(host.xp, []);
  assert.deepEqual(guest.xp, []);
});


// Simulate the guest's local run and send only the usual position frames.
function rideIn(guest,flush) {
  guest.player.velocity=v(0,0,-10);
  for (let z=mountedCombat.runDistance;z>=0;z--) {
    guest.player.position.z=z;
    mountedCombat.trackRun(guest.game.exploration.horse,guest.player.position,guest.player.velocity,true);
    guest.sendOnlineMessage({kind:"state",state:guest.serializePlayerState()});
    flush();
  }
}

test("a mounted pass only strikes the nearest foe and cannot hit a protected player",()=>{
  const {guest,host,enemy,windup,contact,flush}=room("knight");
  host.online.combatRules=["pvp",1];
  guest.game.exploration.horse={mountId:"horse",mounted:true,position:v(),yaw:0,seatHeight:1.382};
  guest.player.weapon="knight_storm";
  rideIn(guest,flush);
  const other=enemy(-2,-.6), near=enemy(.75,-.45), behind=enemy(0,2);
  const remote=windup();
  assert.equal(remote.pendingAttack.ride.id,"horse");
  assert.equal(host.roomCombatant("guest"),null);
  remote.targetPosition.z=-1.8;
  contact();
  assert.equal(near.health,470);
  assert.equal(other.health,500);
  assert.equal(host.effects.length,0,"Thunderedge stays sheathed during a ram");
  assert.equal(behind.health,500);
  assert.equal(near.stunned,.44);
  assert.ok(!other.stunned);
  assert.equal(guest.confirmations.length,1);
  assert.equal(host.notices.length,0);
});

test("every class rams along the gallop for the same damage without a weapon or resource cost",()=>{
  for (const character of ["wizard","ranger","knight","sentinel"]) {
    const {host,guest,witness,enemy,windup,contact,flush}=room(character);
    guest.game.exploration.horse={mountId:"starwhale",mounted:true,position:v(),yaw:0};
    rideIn(guest,flush);
    guest.firstPersonMode.checked=true;
    guest.game.cameraYaw=Math.PI;
    guest.player.mana=0;
    const guard=guest.player.guard;
    const foe=enemy(0,-2), rear=enemy(0,1);
    const remote=windup();
    assert.equal(guest.player.attackKind,"ram");
    assert.equal(remote.actionAnim,"ram");
    assert.equal(witness.online.remotePlayers.get("guest").actionAnim,"ram");
    assert.equal(foe.health,500);
    guest.releaseAttack(guest.localAttack("ram"),guest.player.position,Math.PI);
    contact();
    for (const peer of [guest,host,witness]) assert.equal(peer.game.playerProjectiles.length,0);
    assert.equal(foe.health,500-60);
    assert.ok(foe.openTime>0);
    assert.equal(rear.health,500);
    assert.equal(guest.player.mana,0);
    assert.equal(guest.player.guard,guard);
    assert.equal(guest.confirmations.length,1);
  }
});

test("the host applies each mount’s ram damage, effect and collision sound only on contact",()=>{
  const damage={horse:30,courser:40,stag:45,drake:50,starwhale:60};
  for (const mountId of mountIds) {
    for (const hit of [true,false]) {
      const {guest,host,witness,enemy,windup,contact,flush}=room("ranger");
      guest.game.exploration.horse={mountId,mounted:true,position:v(),yaw:0};
      rideIn(guest,flush);
      const foe=enemy(hit ? 0 : 4,-2);
      windup();
      for (const peer of [guest,host,witness]) {
        assert.ok(peer.sounds.includes("ram_"+mountId),mountId);
        assert.ok(!peer.sounds.includes("ramImpact"));
      }
      contact();
      assert.equal(foe.health,500-(hit ? damage[mountId] : 0),mountId);
      assert.equal(guest.player.mana,hit && mountId==="stag" ? 48 : 40);
      for (const peer of [guest,host,witness]) {
        assert.equal(peer.sounds.filter(s=>s==="ramImpact").length,hit?1:0,mountId);
      }
    }
  }
});

test("a mounted strike is cancelled on takeoff, a change of steed or dismount",()=>{
  for (const change of ["flight","swap","dismount"]) {
    const {guest,enemy,windup,contact,flush}=room("sentinel");
    guest.game.exploration.horse={mountId:"drake",mounted:true,position:v(),yaw:0,seatHeight:1.289,hoverLift:.85};
    rideIn(guest,flush);
    const foe=enemy(0,-2);
    const remote=windup();
    assert.ok(remote.pendingAttack.ride);
    if (change==="flight") remote.airY=35;
    if (change==="swap") remote.renderedMountId="horse";
    if (change==="dismount") remote.mounted=false;
    contact();
    assert.equal(foe.health,500);
    assert.equal(guest.confirmations.length,0);
  }
});

test("riders cannot spam primaries or slip a class skill through the room relay",()=>{
  const {guest,host,flush,enemy,windup,contact}=room("knight");
  const horse=guest.game.exploration.horse={mountId:"horse",mounted:true,position:v(),yaw:0,seatHeight:1.382};
  guest.startAttack();
  assert.ok(!guest.player.attacking);
  guest.sendOnlineAction("slash");
  flush();
  const remote=host.online.remotePlayers.get("guest");
  assert.ok(!remote.pendingAttack);
  rideIn(guest,flush);
  assert.ok(guest.abilityReadyForUse(true));
  assert.ok(!guest.abilityReadyForUse());
  guest.sendOnlineAction("sweep");
  flush();
  assert.ok(!remote.pendingAttack && remote.horse.run.fill===1);
  const foe=enemy(0,-2);
  windup();
  assert.ok(remote.pendingAttack.ride);
  assert.equal(horse.run,null);
  assert.equal(remote.horse.run,null);
  guest.sendOnlineAction("bash");
  guest.sendOnlineAction("slash");
  flush();
  contact();
  assert.ok(foe.health<500);
  assert.equal(guest.confirmations.length,1);
  guest.sendOnlineAction("slash");
  flush();
  assert.ok(!remote.pendingAttack);
  horse.mounted=false;
  assert.ok(guest.abilityReadyForUse() && guest.abilityReadyForUse(true));
});

test("a guest cannot ram on foot or fire a bow with a primed mount",()=>{
  const {guest,host,flush}=room("ranger");
  guest.sendOnlineAction("ram");
  flush();
  const remote=host.online.remotePlayers.get("guest");
  assert.ok(!remote.pendingAttack);
  const horse=guest.game.exploration.horse={mountId:"horse",mounted:true,position:v(),yaw:0};
  rideIn(guest,flush);
  guest.sendOnlineAction("arrow");
  flush();
  assert.ok(!remote.pendingAttack && remote.horse.run.fill===1);
  mountedCombat.trackRun(horse,guest.player.position,v(),true);
  guest.startAttack();
  assert.ok(!guest.player.attacking && !guest.player.draw);
});

// Run the actual landing, attack beat and remount handlers with no renderer or DOM.
const flightDeps = { ...skyIsles, ...skyTrials, mounts, islandCombat,
  flightPanel: () => ({hit: noop}), cloudArt: () => ({burst: noop}) };
const headlessFlight = new Function(...Object.keys(flightDeps),
  "return " + createSkyFlight.toString())(...Object.values(flightDeps));

function landOnRoost(peer, range) {
  const { game, player, camera } = peer;
  const world = game.exploration;
  world.radius = valleyRadius;
  const origin = world.origin.set(47, 0, -19);
  const horse = world.horse = { mountId: "drake", mounted: true, position: v(), velocity: v() };
  Object.assign(player, { velocity: v(), body: { material: {} }, hitFlash: new THREE.Mesh(),
    guardRegen: 0, manaRegen: 0, hurtTimer: 0, rollTimer: 0, castGlow: {}, burstRing: {} });
  player.group.rotation = {};
  const sky = world.sky = headlessFlight({
    parent: { position: origin }, player, ground: () => 7, safe: () => true, chimes: () => [],
    sound: noop, impact: noop, banner: noop, damage: noop, reward: noop,
    weaponHit(point, kill, reward) {
      peer.rewardStrike(kill, reward, peer.online.localId);
      peer.showStrikeCue(v(point.x, point.y, point.z).add(origin), reward);
    }
  });
  const site = sky.sites.find(s => s.plan.pack);
  const target = site.foes[0];
  player.position.set(origin.x + site.plan.x, 0, origin.z + site.plan.z);
  sky.move(0, horse, 1, false, 0);
  sky.air.y = site.plan.y;
  sky.move(0, horse, 0, false, 0);
  assert.equal(sky.air.deck, site.plan);
  assert.equal(peer.toggleHorseMount(), true);
  assert.ok(sky.air.foot && !horse.mounted && sky.combat);
  player.position.set(origin.x + target.x, 0, origin.z + target.z + range);
  peer.updatePlayer(0);
  camera.position.copy(player.group.position).add(v(0, 1.5, 0));
  camera.updateMatrixWorld();
  return { sky, target, horse, site };
}

for (const [character, action] of Object.entries({knight:"slash", sentinel:"thrust", wizard:"lightning", ranger:"arrow"})) {
  test(`a dismounted guest's ${action} kills only the roost beast at weapon contact`, () => {
    const { guest, host, witness, queue, enemy, fly } = room(character);
    const { player, game } = guest;
    const ranged = action === "lightning" || action === "arrow";
    const { sky, target, site } = landOnRoost(guest, ranged ? 7 : 2);
    const valley = enemy(player.position.x, player.position.z - 2);
    game.enemies.push(valley);
    game.wallBetween = () => true; // Valley walls below the deck must not obstruct attacks.
    if (action === "arrow") Object.assign(player, { weapon: "ranger_dawn", health: 42 });
    target.hp = 1;
    guest.startAttack();
    if (character === "ranger") {
      assert.equal(player.draw.kind, "arrow");
      assert.equal(guest.toggleHorseMount(), false);
      combat.advanceDraw(player, combat.DRAW_TIME, true, false);
      guest.releaseBow();
      assert.equal(player.shotPower, 1);
    }
    assert.equal(player.attackKind, action);
    assert.ok(player.attacking && !player.ride);
    assert.deepEqual(queue, []);
    assert.equal(guest.toggleHorseMount(), false);
    const beat = contactBeat[action] * player.attackDuration;
    guest.updatePlayer(Math.max(0, beat - player.attackTimer - .001));
    assert.equal(target.hp, 1);
    assert.equal(game.playerProjectiles.length, 0);
    guest.updatePlayer(.002);
    assert.ok(player.attackHitDone);
    if (ranged) {
      assert.equal(target.hp, 1);
      const [shot] = game.playerProjectiles;
      assert.equal(shot.type, action);
      assert.ok(!shot.visualOnly && !shot.roomCombat);
      assert.equal(shot.deck, sky.combat);
      assert.ok(Math.abs(shot.group.position.y - site.plan.y - (action === "arrow" ? 1.5 : 1.55)) < .001);
      fly(.8);
      assert.equal(shot.resourcesDisposed, true);
    }
    assert.equal(target.hp, 0);
    if (action === "arrow") assert.equal(player.health, 48, "equipped Dawn heals the archer");
    assert.deepEqual(guest.confirmations, [true]);
    assert.equal(valley.health, 500);
    assert.deepEqual(queue, []);
    for (const peer of [guest, host, witness]) {
      assert.equal(peer.game.kills, 0);
      assert.deepEqual(peer.drops, []);
      assert.deepEqual(peer.xp, []);
      assert.equal(peer.game.playerProjectiles.length, 0);
    }
  });
}

test("a host's Storm blade chains among roost beasts without a valley kill or loot", () => {
  const { host, enemy, queue } = room("knight");
  const { site, target } = landOnRoost(host, 2);
  host.player.weapon = "knight_storm";
  target.hp = 1;
  Object.assign(site.foes[1], { x: target.x, z: target.z - 4, hp: 10 });
  const below = enemy(host.player.position.x, host.player.position.z - 2);
  below.health = 1;
  host.startAttack();
  host.updatePlayer(contactBeat.slash * host.player.attackDuration + .001);
  assert.ok(site.clear);
  assert.deepEqual(host.confirmations, [true, true]);
  assert.deepEqual(host.effects.map(e => e[0]), ["storm"]);
  assert.equal(below.health, 1);
  assert.equal(host.game.kills, 0);
  assert.deepEqual(host.drops, []);
  assert.deepEqual(host.xp, []);
  assert.deepEqual(queue, []);
});

test("remounting cancels a personal bolt and restores the flying mount's attack and climb", () => {
  const { guest, fly } = room("wizard");
  const { sky, horse, target } = landOnRoost(guest, 7);
  target.z -= 5; // Keep the bolt in flight until the cast completes.
  guest.updatePlayer(0);
  guest.startAttack();
  for (let i = 0; i < 30; i++) {
    guest.updatePlayer(1/60);
    guest.updatePlayerProjectiles(1/60);
  }
  const [shot] = guest.game.playerProjectiles;
  assert.equal(shot.deck, sky.combat);
  assert.equal(guest.toggleHorseMount(), true);
  assert.ok(horse.mounted && !sky.air.foot && !sky.combat);
  fly(.8);
  assert.equal(shot.resourcesDisposed, true);
  assert.equal(target.hp, target.health);
  guest.startAttack();
  assert.ok(sky.air.buffer > 0 && !guest.player.attacking);
  const landed = sky.air.y;
  sky.move(.05, horse, 1, false, 0);
  assert.ok(sky.air.y > landed && !sky.air.deck);
});

test("the host sets difficulty on welcome and live changes, including recovery after a lost update", () => {
  const {guest, host, witness, flush, queue} = room("ranger");
  host.difficulty.choose("easy");
  queue.length = 0;
  guest.sendOnlineMessage({kind:"hello",state:guest.serializePlayerState()});
  flush();
  assert.equal(guest.difficulty.damage(20),13);
  guest.difficulty.choose("hard");
  assert.equal(queue.length,0);
  guest.sendOnlineMessage({kind:"difficulty", difficulty:["hard",300]});
  assert.ok(!JSON.parse(queue[0]).difficulty);
  flush();
  assert.equal(host.difficulty.damage(20),13);
  host.difficulty.choose("medium");
  const stale = queue.shift();
  host.sendOnlineMessage({kind:"state",state:host.serializePlayerState()});
  flush();
  assert.equal(guest.difficulty.damage(20),17);
  assert.equal(witness.difficulty.damage(20),17);
  host.difficulty.choose("hard");
  flush();
  queue.push(stale);
  flush();
  assert.equal(guest.difficulty.damage(20),20);
  assert.equal(witness.difficulty.damage(20),20);
});
