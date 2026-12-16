import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import * as combat from "../src/systems/combat.js";
import * as rpg from "../src/content/rpg.js";
import { contactBeat } from "../src/systems/heroMotion.js";
import { sigilStrike } from "../src/systems/crownring.js";
import { disposeProjectileResources } from "../src/systems/projectileResources.js";

// Give each player an isolated copy of the actual handlers. A local queue
// replaces the transport so the action, relay and hit all cross JSON.
const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
const actions = [
  "combatTargetById", "makeCylinder", "makeSphere", "makeBox", "startAttack", "localAttack", "serializePlayerState", "sendOnlineAction", "sendOnlineMessage", "encodeOnlineMessage",
  "combatKey", "netRound", "numberOrZero", "messageFromKnownHost", "handleOnlineMessage", "upsertRemotePlayer",
  "characterKey", "validEquipmentForCharacter", "sanitizedCombatProfile", "combatTuningFor", "canSimulateSharedWorld",
  "applyRemoteAction", "triggerRemoteActionPose", "updateRemoteActionPose", "endRemoteActionPose",
  "broadcastOnlineEffect", "applyOnlineEffect", "applyRemoteActionToEnemies", "releaseAttack", "damageEnemy",
  "enemyMatchesActiveCombat", "forwardFromYaw", "launchShot", "aimDirectionFromYawPitch", "nextNetworkId",
  "createArrowProjectile", "createLightningProjectile",
  "tagActiveCombatActor", "updatePlayerProjectiles", "findLightningTarget", "getEnemyAimPosition",
  "enemyBodyHeight", "projectileSegmentHitsEnemy", "removeProjectile", "igniteEnemyBurn", "updateEnemyBurn",
  "rewardStrike", "applyExplorationEnemyReward", "handleEnemyReward", "explorationRewardForEnemy",
  "explorationProgressForEnemy", "horizontalDistanceSq", "arenaListIncludes"
];
const bodies = actions.map(name => {
  const start = source.indexOf("  function " + name + "(");
  assert.ok(start >= 0, name);
  return source.slice(start, source.indexOf("\n  }", start) + 4);
}).join("\n");
const duration = source.match(/  const remoteDuration = [^;]+;/)[0];
const noop = () => {};
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const materials = new Proxy({}, { get: (obj, name) => obj[name] ||= new THREE.MeshStandardMaterial() });

