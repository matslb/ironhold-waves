import { createDifficulty } from "../src/systems/difficulty.js";
import {barding} from "../src/systems/market.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { roomHealthAfterHit, receivedRoomCombat } from "../src/systems/roomCombat.js";
import { RIPOSTE_TIME, tickEnemyCombat } from "../src/systems/combat.js";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { PARRY_GUARD_GAIN, PLAYER_REGEN_DELAY } from "../src/config/gameplay.js";

const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
const names = [
  "assignFireballId", "upsertFireballSnapshot", "createFireballVisual", "fireballVariantStyle", "serializeFireballState",
  "combatKey", "combatTargets", "combatTargetById", "arenaListIncludes", "canPursueTarget", "nearestCombatTarget", "horizontalDistanceSq",
  "enemyCombatResetRadius", "enemyHasNearbyLivingCombatTarget", "enemyIsCombatEngaged",
  "resetAbandonedEnemyCombat", "maybeResetAbandonedEnemyCombat", "serializeEnemyState", "netRound",
  "applyEnemySnapshot", "advanceRemoteAttack", "applyCombatTargetDamage", "handlePlayerDamageMessage",
  "showRemoteDefense", "handleOnlineMessage", "messageFromKnownHost", "applyPlayerDamage", "forwardFromYaw"
];
const functions = names.map(name => {
  const start = source.indexOf("  function " + name + "(");
  assert.ok(start >= 0, name);
  return source.slice(start, source.indexOf("\n  }", start) + 4);
}).join("\n");
const telegraphs = source.match(/  const REMOTE_TELEGRAPH_STATES = [^;]*;/)[0];
const vector = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const noop = () => {};

// Exercise the real message dispatch and damage resolution with a JSON
// round trip between isolated host and guest. No browser or broker required.
function peer(id = "host", inRing = false) {
  const sent = [], impacts = [];
  const ring = { participants: ["host","guest"], wave: 3, activityId: "trial" };
  const game = { fireballs: [], state: "playing", cameraYaw: 0, exploration: { arenaActivity: ring } };
  const player = { position: vector(2), velocity: vector(), guard: 40, maxGuard: 60,
    health: 80, maxHealth: 80, yaw: 0, motion: {}, group: { position: vector(2) } };
  const guest = { playing: true, health: 80, maxHealth: 80, targetPosition: vector(4, 17) };
  const online = { localId: id, hostId: "host", role: id === "host" ? "host" : "join", kickedIds: new Set(),
    combatRules: ["coop", 0], remotePlayers: new Map(id === "host" ? [["guest", guest]] : []) };
  const questDialog = { hidden: true };
  const difficulty = createDifficulty(online, "hard", {render:noop, save:noop, publish:noop});
  const env = {
    difficulty, roomHealthAfterHit, receivedRoomCombat, roomCombatant: () => !game.protected,
    questDialog, closeQuestDialog: () => { questDialog.hidden = true; },
    wallBetween: () => false,
    THREE, barding, tickEnemyCombat, PARRY_GUARD_GAIN, PLAYER_REGEN_DELAY, RIPOSTE_TIME, player, online, game,
    scene: new THREE.Group(), materials: { fire: new THREE.MeshBasicMaterial(), fireCore: new THREE.MeshBasicMaterial() },
    ENEMY_COMBAT_RESET_MIN_RADIUS: 12, ENEMY_COMBAT_RESET_EXTRA_RADIUS: 8,
    clock: { elapsedTime: 7 }, activeCombatActivity: () => inRing ? ring : null,
    atBell: () => false, localPlayerInArenaActivity: () => inRing, fieldBoon: () => false, hasSigil: () => false,
    normalizeEnemyType: type => type, applyEnemyTierVisual: noop, playEnemyStateSound: noop, updateEnemyHealthBillboard: noop,
    serializePlayerState: () => ({ health: player.health }), upsertRemotePlayer: state => { guest.health = state.health; },
    sendOnlineMessage: message => sent.push(JSON.parse(JSON.stringify({ ...message, id }))),
    spawnImpact: (position, color, count, kind) => impacts.push({ position, color, kind }),
    playPositionalSfx: noop, playSfx: noop, brush: { burst: noop }, showDefense: noop,
    maybeQueueArenaLateParticipant: noop, maybeQueueDungeonLateParticipant: noop, updateOnlineStatus: noop,
    updateSessionMenu: noop, incomingHit: { style: {} }, flashFeedback: noop, signs: {}, visit: {},
    handlePlayerDefeat: contact => impacts.push({ defeat: contact }),
    clamp: THREE.MathUtils.clamp
  };
  const api = new Function(...Object.keys(env), telegraphs + "\n" + functions +
    "\nreturn { " + names.join(",") + " };")(...Object.values(env));
  return { ...api, difficulty, game, ring, guest, player, sent, impacts, online, questDialog };
}

