import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { settlement, villagePlot, footprint, wallDistance } from "../src/systems/settlementScale.js";
import { createArchitecture } from "../src/systems/architecture.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

// Exercise the real procedural builders without loading the browser runtime.
// Keep dimensions on the real meshes for the geometric roof and trim checks.
const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
const { Group } = THREE;
const materials = new Proxy({}, { get(target, key) {
  return target[key] ||= new THREE.MeshStandardMaterial();
} });
function primitive(kind, dimensions, material, x, y, z) {
  const [a, b, c, n] = dimensions;
  let geometry;
  switch (kind) {
    case "box": geometry = new THREE.BoxGeometry(a, b, c); break;
    case "cylinder": geometry = new THREE.CylinderGeometry(a, b, c, n); break;
    case "cone": geometry = new THREE.ConeGeometry(a, b, c); break;
    case "sphere": geometry = new THREE.SphereGeometry(a); break;
    case "gable": {
      const outline = new THREE.Shape();
      outline.moveTo(-a / 2, 0); outline.lineTo(a / 2, 0); outline.lineTo(0, b); outline.closePath();
      geometry = new THREE.ExtrudeGeometry(outline, { depth: c, bevelEnabled: false }).translate(0, 0, -c / 2);
      break;
    }
    default: throw new Error(kind);
  }
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return Object.assign(mesh, { kind, dimensions });
}
const colliders = [];
const context = vm.createContext({
  THREE, Math, materials, settlement, footprint, TAU: 2 * Math.PI, cachedPrimitiveGeometry: (_, __, build) => build(),
  meadowHouse: { tileRed: materials.roof, timber: materials.wood, foundation: materials.stone, planter: materials.wood, leaf: materials.leaf },
  meadowHouseStyles: [{ wall: materials.adobe, roof: materials.roof, bloom: materials.bloom, porch: true },
    { wall: materials.adobe, roof: materials.roof, bloom: materials.bloom, porch: false }],
  explorationGroundLocalY() { return 0; },
  setExplorationLocalGroundPosition(object, x, z) { object.position.set(x, context.explorationGroundLocalY(x, z), z); },
  addExplorationCollider(...args) { colliders.push(args); },
  makeBox(w, h, d, material, x, y, z) { return primitive("box", [w, h, d], material, x, y, z); },
  makeGable(w, h, d, material, x, y, z) { return primitive("gable", [w, h, d], material, x, y, z); },
  makeCylinder(rt, rb, h, segments, material, x, y, z) { return primitive("cylinder", [rt, rb, h, segments], material, x, y, z); },
  makeCone(r, h, segments, material, x, y, z) { return primitive("cone", [r, h, segments], material, x, y, z); },
  makeSphere(r, material, x, y, z) { return primitive("sphere", [r], material, x, y, z); }
});
context.architecture = createArchitecture(context);
for (const name of ["offsetFromFacing", "addExplorationHouse", "makeHouseShell", "makePitchedHouseRoof", "addStable", "addEastMeadowStable", "addHorseQuestItems", "addDesertHouse", "addMountainHouse",
  "addCityWalls", "addCurtainWall", "addWallTower", "addGatehouse",
  "addSwampHouse", "addBriarHouse", "addMeadowHouse", "addCityHouse", "addCityChurch", "addCityCastle", "addMerlonRow", "addCrenelRing",
  "makeDecorGroup", "addCart", "addLanternPost", "addBucket", "addBarrel", "addCrateStack", "addTrough",
  "addBench", "addBannerPole", "addTrainingDummy", "addSignpost", "addWoodPile", "addBroom"]) {
  const start = source.indexOf(`  function ${name}(`);
  assert.ok(start >= 0, `builder ${name} exists`);
  const next = source.indexOf("\n  function ", start + 1);
  vm.runInContext(source.slice(start, next < 0 ? undefined : next), context);
}
const close = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1e-9, `${message}: ${actual} vs ${expected}`);