function peer(id, character, queue, trial) {
  const confirmations = [], notices = [], xp = [];
  const ring = trial ? { activityId: "test", wave: 1, phase: "wave", participants: ["host", "guest"],
    strikes: new Map(), sigils: [] } : null;
  const game = {
    mode: "exploration", state: "playing", enemies: [], playerProjectiles: [], cameraYaw: 0,
    kills: 0, nextProjectileId: 1, potions: [], exploration: { origin: v(), radius: 220, arenaActivity: ring }
  };
  const player = { character, health: 60, maxHealth: 60, mana: 40, maxMana: 80, guard: 15, maxGuard: 75,
    yaw: 0, position: v(), weapon: rpg.defaultWeaponByCharacter[character], attackAimPitch: 0 };
  const online = {
    localId: id, hostId: "host", role: id === "host" ? "host" : "join", connected: true, topic: "test",
    effectSeq: 0, kickedIds: new Set(), remotePlayers: new Map(),
    client: { publish: payload => queue.push(payload) }
  };
  const env = {
    ...rpg, ...combat, sigilStrike, THREE, online, game, player, materials, contactBeat, disposeProjectileResources,
    clock: { elapsedTime: 1 }, scene: new THREE.Group(), brush: { burst: noop, scatter: noop }, up: v(0,1,0),
    burnTickDirection: v(), clamp: THREE.MathUtils.clamp, REMOTE_LAG_COMP_MAX: .35, ROADWARDEN_TACK_ID: "",
    AIM_PITCH_MIN: -1.15, AIM_PITCH_MAX: 1, questDialog: { hidden: true }, hasAbility: () => true,
    playerAimPitch: () => 0, captureRangedAim: () => { player.attackAimYaw = player.yaw; },
    equippedWeapon: () => player.weapon, getCharacterProgress: () => ({ perks: [] }), getCharacterLevel: () => 10,
    isPlayerMounted: () => false, currentMountId: noop, currentMountTackId: noop, setHorseTack: noop,
    createRemotePlayerModel: character => ({ character, modeKey: game.mode, motion: {}, group: new THREE.Group(),
      targetPosition: v(), horse: { group: new THREE.Group() }, renderedMountId: "horse" }),
    cachedPrimitiveGeometry: (type, args, factory) => factory(), addShadow: mesh => mesh,
    explorationGroundWorldY: () => ring ? 0 : 7, activeCombatActivity: () => ring,
    arenaActivityActive: () => !!ring, localPlayerInSharedActivity: () => !!ring, dungeonActivityActive: () => false,
    atBell: () => false, maybeQueueArenaLateParticipant: noop, maybeQueueDungeonLateParticipant: noop,
    currentRoomPhase: () => "playing", sanitizeRoomPhase: x => x, sendWorldSnapshot: noop,
    updateRoomRoster: noop, updateSessionMenu: noop, updateOnlineStatus: noop, playSfx: noop,
    playPositionalSfx: noop, spawnImpact: noop, updateWizardCastLight: noop, updateQuestProgress: noop,
    createHealthPotion: noop, trimPotionDrops: noop, scheduleWildsRespawn: noop, awardExplorationXp: n => xp.push(n),
    confirmHit: kill => confirmations.push(kill), showDefense: message => notices.push(message)
  };
  const api = new Function(...Object.keys(env), duration + "\n" + bodies +
    "\nreturn { " + actions.join(",") + " };")(...Object.values(env));
  return { ...api, game, online, player, ring, confirmations, notices, xp };
}

function room(character, trial = false) {
  const queue = [];
  const host = peer("host", "knight", queue, trial), guest = peer("guest", character, queue, trial);
  const witness = peer("witness", "knight", queue, trial);
  function flush() {
    while (queue.length) {
      const raw = queue.shift();
      for (const receiver of [host, guest, witness]) receiver.handleOnlineMessage(JSON.parse(raw));
    }
  }
  function enemy(x, z, height = 0) {
    const position = v(x, (trial ? 0 : 7) + height, z);
    const foe = { position, group: { position: position.clone() }, state: "chase", type: "barbarian",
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
  function windup(action) {
    if (action) guest.sendOnlineAction(action);
    else guest.startAttack();
    flush();
    const remote = host.online.remotePlayers.get("guest");
    const beat = contactBeat[remote.actionAnim] * remote.actionAnimDuration;
    tick(beat - .001);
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
  return { host, guest, witness, enemy, tick, windup, contact, fly, flush };
}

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
  assert.equal(guest.player.guard, 15 + rpg.equipmentDefs.knight_roadwarden_blade.tuning.guardOnSlashHit);
  assert.deepEqual(guest.confirmations, [false, false]);
  assert.match(guest.notices[0], /Riposte/);
  assert.equal(host.player.guard, 15);
  assert.equal(witness.confirmations.length, 0);
});

test("guest arrows use recorded pitch, flight time and owner, including a second guest's visual", () => {
  const { host, guest, witness, windup, contact, enemy, fly } = room("ranger");
  const near = enemy(2.5,-6), high = enemy(.32,-24,3);
  guest.player.attackAimPitch = .125;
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
  guest.player.drawTime = .6;
  host.ring.sigils = ["star"];
  windup();
  contact();
  const shot = host.game.playerProjectiles[0];
  host.online.remotePlayers.get("guest").targetPosition.z = -20;
  fly(.8);
  assert.equal(500 - foe.health, Math.round(Math.round(shot.damage * .5) * 1.65));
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
