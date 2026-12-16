import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { namedDestination, nextEmployer } from "../src/content/localHelp.js";
import { respondToPlayerInput } from "../src/content/dialogue.js";
import { waypointFor } from "../src/systems/wayfinding.js";

const here = { x: 0, z: 0 };

test("a referral follows the named person as they walk, even without a quest", () => {
  const npc = { name: "Borin", group: { position: { x: 5, z: -8 } } };
  const world = { npcs: [npc] };
  const contact = { person: "Borin" };
  assert.deepEqual(waypointFor(contact, here, world), { x: 5, z: -8, label: "Talk to Borin" });
  npc.group.position.x = 12;
  assert.equal(waypointFor(contact, here, world).x, 12);
  assert.equal(waypointFor({ person: "Missing" }, here, world), null);
});

test("directions for a named place use its live world point, even after discovery", () => {
  const world = {
    lookouts: [{ name: "Frostspire", id: "pine", point: { x: 20, z: 17 } }, { name: "Goldsail Mill", id: "mill", point: here }],
    spawn: here, villages: [{ name: "Crownford", id: "city", x: 29, z: 34 }]
  };
  assert.equal(namedDestination("where is FROSTSPIRE?", world).point, world.lookouts[0].point);
  assert.equal(namedDestination("The mill!", world).id, "mill");
  assert.equal(namedDestination("milling", world), null);
  assert.equal(namedDestination("how do i get to Crownford", world).point, world.villages[0]);
  assert.equal(namedDestination("go home", world).point, here);
});

test("the next job favors a turn-in or local lead, skipping the speaker, locked and finished work", () => {
  const jobs = ["Sella", "Mira", "Rowan", "Quartermaster Pell", "Sister Edda"].map((name, x) => ({
    name, point: { x, z: 1 }, state: "available"
  }));
  const next = () => nextEmployer("Sella", jobs, here);
  assert.equal(next(), "Mira");
  jobs[1].state = "done";
  jobs[3].locked = true;
  assert.equal(next(), "Rowan");
  jobs[4].state = "ready";
  assert.equal(next(), "Sister Edda");
  const reply = () => respondToPlayerInput("Who else has work?", {
    npcName: "Sella", employer: next(), employerState: "ready"
  });
  assert.equal(reply().targetNpc, "Sister Edda");
  assert.match(reply().text, /reward/);
  jobs[4].state = "done";
  jobs[2].state = "active";
  assert.equal(next(), "Rowan");
  jobs[2].state = "done";
  assert.equal(next(), null);
  assert.equal(reply().matched, "finished");
});

test("a herb run points only to available plants and advances after a pickup", () => {
  const herbNodes = [4, 1, 9].map(z => ({ position: { x: 0, z } }));
  const route = { forage: 3, remaining: 2, returnTo: "Mira" };
  const next = () => waypointFor(route, here, { exploration: { herbNodes } });
  assert.equal(next().z, 1);
  herbNodes[1].collected = true;
  route.remaining--;
  assert.equal(next().z, 4);
  assert.match(next().label, /1 left/);
  for (const node of herbNodes) node.collected = true;
  assert.equal(next(), null);
});

// Use the same transaction as both the well and the villager. The test
// doubles count resource changes without starting the renderer.
test("brewing checks cost and storage again at the moment of purchase", () => {
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  const start = main.indexOf("  function brewPotion(");
  const inventory = [];
  let herbs = 6, saves = 0;
  const player = { health: 65, maxHealth: 65 };
  const noop = () => {};
  const env = {
    game: {}, player, storedPotions: () => inventory, unlockedPotionSlotCount: () => 1,
    herbCount: () => herbs, spendHerbs: amount => herbs -= amount, playSfx: noop,
    normalizePotionInventoryItem: value => value, updateHud: noop, saveProgress: () => saves++,
    applyStoredPotion: item => player.health += item.healAmount
  };
  const brew = new Function(...Object.keys(env), main.slice(start, main.indexOf("\n  }", start) + 4) + "\nreturn brewPotion;")(...Object.values(env));
  const recipe = { herbCost: 3, kind: "small", healAmount: 32, name: "Field Potion" };
  assert.equal(brew(recipe).ok, true);
  assert.equal(brew(recipe).ok, false);
  assert.deepEqual([inventory.length, herbs, saves], [1, 3, 1]);
  player.health -= 32;
  assert.equal(brew(recipe).ok, true);
  assert.equal(brew(recipe).ok, false);
  assert.deepEqual([player.health, inventory.length, herbs, saves], [65, 1, 0, 2]);
});