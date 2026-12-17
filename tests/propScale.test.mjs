import {townSite} from "../src/systems/townSites.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { createArchitecture } from "../src/systems/architecture.js";
import { createFieldGoods } from "../src/systems/fieldGoods.js";
import { createValleyFolk } from "../src/systems/valleyFolk.js";
import { footprint, settlement, villagePlot, wallDistance } from "../src/systems/settlementScale.js";

const source = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
const materials = new Proxy({}, { get(m, key) { return m[key] ||= new THREE.MeshStandardMaterial(); } });
const bounds = part => new THREE.Box3().setFromObject(part, true);

function street(terrain = () => 0) {
  const world = {
    origin: { x: 122, z: -575 }, colliders: [], lakes: [], roads: [], roadJunctions: [], potionBenches: []
  };
  const context = vm.createContext({
    THREE, materials, createArchitecture, footprint, wallDistance, fieldGoods: createFieldGoods(materials),
    game: { exploration: world }, TAU: Math.PI * 2,
    clamp: THREE.MathUtils.clamp, addShadow: mesh => mesh,
    cachedPrimitiveGeometry: (_, __, factory) => factory(),
    explorationCollidersNear: () => world.colliders,
    registerExplorationCollider() {}, addDryBush() {}, addReeds() {},
    setExplorationLocalGroundPosition(object, x, z) { object.position.set(x, terrain(x, z), z); }
  });
  for (const name of ["makeBox", "makeCone", "makeGable", "makeCylinder", "addExplorationCollider",
    "distanceToRoadSegment", "overlapsRoad", "clearFooting"]) {
    const start = source.indexOf("  function " + name + "(");
    assert.ok(start >= 0, name);
    vm.runInContext(source.slice(start, source.indexOf("\n  }", start) + 4), context);
  }
  vm.runInContext(source.slice(source.indexOf("  const architecture = createArchitecture("), source.indexOf("  function addStable(")), context);
  return Object.assign(context, { root: new THREE.Group(), world });
}

test("public furniture fits adult proportions across village and roadside variants", () => {
  const s = street();
  for (const scale of [0.78, 1, 1.05]) {
    for (const [name, min, max] of [
      ["addBench", 0.55, 0.68], ["addTrainingDummy", 1.91, 2.29],
      ["addTrough", 0.73, 0.9], ["addBarrel", 0.93, 1.12], ["addCrateStack", 1, 1.3],
      ["addSignpost", 2.1, 2.53], ["addBucket", 0.5, 0.68]
    ]) {
      const part = bounds(s[name](s.root, 0, 0, 0, scale));
      assert.ok(part.min.y <= 0.001 && part.max.y >= min && part.max.y <= max, name + " at " + scale);
    }
    for (const name of ["addLanternPost", "addBannerPole"]) {
      const post = s[name](s.root, 12, 8, 0, scale);
      post.updateMatrixWorld(true);
      const hanging = post.children.find(child => child.isGroup);
      assert.ok(bounds(hanging).min.y > 3.4, name + " clears a mounted hero");
      assert.ok(s.world.colliders.at(-1).radius < 0.43, "the pole blocks only its base");
    }
  }
});

test("brewing counter is waist high, its equipment stays on the counter and both approaches remain usable", () => {
  for (const biome of ["meadow", "city", "mountain", "desert", "swamp", "briar"]) {
    const s = street();
    const table = s.addPotionBench(s.root, { biome, id: biome }, 3, -2.4, 0.81);
    table.updateMatrixWorld(true);
    const top = bounds(table.children[0]).max.y;
    assert.ok(top > 1 && top < 1.24);
    const tools = table.children.find(child => child.isGroup);
    assert.ok(Math.abs(bounds(tools).min.y - top) < 0.02);
    const bench = s.world.potionBenches[0];
    assert.equal(bench.villageId, biome);
    assert.equal(bench.bundles.length, 2);
    for (const z of [-1.18, 1.18]) {
      const p = table.localToWorld(new THREE.Vector3(0, 0, z));
      const x = p.x + s.world.origin.x, worldZ = p.z + s.world.origin.z;
      assert.ok(Math.hypot(x - bench.x, worldZ - bench.z) < 2.8);
      assert.ok(s.clearFooting(x, worldZ, 0.62));
    }
  }
});

test("the smallest wagon fits a horse and its collision follows the rotated shafts", () => {
  const s = street();
  const wagon = s.addCart(s.root, 18, -9, 0, 0.82 * 0.92);
  const mount = createValleyFolk(materials, {}).horse();
  const width = bounds(mount.group).getSize(new THREE.Vector3()).x;
  const shafts = wagon.children.filter(part => part.material === materials.wood && part.rotation.x > 0);
  assert.equal(shafts.length, 2);
  wagon.updateMatrixWorld(true);
  assert.ok(bounds(shafts[1]).min.x - bounds(shafts[0]).max.x > width);
  assert.ok(bounds(wagon).max.y > 1.4);
  for (const yaw of [0.43, -2.23]) {
    const scene = street();
    const cart = scene.addCart(scene.root, 18, -9, yaw, 1.05);
    const free = (x, z) => {
      const at = cart.localToWorld(new THREE.Vector3(x, 0, z));
      return scene.clearFooting(at.x + scene.world.origin.x, at.z + scene.world.origin.z, 0.62);
    };
    for (const sign of [-1, 1]) {
      assert.equal(free(sign * 1.03, -3.1), false);
      assert.equal(free(sign * 1.23, 0.67), false);
      assert.ok(free(sign * 2.08, -2.5), "clear alongside shafts");
    }
    assert.ok(free(0, -2.85), "clear between shafts");
  }
});

