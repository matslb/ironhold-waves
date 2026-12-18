import { STRIKE_AT, DRAGON_VOLLEY_TIMES, enemyMove } from "../src/systems/enemyTactics.js";
import { tickEnemyCombat } from "../src/systems/combat.js";
import { EXPLORATION_ENEMY_DETAIL_DISTANCE_SQ, EXPLORATION_NPC_VISIBLE_DISTANCE_SQ } from "../src/config/gameplay.js";
import { createBestiary } from "../src/systems/bestiary.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

// Use the same geometry and transforms as the browser even when offline.
const modulePath = process.env.CREATURE_MODELS_THREE_MODULE || process.env.CHARACTER_MODELS_THREE_MODULE
  || "../src/vendor/three-0.160.0.module.min.js";
const THREE = await import(modulePath);
const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");

function fixture() {
  const materials = new Proxy({}, { get(target, name) {
    if (!target[name]) { const material = new THREE.MeshStandardMaterial(); material.name = name; target[name] = material; }
    return target[name];
  } });
  materials.dragonWing.side = THREE.DoubleSide;
  const geometries = new Map();
  const cachedPrimitiveGeometry = (name, values, factory) => {
    const key = `${name}:${values}`;
    if (!geometries.has(key)) geometries.set(key, factory());
    return geometries.get(key);
  };
  const mesh = (geometry, material, x = 0, y = 0, z = 0) => {
    const result = new THREE.Mesh(geometry, material); result.position.set(x, y, z); return result;
  };
  const context = {
    THREE, materials, tickEnemyCombat, getCharacterLevel:()=>1, online: { localId: "host" }, DRAGON_VOLLEY_TIMES, foeArt: createBestiary(THREE, materials), cachedPrimitiveGeometry, addShadow: x => x,
    makeBox: (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z),
    makeCylinder: (a, b, h, n, m, x, y, z) => mesh(new THREE.CylinderGeometry(a, b, h, n), m, x, y, z),
    makeSphere: (r, m, x, y, z) => mesh(new THREE.SphereGeometry(r, 20, 14), m, x, y, z),
    makeCone: (r, h, n, m, x, y, z) => mesh(new THREE.ConeGeometry(r, h, n), m, x, y, z),
    clock: { elapsedTime: 0 }, camera: { position: new THREE.Vector3(0, 2, -5) },
    tmpVec: new THREE.Vector3(), lerp: (a, b, t) => a + (b - a) * t,
    clamp: (v, low, high) => Math.max(low, Math.min(high, v))
  };
  const build = name => {
    const start = source.indexOf(`  function ${name}(`);
    assert.ok(start >= 0, `${name} exists`);
    const end = source.indexOf("\n  function ", start + 1);
    return new Function(...Object.keys(context), `${source.slice(start, end)}\nreturn ${name};`)(...Object.values(context));
  };
  context.makeWing = build("makeWing");
  return { context, build };
}
function point(object, x = 0, y = 0, z = 0) { return object.localToWorld(new THREE.Vector3(x, y, z)); }
function close(a, b, label) { assert.ok(a.distanceTo(b) < 1e-6, `${label}: ${a.toArray()} vs ${b.toArray()}`); }
function meshes(root) { const result = []; root.traverse(o => { if (o.isMesh) result.push(o); }); return result; }
function firstFaceHit(group, object) {
  group.updateMatrixWorld(true);
  const target = point(object), origin = target.clone().add(new THREE.Vector3(0, 0, -3));
  const ray = new THREE.Raycaster(origin, new THREE.Vector3(0, 0, 1), 0, 3.1);
  return ray.intersectObjects(meshes(group).filter(m => m.visible && !m.material.transparent), false)[0]?.object;
}