for (const dimensions of [
  { width: 6.05, depth: 5.2, wallWidth: 5, wallDepth: 4.4, wallTop: 2.96, rise: 1.15, thickness: 0.3 },
  { width: 5.9, depth: 5.4, wallWidth: 5.2, wallDepth: 4.6, wallTop: 3.22, rise: 1.15, thickness: 0.22 },
  { width: 5.45, depth: 4.86, wallWidth: 4.6, wallDepth: 4, wallTop: 2.98, rise: 1.05, thickness: 0.26 }
]) {
  test(`pitched roof ${dimensions.wallWidth} x ${dimensions.wallDepth} seals wall, ridge and side gables`, () => {
    const roof = context.makePitchedHouseRoof({ ...dimensions, roofMaterial: materials.roof, wallMaterial: materials.stone });
    const panels = roof.children.filter(mesh => mesh.material === materials.roof);
    const gables = roof.children.filter(mesh => mesh.kind === "gable");
    assert.equal(panels.length, 2); assert.equal(gables.length, 2);
    for (const panel of panels) {
      const undersideAt = z => panel.position.y - Math.tan(panel.rotation.x) * (z - panel.position.z)
        - dimensions.thickness / (2 * Math.cos(panel.rotation.x));
      const sign = Math.sign(panel.position.z);
      close(undersideAt(sign * dimensions.wallDepth / 2), dimensions.wallTop, "roof touches wall top");
      close(undersideAt(0), dimensions.wallTop + dimensions.rise, "both slopes meet at ridge");
      const projectedHalfLength = panel.dimensions[2] * Math.cos(panel.rotation.x) / 2;
      close(panel.position.z - sign * projectedHalfLength, 0, "slope ends at ridge without overrun");
      assert.ok(undersideAt(sign * dimensions.depth / 2) < dimensions.wallTop, "eaves slope outward/down");
    }
    for (const gable of gables) {
      close(gable.rotation.y, Math.PI / 2, "gable faces side wall along roof ridge");
      close(Math.abs(gable.position.x) + gable.dimensions[2] / 2, dimensions.wallWidth / 2, "gable meets side wall");
      close(gable.position.z, 0, "gable spans building depth");
      close(gable.dimensions[0], dimensions.wallDepth, "gable width matches wall depth");
      close(gable.dimensions[1], dimensions.rise, "gable reaches ridge");
    }
  });
}

test("house doors clear the adult hero and match their closed wall openings", () => {
  const builders = ["addDesertHouse", "addMountainHouse", "addSwampHouse", "addBriarHouse", "addMeadowHouse", "addCityHouse"];
  const biomes = ["desert", "mountain", "swamp", "briar", "meadow", "city"];
  for (const [i, biome] of biomes.entries()) {
    colliders.length = 0;
    const root = new Group();
    const house = biome === "city" ? context.addCityHouse(root, 5, 8, .98, 0)
      : context.addExplorationHouse(root, 5, 8, villagePlot(0, 0, () => 0, biome).scale, 0, biome);
    const door = house.children.find(mesh => mesh.kind === "box" && mesh.dimensions[2] <= 0.1
      && mesh.dimensions[0] >= 0.9 && mesh.dimensions[0] <= 1.1 && mesh.dimensions[1] >= 2.4);
    assert.ok(door, `${builders[i]} has an adult-sized door`);
    assert.ok(door.dimensions[1] * house.scale.y > 3.25, biome + " door clears tallest hero's hat");
    assert.ok(door.dimensions[0] * house.scale.x > 1.3, biome + " opening is wider than the hero");
    const shell = house.children.find(child => !child.kind && child.children.length === 6
      && child.children.every(mesh => mesh.kind === "box"));
    assert.ok(shell, `${builders[i]} has a closed shell`);
    const frontLeft = shell.children[2];
    close(Math.abs(frontLeft.position.x) - frontLeft.dimensions[0] / 2, door.dimensions[0] / 2, "side walls touch door edges");
    const header = shell.children[5];
    assert.ok(header.position.y - header.dimensions[1] / 2 <= door.position.y + door.dimensions[1] / 2 + 1e-9,
      `${builders[i]} header meets door top`);
    assert.ok(colliders[0][4].halfX >= 3.3 && colliders[0][4].halfZ >= 2.9, "full-sized lot");
    assert.ok(blockedAt(5, 8, 0), "wall protects interior");
    assert.ok(!blockedAt(5, 8 - 5.4, .62), "front approach is open");
  }
});

