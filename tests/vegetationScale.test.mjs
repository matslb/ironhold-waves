import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { hashString, quantizeStep, seededRandom } from "../src/core/math.js";
import { cutFir } from "../src/systems/hedgerows.js";

const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
const materials = new Proxy({}, { get(target, key) {
  return target[key] ??= new THREE.MeshStandardMaterial();
} });
const colliders = [];
const context = vm.createContext({
  THREE, Math, materials, up: new THREE.Vector3(0,1,0), firTier: cutFir(), quantizeStep, TAU: 2 * Math.PI,
  autumn: materials.autumn, autumnTip: materials.autumnTip,
  outcrops: Array(5).fill(materials.stone),
  biomeAt: () => "mountain", overlapsRoad: () => false,
  explorationGroundLocalY: (x, z) => .29 * x - .2 * z,
  setExplorationLocalGroundPosition(mesh, x, z, y=0) { mesh.position.set(x, context.explorationGroundLocalY(x,z)+y,z); },
  addExplorationCollider(...args) { colliders.push(args); }
});
for (const [begin, end] of [
  ["function addShadow(", "function explorationToWorld("],
  ["function addCanopyCluster(", "function biomeTerrainInfluence("],
  ["function bough(", "function addCharcoalClamp("],
  ["function addExplorationRock(", "function addValleyDelves("]
]) {
  const start = source.indexOf("  " + begin);
  const stop = source.indexOf("\n  " + end, start);
  assert.ok(start >= 0 && stop > start, begin);
  vm.runInContext(source.slice(start, stop), context);
}

function grow(builder, random, ...args) {
  const root = new THREE.Group();
  colliders.length = 0;
  context[builder](root, 0, 0, random, ...args);
  root.updateMatrixWorld(true);
  return root.children[0];
}

const builders = ["addExplorationTree", "addMountainPine", "addSwampWillow", "addBriarOak",
  "addDesertCactus", "addDryBush", "addReeds", "addBramblePatch", "addExplorationRock"];

// The scattering pass consumes a single stream and checks each earlier collider.
// Verify it arrives at the same point for every species and reserved radius.
function fingerprint(builder) {
  const random = seededRandom("grove:" + builder);
  const samples = [];
  for (let i=0; i<48; i++) {
    grow(builder, random, ...(builder === "addExplorationRock" ? [!!(i%2)] : []));
    samples.push([random(), ...colliders]);
  }
  return hashString(JSON.stringify(samples));
}

test("growth preserves the saved valley’s scatter sequence and collision reservations", () => {
  // Hash of the next random draw and collider after each pre-rescale sample.
  const baseline = [3783298695, 2742137138, 3134013654, 620255132, 930846107,
    1241965864, 1617943370, 3727933770, 1140156541];
  builders.forEach((builder, i) => assert.equal(fingerprint(builder), baseline[i], builder));
});

function bounds(object) {
  return new THREE.Box3().setFromObject(object, true);
}

function radiusOf(object, maxY = Infinity) {
  const point = new THREE.Vector3();
  let radius = 0;
  object.traverse(mesh => {
    if (!mesh.isMesh) return;
    const vertices = mesh.geometry.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      point.fromBufferAttribute(vertices, i).applyMatrix4(mesh.matrixWorld);
      if (point.y < maxY) radius = Math.max(radius, Math.hypot(point.x, point.z));
    }
  });
  return radius;
}

test("mixed-age trees have planted roots, broad crowns and clear mounted sightlines", () => {
  const species = {
    fir: [], oak: [], addMountainPine: [], addSwampWillow: [], addBriarOak: []
  };
  const leaves = new Set(["pine", "pineDeep", "pineSnow", "broadleaf", "broadleafLight",
    "broadleafDeep", "willowLeaf", "briarLeaf", "autumn", "autumnTip"].map(key => materials[key]));
  const camera = 1.85 + Math.sin(.34) * 9.69;
  for (const builder of builders.slice(0,4)) {
    const random = seededRandom("measure:" + builder);
    for (let i = 0; i < 90; i++) {
      const tree = grow(builder, random);
      const footprint = colliders[0][2];
      const { min, max } = bounds(tree);
      const canopy = new THREE.Box3();
      let pine = false;
      tree.traverse(mesh => {
        if (!leaves.has(mesh.material)) return;
        canopy.union(bounds(mesh));
        if (mesh.geometry === context.firTier) pine = true;
      });
      assert.ok(canopy.min.y > camera + .25, builder);
      // The camera uses transformed local bounding boxes with a 16 cm margin.
      const crown = new THREE.Box3().setFromObject(tree.children.at(-1));
      assert.ok(crown.min.y > camera + .16, builder);
      assert.ok(min.y < -.7, builder);
      assert.ok(Math.abs(radiusOf(tree, 4) - footprint) < .05, builder);
      assert.ok(radiusOf(tree) > footprint * 1.2, builder);
      const name = builder === "addExplorationTree" ? (pine ? "fir" : "oak") : builder;
      species[name].push(max.y);
    }
  }
  for (const [name, values] of Object.entries(species)) {
    assert.ok(Math.min(...values) > 8 && Math.max(...values) <= 20, name);
    assert.ok(Math.max(...values) - Math.min(...values) > 3, name);
  }
  assert.ok(Math.max(...species.oak) > 13);
  assert.ok(Math.max(...species.fir) > 16);
  assert.ok(Math.max(...species.addMountainPine) > 19);
});

test("outcrop chips follow the final rotated slope and fit the movement radius", () => {
  const random = seededRandom("slope");
  for (let i = 0; i < 50; i++) {
    const rock = grow("addExplorationRock", random, !!(i%2));
    const radius = colliders[0][2];
    assert.ok(radiusOf(rock) < radius * 1.1 && radiusOf(rock) > radius * .91);
    for (const chunk of rock.children) {
      const { x, y, z } = chunk.getWorldPosition(new THREE.Vector3());
      const ground = context.explorationGroundLocalY(x,z);
      assert.ok(bounds(chunk).min.y < ground && y > ground);
      assert.ok(y - ground < chunk.scale.x * .28);
    }
  }
});

test("reeds carry their seed heads and cactus arms and blooms stay on the plant", () => {
  const random = seededRandom("wet-and-dry");
  const point = (stem, y) => new THREE.Vector3(0,y,0).applyMatrix4(stem.matrixWorld);
  let sawHead = false, tall = false, short = false;
  for (let i = 0; i < 28; i++) {
    const reeds = grow("addReeds", random);
    for (const [index, part] of reeds.children.entries()) {
      const start = point(part, -.5);
      if (part.material === materials.dryBrush) {
        assert.ok(start.distanceTo(point(reeds.children[index-1], .5)) < .05);
        sawHead = true;
      } else {
        assert.ok(start.y < context.explorationGroundLocalY(start.x,start.z));
      }
    }
    const cactus = grow("addDesertCactus", random);
    if (bounds(cactus).max.y > 2) {
      tall = true;
      assert.ok(bounds(cactus).max.y > 6);
    } else short = true;
    assert.ok(radiusOf(cactus, 4.8) <= colliders[0][2] + .001);
    for (const [index, part] of cactus.children.entries()) {
      if (part.material !== materials.flower) continue;
      const centre = point(part, 0);
      assert.ok(cactus.children.some(stem => stem.material === materials.cactus
        && point(stem,.5).distanceTo(centre) < part.scale.y), "bloom " + index);
    }
  }
  assert.ok(tall && short && sawHead);
});
