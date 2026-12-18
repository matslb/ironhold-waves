import test from "node:test";
import assert from "node:assert/strict";
import { createDifficulty } from "../src/systems/difficulty.js";

function setup(saved, role = null, game) {
  const online = { role, hostId:"host" };
  const writes = [], changes = [], renders = [];
  const difficulty = createDifficulty(online, saved, {
    game,
    save: (key, value) => writes.push([key, value]),
    render: (mode, role) => renders.push([mode, role]),
    publish: () => changes.push(difficulty.rule)
  });
  return { difficulty, online, writes, changes, renders };
}

test("Medium is the default, and a saved preference survives a new session", () => {
  for (const saved of [null, undefined, "ultra", "constructor", ["easy"]]) {
    const { difficulty, writes, changes } = setup(saved);
    assert.equal(difficulty.damage(100), 85);
    difficulty.choose("medium");
    difficulty.choose("invalid");
    assert.equal(writes.length, 0);
    difficulty.choose("easy");
    assert.deepEqual(writes, [["ironhold-difficulty", "easy"]]);
    assert.equal(setup(writes[0][1]).difficulty.damage(100), 65);
    assert.equal(changes.length, 0);
    assert.equal(difficulty.rule, undefined);
  }
});

test("Hard preserves exact damage, and reductions never turn a tiny hit into a larger one", () => {
  for (const level of ["veryHard", "hard", "medium", "easy"]) {
    const { difficulty } = setup(level);
    for (const amount of [0, .5, 1]) assert.equal(difficulty.damage(amount), amount);
    if (level === "hard") {
      for (const amount of [1.5, 7, 8.8, 1000]) assert.equal(difficulty.damage(amount), amount);
    }
  }
});

test("A guest follows only the latest host choice and keeps their own preference after leaving", () => {
  const { difficulty, online, writes, changes, renders } = setup("easy", "join");
  assert.equal(difficulty.damage(100), 100); // Compatible with hosts that predate the setting.
  difficulty.receive("host", ["medium", 0]);
  assert.equal(difficulty.damage(100), 85);
  difficulty.receive("host", ["hard", 3]);
  difficulty.choose("medium");
  difficulty.receive("guest", ["easy", 5]);
  for (const rule of [["medium", 3], ["easy", 1], ["easy", 4.5], ["easy", "5"], ["invalid", 4], null]) {
    difficulty.receive("host", rule);
  }
  assert.equal(difficulty.damage(100), 100);
  assert.deepEqual(renders.at(-1), ["hard", "join"]);
  assert.deepEqual(writes, []);
  assert.deepEqual(changes, []);
  online.role = null;
  difficulty.resetRoom();
  assert.deepEqual(renders.at(-1), ["easy", null]);
  assert.equal(difficulty.damage(100), 65);
  online.role = "host";
  difficulty.resetRoom();
  assert.deepEqual(difficulty.rule, ["easy", 0]);
  difficulty.receive("guest", ["hard", 5]);
  difficulty.choose("medium");
  assert.deepEqual(changes, [["medium", 1]]);
});

test("difficulty changes preserve combat progress and always start from full-strength HP", () => {
  for (const role of [null,"host"]) {
    const enemies = [100,50,1,0].map(health=>({health,maxHealth:100,dead:health===0}));
    const {difficulty} = setup("hard", role, {enemies});
    for (const [mode,hp] of [["medium",93],["easy",85],["veryHard",110],["medium",93],["hard",100]]) {
      difficulty.choose(mode);
      assert.equal(difficulty.healthRate, hp);
      assert.equal(enemies[0].maxHealth,hp);
      assert.equal(enemies[1].maxHealth,hp);
      assert.deepEqual(enemies.map(e=>e.health),[hp,hp/2,1,0]);
      if (mode === "veryHard") assert.ok(difficulty.damage(100) > hp && hp > 100);
      else if (mode !== "hard") assert.ok(difficulty.damage(100) < hp && hp < 100);
    }
  }
});

test("a guest only scales personal sky fights, leaving shared HP to host snapshots", () => {
  const shared = {health:75,maxHealth:100,remoteControlled:true};
  const site = {growth:0, foes:[{hp:100,health:200},{hp:0,health:150}]};
  const resting = {growth:null, foes:[{hp:100,health:100}]};
  const game = {enemies:[shared], exploration:{sky:{sites:[site,resting]}}};
  const {difficulty} = setup("medium", "join", game);
  difficulty.receive("host",["easy",1]);
  assert.equal(site.foes[0].health,170);
  assert.equal(site.foes[0].hp,85);
  assert.equal(site.foes[1].hp,0);
  assert.deepEqual(resting.foes[0],{hp:100,health:100});
  assert.deepEqual(shared,{health:75,maxHealth:100,remoteControlled:true});
  difficulty.receive("host",["veryHard",2]);
  assert.equal(site.foes[0].hp,110);
  assert.equal(site.foes[0].health,220);
  assert.equal(site.foes[1].hp,0);
  assert.equal(shared.maxHealth,100);
  difficulty.receive("host",["hard",3]);
  assert.equal(site.foes[0].hp,100);
  assert.equal(site.foes[0].health,200);
});

test("Very Hard persists and increases enemy damage more than health", () => {
  const {difficulty, writes, changes} = setup("hard","host");
  difficulty.choose("veryHard");
  assert.deepEqual(changes, [["veryHard",1]]);
  assert.deepEqual(writes, [["ironhold-difficulty","veryHard"]]);
  const restored = setup(writes[0][1]).difficulty;
  assert.equal(restored.damage(100),125);
  assert.equal(restored.healthRate,110);
});