test("meadow side window faces outward and porch slopes down onto its support", () => {
  const root = new Group();
  const house = context.addMeadowHouse(root, 0, 0, 1, 0);
  const window = house.children.find(child => !child.kind && child.position.x > 2 && child.children.length === 10);
  assert.ok(window);
  // Its local -Z face must become world +X on the right-hand wall.
  assert.ok(-Math.sin(window.rotation.y) > 0.99);
  const awning = house.children.find(mesh => mesh.kind === "box" && mesh.dimensions[0] === 1.92);
  assert.ok(awning.rotation.x < 0, "front edge descends toward porch posts");
  const frontY = awning.position.y - Math.tan(awning.rotation.x) * (-3.04 - awning.position.z);
  const beam = house.children.find(mesh => mesh.kind === "box" && mesh.dimensions[0] === 1.86);
  assert.ok(frontY - awning.dimensions[1] / (2 * Math.cos(awning.rotation.x)) <= beam.position.y + beam.dimensions[1] / 2 + 0.025);
});

test("desert roof rests directly on the wall course", () => {
  const house = context.addDesertHouse(new Group(), 0, 0, 1, 0);
  const roof = house.children.find(mesh => mesh.kind === "box" && mesh.dimensions[0] === 5.55);
  const shell = house.children.find(child => !child.kind && child.children.length === 6);
  const wall = shell.children[0];
  close(roof.position.y - roof.dimensions[1] / 2, wall.position.y + wall.dimensions[1] / 2, "flat roof contacts walls");
});


test("meadow flower boxes sit directly under their windows and against the wall", () => {
  const house = context.addMeadowHouse(new Group(), 0, 0, 1, 0);
  const planters = house.children.filter(child => !child.kind && child.children.length === 6
    && child.children[0]?.dimensions[0] === 0.78);
  assert.equal(planters.length, 2);
  for (const planter of planters) {
    const window = house.children.find(child => !child.kind && child.children.length === 10
      && child.position.x === planter.position.x);
    assert.ok(window);
    const foliageTop = planter.position.y + planter.children[1].position.y + planter.children[1].dimensions[1] / 2;
    const windowSillBottom = window.position.y - 0.32 - 0.04;
    close(foliageTop, windowSillBottom, "planter fits below sill");
    assert.ok(planter.position.z + planter.children[0].dimensions[2] / 2 >= window.position.z - 0.08,
      "box attaches to facade rather than floating forward");
  }
});


function transformedBoxPoint(object, point) {
  let { x, y, z } = point;
  for (const axis of ["z", "y", "x"]) {
    const angle = object.rotation[axis], c = Math.cos(angle), s = Math.sin(angle);
    if (axis === "z") [x, y] = [x * c - y * s, x * s + y * c];
    if (axis === "y") [x, z] = [x * c + z * s, z * c - x * s];
    if (axis === "x") [y, z] = [y * c - z * s, y * s + z * c];
  }
  return { x: x + object.position.x, y: y + object.position.y, z: z + object.position.z };
}
function boxCorners(object, parent = null) {
  const [width, height, depth] = object.dimensions, points = [];
  for (const x of [-width / 2, width / 2]) for (const y of [-height / 2, height / 2]) for (const z of [-depth / 2, depth / 2]) {
    const point = transformedBoxPoint(object, { x, y, z });
    points.push(parent ? transformedBoxPoint(parent, point) : point);
  }
  return points;
}
function insideFrame(point, frame) {
  return ["x", "y", "z"].every((axis, index) => Math.abs(point[axis] - frame.position[axis]) <= frame.dimensions[index] / 2 + 1e-9);
}