test("terrain height and lobby positions do not divert a telegraphed attack", () => {
  const f = peer(), foe = { position: vector(0, 17), state: "chase" };
  assert.equal(f.nearestCombatTarget(foe).id, "host");
  foe.targetId = "guest";
  for (const state of ["attack", "lunge", "pulse", "draw", "spit", "hex", "fire"]) {
    foe.state = state;
    assert.equal(f.nearestCombatTarget(foe).id, "guest", state);
  }
  f.guest.targetPosition.x = 1;
  f.guest.playing = false;
  assert.equal(f.nearestCombatTarget(foe).id, "host");
  assert.equal(f.combatTargetById("guest"), null);
  f.guest.playing = true;
  f.guest.health = 0;
  assert.equal(f.nearestCombatTarget(foe).id, "host");
  const trial = peer("host", true);
  trial.ring.participants = ["host"];
  assert.equal(trial.nearestCombatTarget(foe).id, "host");
});

test("a fresh ranged hit survives the leash and abandonment clears all effects", () => {
  const f = peer(), foe = { position: vector(42), velocity: vector(), health: 10, maxHealth: 80,
    hitGrace: .5, openTime: .4, sparkTime: 2, quarry: 4, burnTicksLeft: 3, burnTickIn: .45, burnSourceId: "guest" };
  assert.equal(f.maybeResetAbandonedEnemyCombat(foe), false);
  assert.equal(foe.health, 10);
  foe.hitGrace = 0;
  assert.equal(f.maybeResetAbandonedEnemyCombat(foe), true);
  assert.equal(foe.health, 80);
  for (const key of ["openTime", "sparkTime", "quarry", "burnTicksLeft", "burnTickIn", "burnSourceId"]) assert.ok(!foe[key], key);
});

test("guests predict temporary cues during stun and clear absent fields on a fresh snapshot", () => {
  const f = peer(), remote = {};
  const enemy = { type: "dragon", position: vector(), state: "fire", attackHitDone: true, volleyCount: 2,
    followUp: { id: "host", time: 2.5, actor: f.player },
    openTime: .52, sparkTime: 3.5, quarry: 4, hitGrace: 5, targetId: "guest", stunned: .3, attackDuration: 1.18,
    attackTimer: .83, burnTicksLeft: 2, burnTickIn: .54, burnTickInterval: .8, burnTickDamage: 6, burnSourceId: "host" };
  const snapshot = data => JSON.parse(JSON.stringify(f.serializeEnemyState(data)));
  f.applyEnemySnapshot(remote, snapshot(enemy));
  for (const field of ["targetId", "volleyCount", "attackHitDone", "burnTicksLeft", "burnSourceId", "hitGrace"]) {
    assert.equal(remote[field], enemy[field], field);
  }
  f.advanceRemoteAttack(remote, .12);
  assert.equal(remote.attackTimer, .83);
  assert.equal(remote.openTime, .4);
  assert.equal(remote.sparkTime, 3.38);
  assert.equal(remote.quarry, 3.88);
  assert.deepEqual(remote.followUp, { id: "host", time: 2.38 });
  f.applyEnemySnapshot(remote, snapshot({ position: vector(), state: "entering", entering: true, entryDelay: .27 }));
  assert.equal(remote.burnTicksLeft + remote.openTime + remote.sparkTime + remote.quarry, 0);
  assert.equal(remote.followUp, null);
  assert.equal(remote.targetId, "");
  assert.equal(remote.entryDelay, .27);
  f.advanceRemoteAttack(remote, .3);
  assert.equal(remote.entryDelay, 0);
  f.applyEnemySnapshot(remote, snapshot({ type: "banditArcher", position: vector(), state: "draw", aimDistance: 13.321 }));
  assert.equal(remote.aimDistance, 13.32);
  f.applyEnemySnapshot(remote, snapshot({ position: vector(), state: "chase" }));
  assert.equal(remote.aimDistance, 0);
});