// Closed convex primitives let their actual triangles define a volume. This
// catches visible gaps even when loose world bounding boxes still overlap.
function convexPlanes(mesh) {
  mesh.updateWorldMatrix(true, false);
  const geometry = mesh.geometry, attribute = geometry.attributes.position;
  const vertices = Array.from({ length: attribute.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(attribute, i).applyMatrix4(mesh.matrixWorld));
  const planes = [], index = geometry.index;
  for (let i = 0; i < (index ? index.count : attribute.count); i += 3) {
    const a = vertices[index ? index.getX(i) : i], b = vertices[index ? index.getX(i + 1) : i + 1], c = vertices[index ? index.getX(i + 2) : i + 2];
    const normal = b.clone().sub(a).cross(c.clone().sub(a));
    if (normal.lengthSq() < 1e-16) continue;
    normal.normalize(); planes.push({ normal, offset: -normal.dot(a) });
  }
  return planes;
}
function clearance(planes, point) { return -Math.max(...planes.map(p => p.normal.dot(point) + p.offset)); }

test("dragon neck volumes overlap body/head and every dorsal/tail spike root is embedded in skin", t => {
  const f = fixture(), model = f.build("createDragonModel")(1.06);
  const all = meshes(model.group), skin = all.filter(m => ["dragonScale", "dragonBelly"].includes(m.material.name));
  const planes = new Map(skin.map(m => [m, convexPlanes(m)]));
  const necks = skin.filter(m => m.geometry.type === "CylinderGeometry" && m.position.z < -.7).sort((a, b) => b.position.z - a.position.z);
  const head = skin.find(m => m.geometry.type === "SphereGeometry");
  const chain = [model.body, ...necks, head];
  const overlaps = [];
  for (let i = 0; i < chain.length - 1; i++) {
    const a = chain[i], b = chain[i + 1];
    const axes = [a, b].map(m => {
      const h = m.geometry.parameters.height || 0;
      return [-.5, -.25, 0, .25, .5].map(fraction => point(m, 0, fraction * h));
    });
    const candidates = [...axes.flat(), ...axes[0].flatMap(pa => axes[1].map(pb => pa.clone().add(pb).multiplyScalar(.5)))];
    const overlap = candidates.filter(p => clearance(planes.get(a), p) >= -1e-6 && clearance(planes.get(b), p) >= -1e-6);
    assert.ok(overlap.length > 0, `neck connection ${i} has real volume overlap`);
    const interior = Math.max(...overlap.map(p => Math.min(clearance(planes.get(a), p), clearance(planes.get(b), p))));
    assert.ok(interior > 1e-4, "adjoining segments share interior volume rather than barely touching");
    overlaps.push(interior);
  }
  const spikes = all.filter(m => m.geometry.type === "CylinderGeometry" && m.material.name === "bone" && m.geometry.parameters.height <= .3);
  assert.equal(spikes.length, 13, "dorsal and segmented-tail spikes are present");
  const insertions = spikes.map(spike => {
    const root = point(spike, 0, -spike.geometry.parameters.height / 2);
    const depth = Math.max(...skin.map(m => clearance(planes.get(m), root)));
    assert.ok(depth >= -1e-6, "spike base joins a body/head/tail surface");
    return depth;
  });
  t.diagnostic(`Joint common interior clearances: ${overlaps.map(v => v.toFixed(3)).join(", ")}u; shallowest spike insertion: ${Math.min(...insertions).toFixed(3)}u`);
});

test("dragon neck and tail taper toward their connected head and tail tip", () => {
  const f = fixture(), model = f.build("createDragonModel")(1.06);
  const all = meshes(model.group);
  const necks = all.filter(m => m.geometry.type === "CylinderGeometry" && m.material.name === "dragonScale" && m.position.z < -0.7);
  assert.equal(necks.length, 3);
  for (const neck of necks) {
    const height = neck.geometry.parameters.height;
    const top = point(neck, 0, height / 2), base = point(neck, 0, -height / 2);
    assert.ok(top.z < base.z && top.y > base.y, "neck rises forward toward the head");
  }
  const tailTip = all.find(m => m.geometry.type === "ConeGeometry" && m.position.z > 2);
  const endSegment = all.filter(m => m.geometry.type === "CylinderGeometry" && m.material.name === "dragonScale" && m.position.z > 1).sort((a, b) => b.position.z - a.position.z)[0];
  const apex = point(tailTip, 0, tailTip.geometry.parameters.height / 2);
  const base = point(tailTip, 0, -tailTip.geometry.parameters.height / 2);
  assert.ok(apex.z > base.z, "tail point faces away from the body");
  assert.ok(base.distanceTo(point(endSegment, 0, endSegment.geometry.parameters.height / 2)) < .15, "tip joins the last tapered segment");
});

test("dragon jaw opens down from a fixed throat hinge; facial details remain exposed", () => {
  const f = fixture(), model = f.build("createDragonModel")(1.06);
  const hinge = model.group.worldToLocal(point(model.lowerJaw));
  const lip = model.group.worldToLocal(point(model.lowerJaw, 0, 0, -.48));
  const enemy = { ...model, type: "dragon", velocity: new THREE.Vector3(), speed: 5, state: "fire", attackTimer: .5, attackDuration: 1, wingTime: 0 };
  f.context.foeArt.pose(enemy, .34);
  close(model.lowerJaw.parent.worldToLocal(point(model.lowerJaw)), hinge, "throat hinge stays attached");
  assert.ok(model.lowerJaw.parent.worldToLocal(point(model.lowerJaw, 0, 0, -.48)).y < lip.y - .15, "lower lip drops during fire windup");
  for (const detail of meshes(model.group).filter(m => ["dragonEye", "charcoal"].includes(m.material.name))) {
    assert.ok(firstFaceHit(model.group, detail) === detail, `${detail.material.name} is visible in front of the head/jaws`);
  }
  const horns = meshes(model.group).filter(m => m.geometry.type === "CylinderGeometry" && m.material.name === "bone" && m.position.y > .9 && m.position.z < -1 && m.geometry.parameters.height > .5);
  assert.equal(horns.length, 2);
  for (const horn of horns) {
    const tip = point(horn, 0, horn.geometry.parameters.height / 2), base = point(horn, 0, -horn.geometry.parameters.height / 2);
    assert.ok(tip.y > base.y && Math.abs(tip.x) > Math.abs(base.x), "horns point up and outward");
  }
});

test("dragon wing ribs attach at the shoulder and meet the membrane vertices on both sides", () => {
  const f = fixture(), model = f.build("createDragonModel")(1.06);
  for (const hinge of [model.leftWing, model.rightWing]) {
    const wing = hinge.children[0], all = meshes(wing);
    const membrane = all.find(m => m.geometry.type === "BufferGeometry");
    const positions = membrane.geometry.attributes.position;
    const vertices = Array.from({ length: positions.count }, (_, i) => point(membrane, positions.getX(i), positions.getY(i), positions.getZ(i)));
    const root = vertices[0];
    for (const rib of all.filter(m => m.geometry.type === "CylinderGeometry")) {
      const half = rib.geometry.parameters.height / 2;
      close(point(rib, 0, -half), root, "rib rooted at shoulder");
      assert.ok(vertices.slice(1).some(v => v.distanceTo(point(rib, 0, half)) < 1e-6), "finger meets the membrane edge");
    }
  }
});

test("spider feet meet the ground and all upper/lower joints stay connected through a full gait", () => {
  const f = fixture(), model = f.build("createSpiderModel")(1.32);
  const animate = f.context.foeArt.pose;
  const enemy = { ...model, type: "spider", velocity: new THREE.Vector3(), speed: 3, walkTime: 0, stunned: 0 };
  assert.equal(model.legs.length, 16, "paired limb contract is preserved");
  const checkJoints = () => {
    model.group.updateMatrixWorld(true);
    for (let i = 0; i < model.legs.length; i += 2) {
      const hip = model.legs[i], rig = hip.userData.spiderRig;
      assert.equal(model.legs[i + 1].parent, hip, "knee follows its hip");
      const upperHalf = rig.upper.geometry.parameters.height / 2, lowerHalf = rig.shin.geometry.parameters.height / 2;
      close(point(rig.upper, 0, -upperHalf), point(hip), "upper starts at body socket");
      close(point(rig.upper, 0, upperHalf), point(rig.knee), "upper meets knee");
      close(point(rig.shin, 0, lowerHalf), point(rig.knee), "shin meets knee");
      close(point(rig.shin, 0, -lowerHalf), point(rig.foot), "shin meets toe");
      assert.ok(new THREE.Box3().setFromObject(rig.foot).min.y >= -1e-6, "toe stays above the terrain");
    }
  };
  checkJoints();
  for (let i = 0; i < model.legs.length; i += 2) {
    assert.ok(Math.abs(new THREE.Box3().setFromObject(model.legs[i].userData.spiderRig.foot).min.y) < 1e-6, "rest toe touches terrain");
  }
  enemy.velocity.z = 3;
  for (let frame = 0; frame < 120; frame++) { animate(enemy, 1 / 60); checkJoints(); }
  enemy.velocity.set(0, 0, 0); animate(enemy, 1 / 60);
  model.group.updateMatrixWorld(true);
  for (let i = 0; i < model.legs.length; i += 2) assert.ok(Math.abs(new THREE.Box3().setFromObject(model.legs[i].userData.spiderRig.foot).min.y) < 1e-6, "idle toe settles to terrain");
  for (const eye of meshes(model.group).filter(m => m.material.name === "emberEye")) assert.ok(firstFaceHit(model.group, eye) === eye, "spider eyes clear the carapace");
});

test("every enemy uses a distinct relief mesh with shared geometry and independent combat cues", () => {
  const { build } = fixture();
  const motifs = new Set();
  for (const name of ["Barbarian", "BanditArcher", "Bonewarden", "BriarBeast", "BogLurker", "SandViper", "Spider", "Dragon", "Wisp"]) {
    const create = build("create" + name + "Model");
    const first = create(1), second = create(1.2);
    const details = meshes(first.group).filter(mesh =>
      mesh.name && mesh.geometry.attributes.color && !first.healthRoot.getObjectById(mesh.id));
    assert.ok(details.length, name + " has coloured relief");
    for (const mesh of details) {
      assert.ok(!motifs.has(mesh.geometry), name + " has its own relief");
      motifs.add(mesh.geometry);
      assert.equal(second.group.getObjectByName(mesh.name).geometry, mesh.geometry);
      const { color, position } = mesh.geometry.attributes;
      assert.equal(position.count, color.count);
      assert.ok(position.array.every(Number.isFinite));
    }
    assert.equal(first.hpFill.parent, first.healthRoot);
    assert.equal(first.hpFill.geometry.parameters.width, name === "Dragon" ? 1.01 : 0.82);
    const updateHealth = build("updateEnemyHealthBillboard");
    for (const health of [100, 40, 1, 0]) {
      updateHealth({ ...first, health, maxHealth: 100, type: name.toLowerCase() });
      const w = first.hpFill.geometry.parameters.width / 2;
      assert.ok(Math.abs(first.hpFill.position.x - w * first.hpFill.scale.x + w) < 1e-8,
        name + " health fill stays pinned to the frame as the bar empties");
    }
    assert.notEqual(first.hpFill.material, second.hpFill.material, "changing an elite's bar cannot recolour normal foes");
    if (name !== "Dragon") {
      assert.equal(first.telegraph.visible, false);
      assert.equal(first.telegraph.geometry, second.telegraph.geometry);
      assert.notEqual(first.telegraph.material, second.telegraph.material, "windup pulses remain local");
    }
  }
});

test("archer's draw hand follows the string and the bow stays ahead of the body", () => {
  const { build, context } = fixture();
  context.STRIKE_AT = STRIKE_AT;
  const create = build("createBanditArcherModel");
  const draw = build("updateEnemyAttack");
  const archer = { ...create(1.13), type: "banditArcher", velocity: new THREE.Vector3(), speed: 3,
    state: "draw", attackTimer: 0, attackDuration: 1, attackHitDone: true };
  const { string, hand, arrow, bowPivot } = archer.bow;
  for (let frame = 0; frame < 50; frame++) {
    draw(archer, 1 / 60, enemyMove(archer));
    context.foeArt.pose(archer, 1/60);
    const onString = point(string,0,-string.geometry.parameters.height/2);
    const attached = archer.attackTimer < STRIKE_AT.draw;
    assert.equal(arrow.visible, attached);
    if (attached) {
      close(point(arrow), onString, "nock follows centre of bending string");
      assert.ok(point(hand).distanceTo(onString) < .09, "draw hand keeps contact");
    } else {
      close(onString, point(bowPivot,0,0,-.214), "string snaps to resting line");
    }
    assert.ok(point(string).z < -.39);
  }
});

test("the largest dragon clears the terrain at minimum hover throughout a full wingbeat", () => {
  const { build, context } = fixture();
  const actor = build("createDragonModel")(1.18 * 1.16);
  actor.group.position.y = 2.55 - 0.28;
  const enemy = { ...actor, type: "dragon", speed: 5, velocity: new THREE.Vector3(5, 0, 0), state: "chase", wingTime: 0 };
  const flap = context.foeArt.pose;
  const bounds = new THREE.Box3();
  for (let i = 0; i < 80; i++) {
    flap(enemy, 1 / 120);
    actor.group.updateMatrixWorld(true);
    bounds.setFromObject(actor.group, true);
    assert.ok(bounds.min.y > 0.1, "downstroke and talons remain clear at the lowest bob");
  }
});

function actor(f, type, state, attackType) {
  const name = type[0].toUpperCase() + type.slice(1);
  return {
    ...(type === "sunScorpion" ? f.context.foeArt.delve(type) : f.build("create" + name + "Model")(1.2)),
    type, state, attackType, speed: 3, radius: .81, health: 100, stunned: 0,
    velocity: new THREE.Vector3(), attackTimer: 0, attackDuration: 1
  };
}

test("the warning rim tracks actual reach on slopes and the travelling line arrives at contact", () => {
  const f = fixture(), pose = f.context.foeArt.pose;
  const ground = (x,z) => .117*x - .208*z;
  for (const [type, state, attack, radius] of [
    ["barbarian","attack","heavy",2.96], ["bonewarden","attack","slash",2.66],
    ["spider","lunge",null,2.11], ["wisp","pulse",null,2.65],
    ["banditArcher","draw",null,3.2], ["sandViper","spit",null,3.2], ["wisp","hex",null,3.2]
  ]) {
    const enemy = actor(f,type,state,attack);
    enemy.group.position.set(13,ground(13,5),5);
    enemy.group.rotation.y = -.72;
    const at = STRIKE_AT[attack || state];
    for (const fraction of [0,.5,1]) {
      enemy.attackTimer = at * fraction;
      pose(enemy,1/60,ground);
      const cue = enemy.telegraph;
      assert.equal(cue.visible,true);
      const positions = cue.geometry.attributes.position;
      const world = i => cue.localToWorld(new THREE.Vector3().fromBufferAttribute(positions,i));
      for (let j=0; j<245; j+=5) {
        const p = world(j+2), line = world(j+4);
        assert.ok(Math.abs(Math.hypot(p.x-13,p.z-5) - radius) < 1e-5);
        assert.ok(Math.abs(p.y - ground(p.x,p.z) - .051) < 1e-5);
        if (fraction < 1) assert.ok(Math.hypot(line.x-13,line.z-5) < radius);
        else close(p,line,"travelling line reaches rim");
      }
    }
    enemy.attackTimer = at+.21;
    pose(enemy,1/60,ground);
    assert.equal(enemy.telegraph.visible,false);
  }
});

test("joiner windups pause during stun, then predict all three dragon launches", () => {
  const f = fixture();
  f.context.REMOTE_TELEGRAPH_STATES = new Set(["fire"]);
  const advance = f.build("advanceRemoteAttack");
  const dragon = actor(f,"dragon","fire");
  dragon.stunned = .12;
  advance(dragon,.11);
  assert.equal(dragon.attackTimer,0);
  dragon.stunned = 0;
  for (const [i,at] of DRAGON_VOLLEY_TIMES.entries()) {
    advance(dragon,at - .001 - dragon.attackTimer);
    f.context.foeArt.pose(dragon,1/60);
    assert.equal(dragon.volleyLights.filter(gem => gem.visible).length,3-i);
    advance(dragon,.002);
    f.context.foeArt.pose(dragon,1/60);
    assert.equal(dragon.volleyLights.filter(gem => gem.visible).length,2-i);
    assert.ok(dragon.lowerJaw.rotation.x < -.63);
  }
});

test("grounded walkers carry their weight on a planted sole throughout a stride", () => {
  const f = fixture();
  for (const type of ["barbarian","banditArcher","bogLurker","bonewarden","briarBeast"]) {
    const e = actor(f,type,"chase");
    const feet = (e.quadrupedLegs || [e.leftLeg,e.rightLeg]).map(leg =>
      leg.children.find(part => part.geometry.type === "BoxGeometry" && part.position.y < -.35));
    const box = new THREE.Box3();
    e.velocity.set(-.4,0,-2.1);
    let raised = false;
    for (let i = 0; i < 90; i++) {
      f.context.foeArt.pose(e,1/60);
      e.group.updateMatrixWorld(true);
      const h = feet.map(foot => box.setFromObject(foot,true).min.y);
      raised ||= Math.max(...h) > .077;
      assert.ok(Math.abs(Math.min(...h)) < 1e-6, type + " keeps a sole down");
    }
    assert.ok(raised, type + " lifts a returning foot");
  }
});

test("swing timing places the edge ahead at contact, absorbs a hit and settles back into guard", () => {
  const f = fixture();
  for (const type of ["barbarian","bonewarden","briarBeast","bogLurker"]) {
    for (const kind of ["slash","heavy"]) {
      const e = actor(f,type,"attack",kind);
      const at = STRIKE_AT[kind];
      const pose = t => {
        e.attackTimer = t;
        f.context.foeArt.pose(e,.016);
        if (type === "bogLurker") return point(e.weaponPivot.children[2]);
        return point(e.weaponPivot,0,0,type === "bonewarden" ? -1.8 : type === "briarBeast" ? -.61 : -1.15);
      };
      const guard = pose(0), windup = pose(.62*at), impact = pose(at);
      assert.ok(impact.z < windup.z - .116, type + " " + kind + " drives forward");
      assert.ok(impact.distanceTo(windup) > .26);
      assert.ok(guard.distanceTo(pose(1)) < .019, type + " recovers");
      e.state = "chase";
      e.health = 80;
      f.context.foeArt.pose(e,.057);
      assert.ok(Math.abs(e.chest.parent.rotation.z) > .06, type + " recoils on damage");
      assert.equal(e.telegraph.visible,false);
      assert.equal(e.attackTimer,1);
    }
  }
});

test("the lines appear at lock and trace the projected muzzle paths on slopes", () => {
  const f = fixture();
  const ground = (x,z) => .06*x + .15*z;
  for (const [type,state] of [["banditArcher","draw"],["sandViper","spit"],["dragon","fire"],["wisp","hex"],["sunScorpion","spit"]]) {
    const enemy = actor(f,type,state);
    const move = enemyMove(enemy);
    enemy.aimDistance = 8.3;
    enemy.attackDuration = move.duration;
    enemy.group.position.set(4,ground(4,10) + (type === "dragon" ? 2.82 : 0),10);
    enemy.group.rotation.y = .723;
    enemy.attackTimer = move.duration * STRIKE_AT[state] - .46;
    f.context.foeArt.pose(enemy,1/60,ground);
    const cue = enemy.telegraph;
    const aiming = cue.geometry.drawRange.count;
    enemy.attackTimer += .05;
    f.context.foeArt.pose(enemy,1/60,ground);
    const geometry = cue.geometry;
    const lanes = type === "dragon" ? [0,.25,-.25] : move.spread || [0];
    const count = geometry.drawRange.count - aiming;
    assert.ok(count > 0);
    const start = point(enemy.group,...move.muzzle);
    const goal = point(enemy.group,0,0,-enemy.aimDistance / enemy.group.scale.x);
    const vertex = index => cue.localToWorld(new THREE.Vector3().fromBufferAttribute(geometry.attributes.position,index));
    for (const [i,angle] of lanes.entries()) {
      const first = geometry.index.getX(aiming + count / lanes.length * i);
      const end = geometry.index.getX(aiming + count / lanes.length * (i + 1) - 2);
      const expected = goal.clone().sub(start).applyAxisAngle(new THREE.Vector3(0,1,0),angle);
      expected.y = 0;
      for (const j of [first,end-1]) {
        const left = vertex(j), right = vertex(j+1);
        assert.ok(Math.abs(left.y - ground(left.x,left.z) - .051)<1e-5);
        const centre = left.lerp(right,.5).sub(start);
        centre.y = 0;
        assert.ok(centre.normalize().distanceTo(expected.normalize())<1e-5, type + " " + angle);
      }
    }
  }
});

test("ally chevrons coexist with openings, expire and leave other monsters untouched", () => {
  const { context, build } = fixture();
  const create = build("createSpiderModel"), update = build("updateEnemyHealthBillboard");
  const first = { ...create(1), maxHealth: 50, health: 30, allyHitUntil: 3, openTime: .7 };
  const second = { ...create(1), maxHealth: 50, health: 50 };
  update(first);
  update(second);
  assert.equal(first.healthRoot.userData.ally.visible, true);
  assert.equal(first.healthRoot.userData.openTime.visible, true);
  assert.equal(second.healthRoot.userData.ally, undefined);
  first.followUp = { id: "host", time: 2 };
  update(first);
  assert.equal(first.healthRoot.userData.followUp, undefined, "no prompt for the opener");
  first.followUp.id = "guest";
  update(first);
  assert.equal(first.healthRoot.userData.followUp.visible, true);
  assert.equal(first.healthRoot.userData.ally.visible, false);
  assert.equal(first.healthRoot.userData.openTime.visible, true);
  assert.equal(first.healthRoot.userData.followUp.geometry.attributes.position.count,
    first.healthRoot.userData.ally.geometry.attributes.position.count * 2);
  tickEnemyCombat(first, 2);
  update(first);
  assert.equal(first.healthRoot.userData.followUp.visible, false);
  assert.equal(first.healthRoot.userData.ally.visible, true);
  context.clock.elapsedTime = 3;
  update(first);
  assert.equal(first.healthRoot.userData.ally.visible, false);
});

test("the shield badge leaves marks visible and vanishes for a flanking player", () => {
  const {build} = fixture();
  const foe = {...build("createBonewardenModel")(1), health:80, maxHealth:100, sparkTime:1};
  const update = build("updateEnemyHealthBillboard");
  update(foe,true);
  const {shield, sparkTime} = foe.healthRoot.userData;
  assert.ok(shield.visible && sparkTime.visible && shield.position.x < sparkTime.position.x);
  update(foe,false);
  assert.ok(!shield.visible && sparkTime.visible);
  assert.equal(sparkTime.position.x,0);
});

test("enemy bars use five relative colors and no level text, with independent fills and clear combat cues", () => {
  const {context,build} = fixture();
  context.camera = new THREE.PerspectiveCamera(60, 1.6, .1, 200);
  context.camera.position.set(0,2,-10);
  const update = build("updateEnemyHealthBillboard");
  const create = build("createBonewardenModel");
  const foe = {...create(1), level:11, health:60, maxHealth:100};
  const ally = {...create(1), level:11, health:100, maxHealth:100};
  update(ally,false,11);
  const frame = foe.healthRoot.userData.frame;
  assert.equal(frame.material,ally.healthRoot.userData.frame.material);
  const colors = [[12,"5be78e"],[11,"ffe349"],[10,"ff902d"],[9,"ff902d"],
    [8,"ff4347"],[6,"ff4347"],[5,"c474ff"],[1,"c474ff"],[30,"5be78e"]];
  for (const [heroLevel,expected] of colors) {
    update(foe,false,heroLevel);
    assert.equal(foe.hpFill.material.color.getHexString(),expected);
    assert.equal(ally.hpFill.material.color.getHexString(),"ffe349");
    assert.equal(foe.healthRoot.userData.levelBadge,undefined);
    assert.equal(meshes(foe.healthRoot).length,2);
  }
  const pixels = frame.scale.y * foe.group.scale.x * 720 * context.camera.projectionMatrix.elements[5]
    / (2 * context.camera.position.distanceTo(foe.group.position));
  assert.ok(pixels >= 12 && pixels <= 14.001);
  foe.allyHitUntil = 2;
  foe.sparkTime = 1;
  update(foe,true);
  assert.ok(foe.healthRoot.userData.shield.position.y - .18 > frame.scale.y / 2);
  assert.ok(foe.healthRoot.userData.sparkTime.position.y - .19 > frame.scale.y / 2);
  const cue = foe.healthRoot.userData.ally;
  const xs = cue.geometry.attributes.position;
  for (let i=0; i<xs.count; i++) {
    const x = cue.position.x + xs.getX(i) * cue.scale.x;
    assert.ok(Math.abs(x) > frame.geometry.parameters.width * frame.scale.x / 2);
  }
  foe.level = 35;
  update(foe,false,32);
  assert.equal(foe.hpFill.material.color.getHexString(),"ff4347");
  assert.equal(foe.hpFill.scale.x,.6);
});

test("normal and dragon fills stay inside both brass end caps as health drains", () => {
  const {context,build} = fixture();
  context.camera = new THREE.PerspectiveCamera(60, 1.6, .1, 200);
  const update = build("updateEnemyHealthBillboard");
  for (const name of ["Spider","Dragon"]) {
    const foe = {...build("create" + name + "Model")(1), type:name.toLowerCase(), maxHealth:100};
    for (const level of [2,50]) {
      foe.level = level;
      for (const distance of [5,35]) {
        context.camera.position.set(0,2,-distance);
        for (const health of [100,25,1]) {
          foe.health = health;
          update(foe);
          const fill = foe.hpFill;
          const frame = foe.healthRoot.userData.frame;
          assert.ok(fill.scale.y > frame.scale.y * .65 && fill.scale.y < frame.scale.y);
          assert.equal(fill.material.color.getHexString(),level===2?"ff902d":"c474ff");
          const start = fill.position.x - fill.geometry.parameters.width * fill.scale.x / 2;
          assert.ok(Math.abs(start + frame.geometry.parameters.width / 2) < 1e-8);
          assert.ok(frame.scale.x > 1);
          assert.equal(foe.healthRoot.userData.levelBadge,undefined);
        }
      }
    }
  }
});

test("distant health bars stay wide and slim, then return to native scale up close", () => {
  const {context,build} = fixture();
  const camera = context.camera = new THREE.PerspectiveCamera(60, 1.6, .1, 200);
  const update = build("updateEnemyHealthBillboard");
  const foe = {...build("createSpiderModel")(1), level:22, health:50, maxHealth:100};
  for (const distance of [5,35,49,35,5]) {
    camera.position.set(0,0,-distance);
    update(foe);
    const bar = foe.healthRoot;
    const pixels = 360 * camera.projectionMatrix.elements[5] * bar.scale.x * foe.group.scale.x / distance;
    const width = pixels * foe.hpFill.geometry.parameters.width;
    const height = pixels * bar.userData.frame.scale.y;
    assert.ok(Math.abs(height - (distance === 5 ? 14 : 10)) < 1e-6);
    if (distance === 5) assert.equal(bar.scale.x,1);
    else assert.ok(Math.abs(width - 42) < 1e-6);
    assert.equal(foe.hpFill.scale.x,.5);
  }
});

test("the bar and all its cues disappear at 40 m from the hero, independent of camera zoom", () => {
  const {context,build} = fixture();
  context.camera = new THREE.PerspectiveCamera(60, 1.6, .1, 200);
  const foe = {...build("createDragonModel")(1), type:"dragon", position:new THREE.Vector3(),
    level:22, health:30, maxHealth:100, sparkTime:.5, allyHitUntil:3};
  foe.volleyLights[0].visible=true;
  Object.assign(context, {
    EXPLORATION_ENEMY_DETAIL_DISTANCE_SQ, EXPLORATION_NPC_VISIBLE_DISTANCE_SQ,
    player:{position:new THREE.Vector3(10,2,12)}, game:{enemies:[foe],exploration:{}},
    horizontalDistanceSq:build("horizontalDistanceSq"), updateEnemyHealthBillboard:build("updateEnemyHealthBillboard"),
    cloudLine:100, localPlayerInSharedActivity:()=>false, wallBetween:()=>false,
    crestCovers:()=>true, enemyMove:()=>null, dangerCue:{}
  });
  const update = build("updateEnemyHealthBillboards");
  const root = foe.healthRoot;
  for (const [distance,zoom] of [[39.99,55],[40,25],[40.01,37],[30,50]]) {
    foe.position.set(10,10,12+distance);
    context.camera.position.set(0,0,zoom);
    update();
    assert.ok(foe.group.visible);
    assert.equal(root.visible,distance<40);
    const shown=[];
    root.traverseVisible(obj=>{ if (obj.isMesh) shown.push(obj); });
    if (distance>=40) assert.equal(shown.length,0);
    else for (const cue of [foe.hpFill,root.userData.frame,root.userData.shield,foe.volleyLights[0],root.userData.sparkTime,root.userData.ally]) {
      assert.ok(shown.includes(cue));
    }
    assert.equal(root.userData.levelBadge,undefined);
    assert.equal(foe.hpFill.scale.x,.3);
    assert.equal(foe.hpFill.material.color.getHexString(),"c474ff");
  }
});
