import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { merchantsByDistance } from "../src/systems/merchantMap.js";
import { delves } from "../src/systems/delves.js";
import { villagerLeads } from "../src/content/villagerLeads.js";
import { validateAssistedLine } from "../src/content/dialogue.js";

const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");

function villageMerchants() {
  const game = { npcs: [], exploration: { seed:"test", villages:[
    {id:"village-3", name:"Amber Dunes", biome:"desert", x:-200, z:-160},
    {id:"village-0", name:"East Meadow", biome:"meadow", x:120, z:-90}
  ] } };
  const start = main.indexOf("  function addVillageMerchants(");
  const source = main.slice(start, main.indexOf("\n  }", start) + 4);
  const create = (x,z,random,radius,name,quest,biome) => ({name,quest,biome,group:{position:{x,z}}});
  new Function("game", "createFriendlyNpc", "seededRandom", source + "\naddVillageMerchants();")(game,create,() => () => .5);
  return game.npcs;
}

// The village name pools are longer than the population. Use the runtime's
// selection loop so unused names don't mask missing work for a real resident.
function valleyRoster() {
  const names = new Set();
  const destinations = new Set();
  const villagers = villageMerchants().map(npc => ({name:npc.name,service:npc.serviceType}));
  const sites = main.match(/const villageSpecs = \[([\s\S]*?)\];/)[1];
  const village = main.slice(main.indexOf("function addExplorationVillage("));
  const populate = new Function("biome", "index", "game", "createFriendlyNpc", "x", "z", "random", "TAU",
    village.slice(village.indexOf("const names = biome"), village.indexOf("addVillageDecor(")));
  const record = (x, z, random, radius, name, quest) => ({ name, quest });
  const game = { npcs: villagers, exploration: { origin: { x: 0, z: 0 } } };
  const biomes = Array.from(sites.matchAll(/biome: "(\w+)"/g), m => m[1]);
  biomes.forEach((biome, i) => populate(biome, i, game, record, 0, 0, () => .5, Math.PI * 2));

  // Individually placed residents use a literal name and a quest ID or null.
  // A service can also be attached to the returned NPC after construction.
  const direct = /(?:const (\w+) = )?createFriendlyNpc\([^;]*?\brandom,\s*(?:[\d.]+|roost\.wander),\s*"([^"]+)",\s*([\w"]+),\s*"\w+"\s*\)/g;
  for (const [, variable, name, id] of main.matchAll(direct)) {
    const service = variable && main.includes(variable + ".serviceType = ");
    villagers.push({ name, quest: id !== "null", service });
  }
  // addValleyDelves creates the two roadside keepers from the plans.
  for (const { keeper } of delves) {
    if (keeper) villagers.push({ name: keeper, service: true });
  }
  for (const { name, quest, service } of villagers) {
    names.add(name);
    if (quest || service) destinations.add(name);
  }
  return { names, destinations };
}

const { names, destinations } = valleyRoster();

test("every named valley resident has a short role and a specific in-world greeting", () => {
  assert.equal(names.size, 37);
  assert.deepEqual(new Set(Object.keys(villagerLeads)), names);
  const greetings = new Set();
  for (const [name, { role, greeting }] of Object.entries(villagerLeads)) {
    assert.ok(role.trim() && role.length <= 22, name);
    assert.ok(greeting.trim() && greeting.length <= 90, name);
    assert.ok(validateAssistedLine(greeting).ok, name);
    assert.ok(!greetings.has(greeting), name + " has a distinct greeting");
    greetings.add(greeting);
  }
});

test("all leads offer two other residents with quests or services", () => {
  assert.equal(destinations.size, 23);
  for (const [name, { leads }] of Object.entries(villagerLeads)) {
    assert.equal(leads.length, 2, name);
    assert.notEqual(leads[0], leads[1], name);
    for (const to of leads) {
      assert.notEqual(name, to);
      assert.ok(destinations.has(to), name + " points to a working destination at " + to);
    }
  }
});

test("following recommendations from Sella can reach every quest and service", () => {
  const reached = new Set(["Sella"]);
  for (const name of reached) {
    for (const next of villagerLeads[name].leads) reached.add(next);
  }
  assert.deepEqual(reached, destinations);
});

test("both village merchants are public map destinations near their own wells", () => {
  const traders = villageMerchants();
  for (const [name,town,x,z] of [["Tilda","East Meadow",120,-90],["Farid","Amber Dunes",-200,-160]]) {
    const [nearest] = merchantsByDistance(traders,{x,z});
    assert.equal(nearest.name, name);
    assert.equal(nearest.town, town);
    assert.ok(nearest.distance > 2 && nearest.distance < 5);
  }
});