test("only the defender resolves guard, wards and dodge before peers display a hit", () => {
  for (const [kind, hp] of [["parry",80], ["block",76], ["ward",80], ["evade",80], ["hit",60]]) {
    const host = peer("host", true), client = peer("guest", true);
    client.player.blocking = kind === "block" || kind === "parry";
    client.player.parryWindow = kind === "parry" ? .11 : 0;
    client.player.invulnTimer = kind === "evade" ? .12 : 0;
    client.ring.ward = kind === "ward";
    host.applyCombatTargetDamage(host.combatTargetById("guest"), 20, 21, vector(0,0,1), 0, .48);
    assert.equal(host.guest.health, 80);
    assert.equal(host.impacts.length, 0);
    client.handleOnlineMessage(host.sent[0]);
    assert.equal(client.player.health, hp, kind);
    assert.equal(client.player.stunTime || 0, kind === "hit" ? .48 : 0, kind);
    if (kind === "parry") {
      assert.equal(client.player.riposteTime, RIPOSTE_TIME);
      assert.equal(client.player.attackCooldown, 0);
    }
    host.handleOnlineMessage(client.sent[0]);
    assert.equal(host.guest.health, hp, kind);
    assert.equal(host.impacts[0].kind, kind === "ward" ? "parry" : kind);
    assert.ok(host.impacts[0].position.y > host.guest.targetPosition.y);
  }
});

test("a co-op hit closes a wild quest prompt without a speaker, but an evade leaves it open", () => {
  const client = peer("guest");
  client.questDialog.hidden = false;
  client.player.invulnTimer = .3;
  client.applyPlayerDamage(10, 0, vector(1), 0);
  assert.equal(client.questDialog.hidden, false);
  client.player.invulnTimer = 0;
  client.applyPlayerDamage(10, 0, vector(1), 0);
  assert.equal(client.questDialog.hidden, true);
  assert.equal(client.player.health, 70);
});

test("damage from a different host, activity or wave cannot consume the player's ward", () => {
  const client = peer("guest", true);
  client.ring.ward = true;
  for (const change of [{ id: "other" }, { combatKey: "old/3" }, { combatKey: "trial/2" }]) {
    client.handleOnlineMessage({ id: "host", targetId: "guest", kind: "playerDamage", damage: 10,
      combatKey: "trial/3", ...change });
  }
  assert.equal(client.ring.ward, true);
  assert.equal(client.sent.length, 0);
});


test("a straight enemy shot keeps zero homing on creation and subsequent updates", () => {
  const host = peer(), client = peer("guest");
  const shot = host.createFireballVisual({ fireballId: "f1", turnRate: 0 });
  assert.equal(shot.turnRate, 0);
  const first = client.upsertFireballSnapshot({ fireballId: "f1", turnRate: .82 });
  const next = client.upsertFireballSnapshot(host.serializeFireballState(shot));
  assert.equal(next, first);
  assert.equal(next.turnRate, 0);
});

test("jitter does not rewind a visible windup and a new swing restarts normally", () => {
  const f = peer("guest"), remote = {};
  f.online.viewDelaySeconds = .07;
  const apply = timer => f.applyEnemySnapshot(remote, f.serializeEnemyState({
    type: "barbarian", position: vector(), state: "attack", attackType: "slash", attackDuration: 1, attackTimer: timer
  }));
  apply(.2);
  assert.equal(remote.attackTimer, .27);
  f.advanceRemoteAttack(remote, .18);
  const shown = remote.attackTimer;
  apply(.32);
  assert.equal(remote.attackTimer, shown);
  apply(.04);
  assert.ok(Math.abs(remote.attackTimer - .11) < 1e-6);
});


test("Citadel Plate protects the rider only while mounted, with equal reductions for host and guest", () => {
  for (const id of ["host","guest"]) {
    const f = peer(id);
    const horse = f.game.exploration.horse = {mounted:true,armorId:"plate"};
    const hit = () => f.applyPlayerDamage(10,0,vector(1),0);
    hit();
    assert.equal(f.player.health,73);
    horse.mounted=false;
    hit();
    assert.equal(f.player.health,63);
    horse.mounted=true;
    horse.armorId="scale";
    hit();
    assert.equal(f.player.health,53);
  }
});

test("a depleted block saves against stun, a rear hit cancels draw and repeated hits cannot chain stuns", () => {
  const {player, applyPlayerDamage} = peer();
  player.blocking = true;
  applyPlayerDamage(10,50,vector(0,0,1),0,.48);
  assert.equal(player.guard,0);
  assert.ok(!player.stunTime);
  player.guard = 30;
  player.draw = {kind:"arrow"};
  applyPlayerDamage(10,20,vector(0,0,-1),0,.48);
  assert.equal(player.stunTime,.48);
  assert.equal(player.draw,null);
  assert.equal(player.blocking,false);
  player.stunTime = 0;
  const hp = player.health;
  applyPlayerDamage(10,20,vector(0,0,1),0,.6);
  assert.equal(player.stunTime,0);
  assert.equal(player.health,hp-10);
});

