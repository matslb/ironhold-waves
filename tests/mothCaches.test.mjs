import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { selectedFamiliar, seekGold } from "../src/systems/familiars.js";
import { collectHoard, hoards, readPurse } from "../src/systems/market.js";
import { mothCaches, mothCacheSpot, mothClue } from "../src/systems/mothCaches.js";
import { makeHoard } from "../src/systems/treasureArt.js";

const source = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
const start = source.indexOf("  function gatherTreasure(");
assert.ok(start >= 0);
const gather = source.slice(start, source.indexOf("\n  }", start) + 4);
const noop = () => {};

// Separate scene nodes and purses, identical world coordinates and definitions.
function valley(role, find = mothCaches[0]) {
  const save = { familiar: "", dungeonClears: {}, purse: readPurse() };
  const player = { position: new THREE.Vector3(), group: new THREE.Group() };
  const art = makeHoard({ THREE, moth: find.moth });
  const item = { find, art, point: new THREE.Vector3() };
  const world = { hoards: [item] };
  const env = {
    online: { role }, game: { exploration: world }, player, progression: { exploration: save },
    camera: new THREE.PerspectiveCamera(), quietMotion: { checked: true }, sceneryTime: 0,
    horizontalDistanceSq: (a,b) => a.distanceToSquared(b), wallBetween: () => false,
    selectedFamiliar, collectHoard, saveProgress: noop, announceCrowns: noop, playSfx: noop, spawnImpact: noop
  };
  const tick = new Function(...Object.keys(env), gather + "\nreturn gatherTreasure;")(...Object.values(env));
  return { save, item, world, visit(distance) { player.position.x = distance; tick(); } };
}

test("a guest’s moth can guide, reveal and collect without exposing or spending the host’s cache", () => {
  const host = valley("host"), guest = valley("join");
  guest.save.dungeonClears.glowroot = true;
  guest.save.familiar = "glowroot";
  host.save.familiar = "glowroot"; // An unearned selection must do nothing.
  host.visit(0);
  assert.equal(host.item.art.group.visible, false);
  assert.equal(host.save.purse.balance, 0);
  guest.visit(24);
  assert.equal(seekGold({ x: 24, z: 0 }, guest.world.hoards), guest.item.point);
  assert.equal(guest.item.art.group.visible, false);
  guest.visit(12);
  assert.equal(guest.item.art.group.visible, true);
  assert.equal(host.item.art.group.visible, false);
  guest.save.familiar = "";
  guest.visit(0);
  assert.equal(guest.item.art.group.visible, false);
  guest.save.dungeonClears.amber = true;
  guest.save.familiar = "amber";
  guest.visit(0);
  assert.equal(guest.save.purse.balance, 0);
  guest.save.familiar = "glowroot";
  guest.visit(0);
  assert.equal(guest.world.hoards.length, 0);
  assert.equal(host.world.hoards.length, 1);
  host.save.dungeonClears.glowroot = true;
  host.visit(0);
  assert.equal(host.save.purse.balance, guest.item.find.value);
  assert.deepEqual(host.save.purse, guest.save.purse);
  assert.equal(guest.item.art.group.visible, false);
  const normal = valley("join", hoards.find(t => t.beacon));
  normal.visit(0);
  assert.equal(normal.save.purse.balance, normal.item.find.value);
});

test("each player can finish the Giltwing set once, in any order, across reloads", () => {
  assert.equal(new Set(mothCaches.map(item => item.id)).size, 10);
  for (const list of [mothCaches, [...mothCaches].reverse()]) {
    let purse = readPurse();
    assert.match(mothClue(purse), /0\/10.*Glowroot Hollow/);
    for (const [i, item] of list.entries()) {
      assert.equal(collectHoard(purse, item.id), null);
      assert.equal(collectHoard(purse, item.id, "amber"), null);
      const result = collectHoard(purse, item.id, "glowroot");
      assert.equal(result.count, i + 1);
      assert.equal(result.bonus, i === list.length - 1 ? 25 : 0);
      purse = readPurse(JSON.parse(JSON.stringify(purse)));
      assert.equal(collectHoard(purse, item.id, "glowroot"), null);
      assert.ok(!mothClue(purse).includes(item.landmark));
    }
    assert.match(mothClue(purse), /10\/10.*complete/);
    assert.equal(purse.balance, 175);
  }
});

test("the cache search is deterministic and avoids blocked ground", () => {
  const center = { x: 100, z: 30 };
  const blocked = (x,z) => x > 100 || z < 40;
  const place = () => mothCacheSpot(center, blocked, () => 2);
  const spot = place();
  assert.deepEqual(place(), spot);
  assert.ok(!blocked(spot.x, spot.z));
  assert.ok(Math.hypot(spot.x - center.x, spot.z - center.z) <= 28);
  assert.equal(mothCacheSpot(center, () => true, () => 0), undefined);
});