test("meadow corner braces join posts/top plates and clear front and side windows including shutters", () => {
  for (const variant of [0, 1]) {
    const house = context.addMeadowHouse(new Group(), 0, 0, 1, variant);
    const braces = house.children.filter(part => part.kind === "box" && part.material === materials.wood
      && part.dimensions[0] === .14 && (part.rotation.x !== 0 || part.rotation.z !== 0));
    const posts = house.children.filter(part => part.kind === "box" && part.dimensions[1] === 2.72);
    const plates = house.children.filter(part => part.kind === "box" && part.dimensions[1] === .18
      && (part.dimensions[0] === 5.34 || part.dimensions[2] === 4.7));
    const windows = house.children.filter(part => !part.kind && part.children.length === 10);
    assert.equal(braces.length, 6); assert.equal(posts.length, 4); assert.equal(plates.length, 4); assert.equal(windows.length, 3);
    for (const brace of braces) {
      const lower = transformedBoxPoint(brace, { x: 0, y: -brace.dimensions[1] / 2, z: 0 });
      const upper = transformedBoxPoint(brace, { x: 0, y: brace.dimensions[1] / 2, z: 0 });
      assert.ok(posts.some(post => insideFrame(lower, post)), "lower brace end joins a corner post");
      assert.ok(plates.some(plate => insideFrame(upper, plate)), "upper brace end joins a top plate");
      const braceBottom = Math.min(...boxCorners(brace).map(point => point.y));
      for (const window of windows) {
        const windowTop = Math.max(...window.children.flatMap(child => boxCorners(child, window)).map(point => point.y));
        assert.ok(braceBottom - windowTop > .2, "brace clears complete window frame and open shutters");
      }
    }
  }
});


// Catch disconnected details such as floating gate fittings, suspended roof
// ridges and unsupported furniture. Use transformed per-mesh bounds here;
// the exact slope/brace contact tests above cover angled junctions.
test("architectural trim and settlement props connect to a grounded assembly", () => {
  const samples = ["addMeadowHouse", "addDesertHouse", "addMountainHouse", "addSwampHouse", "addBriarHouse",
    "addCityHouse", "addCityCastle", "addCityChurch", "addStable", "addCart", "addLanternPost", "addBucket",
    "addBarrel", "addCrateStack", "addTrough", "addBench", "addBannerPole", "addTrainingDummy",
    "addSignpost", "addWoodPile", "addBroom"];
  const assemblies = samples.map(name => [name, context[name](new Group(), 0, 0, name.endsWith("House") ? 1 : 0, name.endsWith("House") ? 0 : 1)]);
  assemblies.push(["woodshed", context.addMeadowHouse(new Group(), 0, 0, 1, 1)]);
  const well = new Group();
  context.architecture.well(well, "meadow");
  assemblies.push(["well", well]);
  for (const [name, model] of assemblies) {
    model.rotation.y = 0;
    model.updateMatrixWorld(true);
    const bounds = [];
    model.traverse(mesh => {
      if (mesh.isMesh) bounds.push(new THREE.Box3().setFromObject(mesh, true).expandByScalar(0.0001));
    });
    assert.ok(bounds.length, name);
    const supported = bounds.filter(b => b.min.y <= 0);
    for (const box of supported) {
      for (const other of bounds) {
        if (!supported.includes(other) && box.intersectsBox(other)) supported.push(other);
      }
    }
    const loose = bounds.filter(b => !supported.includes(b));
    assert.equal(loose.length, 0, name + " has disconnected parts at " + JSON.stringify(loose.map(b => b.min)));
  }
});

function blockedAt(px, pz, padding) {
  return colliders.some(([x,z,r,,box]) => (box
    ? wallDistance({ x,z,box }, px, pz) : Math.hypot(px-x,pz-z) - r) < padding);
}

test("sanctuary keeps actors clear of the back apse and nave corners while leaving its approach free", () => {
  colliders.length = 0;
  context.addCityChurch(new Group(), 0, 0);
  const blocked = (x, z) => blockedAt(x, z, .62);
  for (const [x, z] of [[0, 8.09], [3.59, 5.59], [-3.59, -5.59], [3.85, 1.47], [1.485, -7.04]]) {
    assert.ok(blocked(x * settlement.church.width, z * settlement.church.width), "unprotected structure at " + [x, z]);
  }
  assert.ok(!blocked(0, -10.5), "Sister Edda's approach stays clear");
  assert.ok(!blocked(5.84, 0), "path alongside the nave stays clear");
});