test("new armor changes incoming damage, knockback and stuns only in the saddle", () => {
  for (const id of ["host","guest"]) {
    for (const [armorId,damage,push,stun] of [
      ["briarweave",17,1,.48], ["breakwater",16,.4,.48],
      ["sunhawk",23,1,.48], ["frosthart",15,1,.24]
    ]) {
      const f = peer(id);
      const horse = f.game.exploration.horse = {mounted:true,armorId};
      const hit = () => f.applyPlayerDamage(20,0,vector(1),1,.48);
      hit();
      assert.equal(f.player.health,80-damage);
      assert.equal(f.player.stunTime,stun);
      assert.equal(f.player.velocity.x,11.4*push);
      horse.mounted = false;
      f.player.velocity.set(0,0,0);
      f.player.stunGrace = 0;
      hit();
      assert.equal(f.player.health,60-damage);
      assert.equal(f.player.stunTime,.48);
      assert.equal(f.player.velocity.x,11.4);
    }
  }
});

test("the guest keeps the newest host rule and only applies current, host-approved contacts", () => {
  const client = peer("guest");
  const rule = (id, mode, revision) => ({ kind: "roomCombat", id, combatRules: [mode, revision] });
  client.handleOnlineMessage(rule("host", "friendly", 2));
  client.handleOnlineMessage(rule("host", "pvp", 1));
  client.handleOnlineMessage(rule("intruder", "pvp", 3));
  assert.deepEqual(client.online.combatRules, ["friendly", 2]);
  const strike = (id, revision) => client.handleOnlineMessage({
    kind: "playerDamage", targetId: "guest", id, damage: 100,
    playerCombat: { revision, attacker: "host" }
  });
  client.player.health = 3;
  strike("intruder", 2);
  strike("host", 1);
  client.game.protected = true;
  strike("host", 2);
  assert.equal(client.player.health, 3);
  client.game.protected = false;
  strike("host", 2);
  assert.equal(client.player.health, 1);
  assert.equal(client.player.velocity.length(), 0);
  client.handleOnlineMessage(rule("host", "pvp", 3));
  client.player.health = 30;
  strike("host", 3);
  assert.equal(client.player.health, 8);
  strike("host", 3);
  assert.equal(client.player.health, 0);
  assert.equal(client.impacts.at(-1).defeat.mode, "pvp");
});

test("enemy hits scale once for the host and guest, including guard loss, arena and sky", () => {
  for (const [mode, hp] of [["easy",13], ["medium",17], ["hard",20], ["veryHard",25]]) {
    for (const inRing of [false,true]) {
      for (const block of [false,true]) {
        const host = peer("host", inRing), client = peer("guest", inRing);
        host.difficulty.choose(mode);
        client.handleOnlineMessage({kind:"difficulty", id:"host", difficulty:host.difficulty.rule});
        host.player.blocking = client.player.blocking = block;
        for (const id of ["host","guest"]) {
          host.applyCombatTargetDamage(host.combatTargetById(id),20,20,vector(0,0,1),0,0);
        }
        const hit = host.sent.find(m => m.kind === "playerDamage");
        assert.equal(hit.damage,hp);
        assert.equal(hit.guardDamage,hp);
        client.handleOnlineMessage(hit);
        for (const f of [host,client]) {
          assert.equal(f.player.health,80-(block ? Math.ceil(hp*.18) : hp));
          assert.equal(f.player.guard,40-(block ? hp : 0));
        }
      }
    }
    const flyer = peer("guest");
    flyer.handleOnlineMessage({kind:"difficulty",id:"host",difficulty:[mode,1]});
    flyer.game.exploration.sky = {air:{y:50}};
    flyer.applyCombatTargetDamage({local:true},20,26,vector(1),0,0,true);
    assert.equal(flyer.player.health,80-hp);
  }
});

test("player attacks stay unchanged at every enemy difficulty", () => {
  for (const mode of ["easy","medium","hard","veryHard"]) {
    for (const rule of ["friendly","pvp"]) {
      const f = peer("guest");
      f.online.combatRules = [rule,1];
      f.handleOnlineMessage({kind:"difficulty",id:"host",difficulty:[mode,1]});
      f.handleOnlineMessage({id:"host",kind:"playerDamage",targetId:"guest",damage:20,
        playerCombat:{revision:1, attacker:"host"}});
      // Friendly fire is capped at 15% of max HP, PvP at 28%.
      assert.equal(f.player.health,rule === "friendly" ? 68 : 60);
    }
  }
});
