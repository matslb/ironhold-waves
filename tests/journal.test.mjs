import test from "node:test";
import assert from "node:assert/strict";
import { canTrackQuest, heardOffer, knownPlaces, knownQuests, learnPlace, readLeads } from "../src/systems/journal.js";
import { trails } from "../src/systems/windTrails.js";
import { beacons } from "../src/systems/beacons.js";
import { requests } from "../src/content/localHelp.js";

const eligible = () => true;
const ids = entries => entries.map(q => q.id);

test("no available quest is visible or restorable just because the save contains it", () => {
  const quests = Object.keys(requests).map(id => ({ id, state:"available", progress:3, giver:"Sella" }));
  assert.deepEqual(knownQuests(quests, eligible, "villages"), []);
  for (const q of quests) {
    assert.equal(heardOffer(q, []), false);
    assert.ok(!canTrackQuest(q, eligible));
    q.heard = true;
    assert.deepEqual(ids(knownQuests(quests, eligible)), [q.id]);
    q.heard = false;
  }
});

test("old contacts retain offers, but a new referral alone does not reveal a quest", () => {
  const quest = { state:"available", giver:"Rowan" };
  assert.equal(heardOffer(quest, ["Rowan"]), true);
  assert.equal(heardOffer({...quest,heard:false}, ["Rowan"]), false);
  assert.equal(heardOffer({...quest,heard:true}, []), true);
  for (const state of ["active","ready","done"]) {
    assert.equal(heardOffer({state}, []), true);
  }
});

test("locked work needs the prerequisite and the offer, and done work leaves tracking", () => {
  const tasks = [
    { id:"ride", state:"available", heard:true },
    { id:"done", state:"done", heard:true },
    { id:"active", state:"active" },
    { id:"ready", state:"ready" },
    { id:"new", state:"available", heard:false }
  ];
  assert.deepEqual(ids(knownQuests(tasks, () => false, "ride")), ["ready","active"]);
  assert.deepEqual(ids(knownQuests(tasks, eligible, "active")), ["active","ready","ride"]);
  assert.deepEqual(ids(knownQuests(tasks, eligible, "ride")), ["ride","ready","active"]);
  assert.ok(!canTrackQuest(null, eligible));
});

function valley() {
  const world = {villages:[{id:"crownford"},{id:"village-0"}], lookouts:beacons, discovered:new Set(),
    dungeonPois:[{id:"vault"},{id:"well"}], doors:[{id:"mill"},{id:"home"}]};
  const save = {leads:[], ledger:{stamps:[]}, records:{}, dungeonClears:{}};
  const read = (contacts=[]) => knownPlaces(world, save, trails, contacts);
  return {world, save, read};
}

test("leads from charts, signs and directions never award visits or fast travel", () => {
  const {world,save,read} = valley();
  assert.ok(Object.values(read()).every(list => list.length === 0));
  for (const key of ["crownford","sun","sun","house-home"]) learnPlace(save,key);
  save.leads = readLeads(JSON.parse(JSON.stringify(save.leads)));
  assert.deepEqual(save.leads, ["crownford","sun","house-home"]);
  assert.deepEqual(ids(read().towns), ["crownford"]);
  assert.deepEqual(ids(read().houses), ["home"]);
  assert.deepEqual(ids(read().beacons), ["sun"]);
  assert.deepEqual(read().races, []);
  assert.equal(world.discovered.size, 0);
  assert.deepEqual(readLeads([{}, null, " ", "mill", "mill", "house-village-2-1"]), ["mill","house-village-2-1"]);
});

test("discoveries stay independent across races, stamps, settlements and dungeons", () => {
  const {world,save,read} = valley();
  world.discovered.add("village-0");
  world.discovered.add(trails[0].from);
  save.ledger.stamps.push("mill");
  save.dungeonClears.vault = true;
  assert.deepEqual(ids(read().towns), ["village-0"]);
  assert.deepEqual(ids(read().houses), ["mill"]);
  assert.deepEqual(ids(read().races), [trails[0].id]);
  assert.deepEqual(ids(read().dungeons), ["vault"]);
  assert.deepEqual(ids(read([{dungeonId:"well"}]).dungeons), ["vault","well"]);
  learnPlace(save,"well");
  assert.deepEqual(ids(read().dungeons), ["vault","well"]);
  assert.ok(!world.discovered.has("well"));
  world.discovered.add("well");
  assert.deepEqual(ids(read().dungeons), ["vault","well"]);
  const gate = trails[1].gates[0];
  world.atlas = {known:(x,z) => x === gate.x && z === gate.z};
  assert.deepEqual(ids(read().races), ids(trails.slice(0,2)));
  save.records[trails[2].id] = 32;
  world.discovered.add(trails[3].id);
  assert.deepEqual(ids(read().races), ids(trails));
});