test("cart wheels remain grounded on a sloped verge", () => {
  const terrain = (x, z) => 0.1 * x - 0.05 * z;
  const s = street(terrain);
  const cart = s.addCart(s.root, 2, -8, -0.61, 1);
  cart.updateMatrixWorld(true);
  const wheels = cart.children.filter(part => part.material === materials.darkLeather && part.geometry.type === "CylinderGeometry");
  assert.equal(wheels.length, 4);
  for (const wheel of wheels) {
    const point = wheel.localToWorld(new THREE.Vector3(-wheel.geometry.parameters.radiusTop, 0, 0));
    assert.ok(Math.abs(point.y - terrain(point.x, point.z)) < 0.01);
  }
});

test("roadside dressing respects actual road bends, junctions and both gate clearances", () => {
  const s = street();
  const w = s.world;
  w.city = { roadAnchor: { x: 14, z: 89 } };
  w.arenaCity = { roadAnchor: { x: 126, z: 31 } };
  w.roadJunctions.push({ x: 58, z: -48, radius: 3.2 });
  w.roads.push(
    { fromX: 40, fromZ: -53, toX: 64, toZ: -49, width: 2.9 },
    { fromX: -3, fromZ: 85, toX: 14, toZ: 89, width: 3.25 },
    { fromX: 108, fromZ: 22, toX: 126, toZ: 31, width: 3.05 }
  );
  s.addRoadsideWayfindingDecor(s.root);
  assert.ok(s.root.children.length >= 39, "the stops are still present");
  for (const item of w.colliders) {
    const x = item.x - w.origin.x, z = item.z - w.origin.z;
    assert.equal(s.overlapsRoad(x, z, item.radius), false);
    assert.ok(Math.hypot(x - 58, z + 48) > 3.2 + item.radius);
  }
  for (let i = 0; i <= 8; i++) {
    assert.ok(s.clearFooting(14 + w.origin.x, 89 + i + w.origin.z, 1.38));
    assert.ok(s.clearFooting(126 + i + w.origin.x, 31 + w.origin.z, 1.38));
  }
});

test("well accessories leave the enlarged stone lip clear and do not consume extra seed draws", () => {
  for (const [biome, draws] of [["desert", 3], ["meadow", 1], ["swamp", 1], ["mountain", 1]]) {
    const s = street();
    let used = 0;
    s.addVillageDecor(s.root, { biome, localX: 0, localZ: 0 }, [], () => { used++; return 0.5; });
    assert.equal(used, draws);
    for (const item of s.world.colliders) {
      const d = Math.hypot(item.x - s.world.origin.x, item.z - s.world.origin.z);
      assert.ok(d > 1.32 + item.radius, biome);
    }
  }
});

test("Crownford street furniture stays outside the enlarged castle and church", () => {
  const s = street();
  s.addCrownfordDecor(s.root, { localX: 0, localZ: 0 });
  const castle = new THREE.Box3(new THREE.Vector3(-33.4, 0, 10.2), new THREE.Vector3(-16.6, 8, 25.8));
  const church = new THREE.Box3(new THREE.Vector3(20.1, 0, -11.6), new THREE.Vector3(29.9, 8, 6.7));
  for (const prop of s.root.children) {
    const box = bounds(prop);
    assert.ok(!castle.intersectsBox(box), "castle at " + prop.position.toArray());
    assert.ok(!church.intersectsBox(box), "church at " + prop.position.toArray());
  }
});

test("all six village lanes carry a mounted traveler right up to the well", () => {
  const s = street();
  s.game.npcs = [];
  s.world.villages = [];
  Object.assign(s, {
    settlement, villagePlot, explorationGroundLocalY: () => 0,
    createFriendlyNpc() {}, plantStem: () => new THREE.Group(),
    // The house tests cover the walls. Preserve their poses for attached props.
    addExplorationHouse: (group, x, z, scale, i, biome, y) => ({ rotation: { y } })
  });
  vm.runInContext(source.slice(source.indexOf("  const villageForks ="), source.indexOf("  function roadEntranceForVillage(")), s);
  for (const name of ["addExplorationVillage", "addBramblePatch", "addCharcoalClamp"]) {
    const start = source.indexOf("  function " + name + "(");
    vm.runInContext(source.slice(start, source.indexOf("\n  }", start) + 4), s);
  }
  // Sample the outer limits of the seeded village positions. This varies
  // the approach angle, including the tightly constrained lane in Mistfen.
  const limits = [
    ["meadow", [118, 132], [-98, -86]], ["meadow", [-140, -126], [90, 102]],
    ["mountain", [216, 233], [126, 143]], ["desert", [-208, -190], [-166, -148]],
    ["swamp", [-221, -206], [156, 171]], ["briar", [216, 233], [-120, -103]]
  ];
  for (const [i, [biome, xs, zs]] of limits.entries()) {
    for (const oldX of xs) for (const oldZ of zs) {
      const {x,z}=townSite("village-"+i,oldX,oldZ);
      s.world.colliders.length = 0;
      s.root.clear();
      s.addExplorationVillage(s.root, x, z, () => 0.36, i, biome);
      const village = s.world.villages.at(-1);
      const start = s.villageRoadStart(village);
      const angle = Math.atan2(start.z - z, start.x - x);
      for (let d = 2.75; d < 11; d += 0.125) {
        assert.ok(s.clearFooting(village.x + Math.cos(angle) * d, village.z + Math.sin(angle) * d, 1.38),
          village.name + " at " + [x, z] + " blocked " + d + "m from the well");
      }
    }
  }
});