test("rotated village footprints protect downhill deck corners and projecting woodshed posts", () => {
  const yaw = 0.801, scale = 1.49;
  for (const [biome, px, pz] of [["swamp", 2.85, 2.4], ["meadow", 3.32, 1.05], ["briar", 2.69, 2.31]]) {
    colliders.length = 0;
    const model = context.addExplorationHouse(new Group(), 18, -6, scale, 1, biome, yaw);
    const corner = model.localToWorld(new THREE.Vector3(px, 0, pz));
    assert.ok(blockedAt(corner.x, corner.z, .02), biome);
    const approach = model.localToWorld(new THREE.Vector3(0, 0, -4.7));
    assert.ok(!blockedAt(approach.x, approach.z, .62), biome);
  }
});

for (const [name, entrance] of [["crownford", "north"], ["crownring", "west"]]) {
  test(name + " walls join at every corner and pier, with one passable gate", t => {
    const city = settlement[name], cx = 14, cz = -23;
    // Exercise the stepped wall foundations on a grade, away from the origin.
    // A hollow under a pier and a downhill corner must stay sealed too.
    const pier = city.offset + city.span/2 + settlement.gateTowerWidth*.48;
    const px = cx + (entrance==="west" ? -city.halfX : pier);
    const pz = cz + (entrance==="west" ? pier : -city.halfZ);
    const ground = (x, z) => (x - cx) * .041 + (z - cz) * .027
      - 2.4 * Math.max(0,1-Math.hypot(x-px,z-pz)/2.1)
      + 3.7 * Math.max(0, 1 - Math.hypot(x - cx - city.halfX, z - cz + 9.3) / 4);
    t.mock.method(context, "setExplorationLocalGroundPosition", (object, x, z) => object.position.set(x, ground(x, z), z));
    t.mock.method(context, "explorationGroundLocalY", ground);
    colliders.length = 0;
    const walls = new Group(), stone = [];
    context.addCityWalls(walls, cx, cz, city);
    walls.updateMatrixWorld(true);
    walls.traverseVisible(mesh => {
      if (mesh.isMesh && mesh.material.visible && [materials.cityWall, materials.darkStone].includes(mesh.material)) stone.push(mesh);
    });

    for (const [side, nx, nz] of [["north", 0, -1], ["south", 0, 1], ["west", -1, 0], ["east", 1, 0]]) {
      const end = nz ? city.halfX : city.halfZ;
      const ray = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(-nx, 0, -nz), 0, 8);
      const samples = [];
      for (let u = -end; u <= end; u += .25) samples.push(u);
      if (side === entrance) {
        // Probe immediately beyond each gate tower, even between regular samples.
        const joint = city.span / 2 + settlement.gateTowerWidth + .02;
        samples.push(city.offset - joint, city.offset + joint);
      }
      for (const u of samples) {
        const x = cx + (nz ? u : nx * city.halfX), z = cz + (nx ? u : nz * city.halfZ);
        const gap = side === entrance ? city.span / 2 - Math.abs(u - city.offset) : -Infinity;
        const label = side + " at " + u;
        // The plinth projects slightly into the arch. Sample the rider with
        // its full radius, but check for hairline collision gaps elsewhere.
        if (gap > 1.55) {
          for (let d = -3; d <= 3; d += .5) assert.ok(!blockedAt(x + nx * d, z + nz * d, 1.38), label);
        } else if (gap <= 0) assert.ok(blockedAt(x, z, .01), "missing collider " + label);
        if (gap > 0 && gap < .16) continue;
        for (const height of [.02, 1.55, city.wall * .7]) {
          ray.ray.origin.set(x + nx * 4, ground(x, z) + height, z + nz * 4);
          const hit = ray.intersectObjects(stone, false)[0];
          assert.equal(!!hit, gap <= 0, label + " at height " + height);
          if (Math.abs(u) === end) {
            assert.ok(hit.distance < 4 - city.radius * .8, "missing corner tower " + label);
            assert.ok(blockedAt(x + nx * city.radius, z + nz * city.radius, .01), "missing corner collider " + label);
          }
        }
      }
    }
  });
}

