import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Vector3 } from "../src/vendor/three-0.160.0.module.min.js";
import { passageDuration } from "../src/systems/heroPassage.js";

const source = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
const body = ["startPassage", "finishPassage", "advancePassage", "revive", "handlePlayerDefeat",
  "captureExplorationProgress", "unlockedRedraws"].map(name => {
  const start = source.indexOf("  function " + name + "(");
  assert.ok(start > 0, name);
  return source.slice(start, source.indexOf("\n  }", start) + 4);
}).join("\n");

function run(activity = "") {
  const noop = () => {};
  const labels = [], charges = [], exits = [], saved = [];
  const player = {
    character: "wizard", position: new Vector3(), group: { position: new Vector3(), rotation: {} },
    velocity: new Vector3(2, 0, 4), health: 0, maxHealth: 48, maxGuard: 0, maxMana: 72,
    attacking: true, hitFlash: {}, body: { material: {} }, burstRing: { visible: true }
  };
  const marker = new Vector3(12, 0, 37);
  const yard = { name: "East Meadow Churchyard", position: marker, yaw: 1 };
  const world = { respawnTownId: "east", churchyards: {
    find(id, fallback) {
      assert.equal(id, activity ? "" : "east");
      assert.equal(fallback, activity || "town");
      return yard;
    }
  }};
  const progression = { exploration: { quests: {} } };
  const env = {
    player, progression, game: { exploration: world, mode: "exploration", state: "playing", quests: [] },
    passageDuration, quietMotion: { checked: false }, keys: new Set(), handheldInput: null, chat: {},
    characterDisplayName: () => "Wizard", passage: { show: kind => labels.push(kind), close:noop, paint:noop },
    resetPvpLife: noop, resetTechnique: noop, closeBenchDialog: noop, parkHorseNear: noop, clearPlayerProjectiles: noop,
    localPlayerInArenaActivity: () => activity === "arena",
    currentCave: () => activity === "cave" && {plan:{id:"amber"}}, currentDelve: () => activity === "dungeon" && {plan:{id:"well"}},
    localPlayerInSharedActivity: () => !!activity, crownfordInfirmaryPosition: () => "arena",
    dungeonRecoveryPosition: id => id==="amber" ? "cave" : "dungeon",
    currentExplorationRespawnPosition: () => "town", explorationLocalPosition: p => p,
    applyDeathLevelPenalty: () => { charges.push(1); return { level: 3 }; },
    endCrownringArenaActivity: reason => exits.push(["arena", reason]),
    serializePlayerState: noop, sendOnlineMessage: noop, playSfx: noop,
    constrainExplorationPlayer: noop, updateCamera: noop, VALLEY_PITCH: -.2,
    brush: { clear: noop }, kitEffects: { clear: noop }, explorationGroundWorldY: () => 3, posePassage: noop, updateCharacterGrips: noop,
    showBanner: noop, beacons: [1,2,3,4,5].map(id=>({id})), THREE: { Vector3 }
  };
  const api = new Function(...Object.keys(env), "saved",
    "let pendingActivityDeathPenalty; function saveProgress(){captureExplorationProgress();saved.push(structuredClone(progression.exploration))}\n" +
    body + "\nreturn { handlePlayerDefeat, advancePassage, unlockedRedraws };")(...Object.values(env), saved);
  return { player, progression, saved, marker, labels, charges, exits, ...api };
}

for (const activity of ["", "arena", "dungeon", "cave"]) {
  test((activity || "valley") + " fall commits one safe checkpoint before the body moves", () => {
    const f = run(activity);
    f.handlePlayerDefeat();
    f.handlePlayerDefeat();
    assert.deepEqual(f.labels, ["death"]);
    assert.equal(f.player.health, 0);
    assert.equal(f.player.burstRing.visible, false);
    assert.equal(f.player.velocity.length(), 0);
    assert.equal(f.saved.length, 1);
    assert.deepEqual(f.saved[0].position, { x: 12, z: 37 });
    assert.equal(f.saved[0].resources.health, 48);
    f.advancePassage(passageDuration.death - .01);
    assert.equal(f.player.position.length(), 0);
    assert.equal(f.exits.length, 0);
    f.advancePassage(.02);
    assert.deepEqual(f.labels, ["death","rise"]);
    assert.deepEqual(f.exits, activity === "arena" ? [[activity, "defeat"]] : []);
    if (activity !== "arena") {
      assert.ok(f.player.position.equals(f.marker));
      assert.equal(f.player.health, 48);
      assert.equal(f.player.mana, 72);
      assert.equal(f.player.group.position.y, 3);
    }
    f.advancePassage(passageDuration.rise);
    assert.equal(f.player.passage, null);
    assert.deepEqual(f.charges, activity === "arena" ? [] : [1]);
  });
}

test("the Silver Stag grants one additional redraw even with all five beacons", () => {
  const f = run();
  const lit = new Set([1,2,3,4,5]);
  assert.equal(f.unlockedRedraws(lit), 3);
  f.progression.exploration.quests.stag = { state: "done" };
  assert.equal(f.unlockedRedraws(lit), 4);
  assert.equal(f.unlockedRedraws(new Set()), 1);
});