test("both gateways admit a drake and rider without passing through masonry or grille", () => {
  for (const city of [settlement.crownford, settlement.crownring]) {
    colliders.length = 0;
    const gate = context.addGatehouse(new Group(), 0, 0, { span: city.span, height: city.gate, banner: materials.blue });
    const passage = new THREE.Box3(new THREE.Vector3(-1.55, 0, -3), new THREE.Vector3(1.55, 5.57, 3));
    gate.updateMatrixWorld(true);
    gate.traverse(mesh => {
      if (mesh.isMesh) assert.ok(!passage.intersectsBox(new THREE.Box3().setFromObject(mesh, true)), "clear above a drake");
    });
    for (let z = -3; z <= 3; z += .25) assert.ok(!blockedAt(0, z, 1.38));
    assert.ok(blockedAt(city.span/2 + .15, 0, .1));
  }
});

test("townhouses have a full upper storey and civic roofs rise above them", () => {
  const root = new Group();
  const top = model => new THREE.Box3().setFromObject(model, true).max.y;
  const houses = [0,1,2].map(variant => top(context.addCityHouse(root, 0, 0, 1, variant)));
  for (const height of houses) assert.ok(height > 10 && height < 12);
  for (const builder of ["addCityCastle", "addCityChurch"]) {
    assert.ok(top(context[builder](root, 0, 0)) > Math.max(...houses) * 1.65, builder);
  }
});

test("East Meadow has a walkable stable yard and all seven oats in the adjoining fields", () => {
  const origin = {x:180, z:0};
  for (const roll of [0, .5, .999]) {
    const group = new Group(), oats = [];
    const town = {x:100 + roll * 14, z:-175 - roll * 12};
    const game = {exploration:{origin}, npcs:[]};
    Object.assign(context, {game,
      createFriendlyNpc:(x,z,random,radius,name,id)=>({x:x-origin.x,z:z-origin.z,radius,name,id}),
      createQuestItem:(group,id,x,z)=>oats.push({id,x,z})
    });
    colliders.length=0;
    context.addEastMeadowStable(group, town, ()=>roll);
    context.addHorseQuestItems(group, town, ()=>roll);
    const [trainer]=game.npcs;
    assert.equal(trainer.name,"Rowan");
    assert.equal(trainer.id,"horse");
    assert.ok(Math.hypot(trainer.x-5.6,trainer.z+7)>170);
    const stable=group.children[0].position;
    assert.ok(Math.hypot(stable.x-town.x,stable.z-town.z)<22);
    assert.ok(Math.hypot(trainer.x-stable.x,trainer.z-stable.z)<6);
    for (const [x,z,,,box] of colliders) {
      assert.ok(wallDistance({x,z,box},trainer.x,trainer.z)>trainer.radius+.74);
    }
    assert.equal(oats.length,7);
    for (const oat of oats) {
      assert.equal(oat.id,"horse");
      assert.ok(oat.z>stable.z && Math.hypot(oat.x-town.x,oat.z-town.z)<45);
    }
  }
});

test("riders fit between the stable uprights and below the crossbeam", () => {
  colliders.length = 0;
  const stable = context.addStable(new Group(), 0, 0);
  const entrance = new THREE.Box3(new THREE.Vector3(-1.33, 0, -3.5), new THREE.Vector3(1.33, 5.49, -1.2));
  stable.updateMatrixWorld(true);
  stable.traverse(mesh => {
    if (mesh.isMesh) assert.ok(!entrance.intersectsBox(new THREE.Box3().setFromObject(mesh, true)));
  });
  assert.ok(!blockedAt(0,-1.4,1.38));
  assert.ok(blockedAt(0, 2, .62));
});
