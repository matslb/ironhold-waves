import { createBestiary } from "../src/systems/bestiary.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createArmGripSolver } from "../src/systems/characterGrip.js";

const THREE = await import(process.env.CHARACTER_MODELS_THREE_MODULE || process.env.CHARACTER_GRIP_THREE_MODULE
  || "../src/vendor/three-0.160.0.module.min.js");
const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
function model(scale = 1.17, name = "createBarbarianModel") {
  const start = source.indexOf(`  function ${name}(`);
  const end = source.indexOf("\n  function ", start + 1);
  assert.ok(start >= 0 && end > start);
  const materials = new Proxy({}, { get(target, name) { return target[name] ||= new THREE.MeshStandardMaterial(); } });
  const mesh = (geometry, material, x = 0, y = 0, z = 0) => {
    const result = new THREE.Mesh(geometry, material); result.position.set(x, y, z); return result;
  };
  const context = {
    THREE, materials, foeArt: createBestiary(THREE, materials),
    makeBox: (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z),
    makeCylinder: (a, b, h, n, m, x, y, z) => mesh(new THREE.CylinderGeometry(a, b, h, n), m, x, y, z),
    makeSphere: (r, m, x, y, z) => mesh(new THREE.SphereGeometry(r, 20, 14), m, x, y, z),
    makeCone: (r, h, n, m, x, y, z) => mesh(new THREE.ConeGeometry(r, h, n), m, x, y, z)
  };
  return new Function(...Object.keys(context), `${source.slice(start, end)}\nreturn ${name};`)(...Object.values(context))(scale);
}
function point(object, x = 0, y = 0, z = 0) { return object.localToWorld(new THREE.Vector3(x, y, z)); }
function close(a, b, label) { assert.ok(a.distanceTo(b) < 1e-6, `${label}: ${a.x},${a.y},${a.z} vs ${b.x},${b.y},${b.z}`); }

test("Barbarian bracers remain at their previous rest positions and belong to shoulder arms", () => {
  const actor = model();
  for (const [arm, side] of [[actor.leftArm, -1], [actor.rightArm, 1]]) {
    const rig = arm.userData.gripRig;
    assert.ok(rig.upper && rig.forearm && rig.hand && rig.cuff);
    assert.equal(rig.cuff.parent, arm);
    close(point(rig.cuff), new THREE.Vector3(side * .58 * 1.17, 1.02 * 1.17, -.01 * 1.17), "original bracer position");
    const before = point(rig.cuff);
    arm.rotation.x = -.6;
    assert.ok(point(rig.cuff).distanceTo(before) > .2, "bracer follows its shoulder");
  }
});

test("Barbarian fist and both arm links follow axe rest, slash and heavy poses without changing the weapon", () => {
  const actor = model(), align = createArmGripSolver({ THREE });
  actor.group.position.set(13, 2.4, -8);
  actor.group.rotation.set(.04, .65, 0);
  const rig = actor.rightArm.userData.gripRig;
  const grip = { x: 0, y: 0, z: -.2 };
  const weaponParts = [...actor.weaponPivot.children];
  const originalUpperGeometry = rig.upper.geometry, originalForearmGeometry = rig.forearm.geometry;
  for (const pose of [[-.12, -.3, -.7], [-.18, -.45, -.34], [.52, 1.2, -.34], [-1.25, -.18, .12], [1, -.18, .12]]) {
    actor.weaponPivot.rotation.set(...pose);
    const weaponPosition = point(actor.weaponPivot);
    const target = point(actor.weaponPivot, 0, 0, -.2);
    for (let frame = 0; frame < 30; frame++) assert.equal(align(actor.rightArm, actor.weaponPivot, { point: grip }), true);
    close(point(rig.hand), target, "fist meets leather axe wrap");
    close(point(rig.upper, 0, .2), point(actor.rightArm), "upper arm joins fixed shoulder");
    close(point(rig.upper, 0, -.2), point(rig.forearm, 0, .19), "elbow joins both links");
    close(point(rig.forearm, 0, -.19), point(rig.hand), "forearm joins fist");
    assert.ok(point(rig.cuff).distanceTo(point(rig.hand)) < .3, "bracer stays on the held arm");
    close(point(actor.weaponPivot), weaponPosition, "weapon pivot remains fixed");
    assert.deepEqual([actor.weaponPivot.rotation.x, actor.weaponPivot.rotation.y, actor.weaponPivot.rotation.z], pose);
  }
  assert.deepEqual(actor.weaponPivot.children, weaponParts);
  assert.equal(rig.upper.geometry, originalUpperGeometry); assert.equal(rig.forearm.geometry, originalForearmGeometry);
  assert.equal(originalUpperGeometry.parameters.height, .4); assert.equal(originalForearmGeometry.parameters.height, .38);
});


test("Bonewarden's articulated bones join a fixed shoulder to the existing sword grip through attacks", () => {
  const actor = model(1.1, "createBonewardenModel"), align = createArmGripSolver({ THREE });
  actor.group.position.set(-7, 3.2, 4); actor.group.rotation.y = -.3;
  const rig = actor.rightArm.userData.gripRig;
  assert.equal(rig.upper.parent, actor.rightArm, "upper bone belongs to fixed arm");
  assert.equal(rig.forearm.parent, actor.rightArm, "forearm belongs to fixed arm");
  assert.equal(rig.hand.parent, actor.rightArm, "hand belongs to fixed arm");
  const shoulder = point(actor.rightArm), pivot = point(actor.weaponPivot);
  const weaponChildren = [...actor.weaponPivot.children];
  assert.equal(weaponChildren.length, 5, "loose arm bone removed from sword pivot");
  for (const pose of [[-.12, -.3, -.7], [.52, 1.2, -.34], [-1.25, -.18, .12], [1, -.18, .12]]) {
    actor.weaponPivot.rotation.set(...pose);
    assert.equal(align(actor.rightArm, actor.weaponPivot, { point: { x: 0, y: 0, z: -.4 } }), true);
    close(point(actor.rightArm), shoulder, "shoulder anchor remains fixed");
    close(point(rig.upper, 0, .25), shoulder, "upper bone touches shoulder");
    close(point(rig.upper, 0, -.25), point(rig.forearm, 0, .19), "two bones meet at elbow");
    close(point(rig.forearm, 0, -.19), point(rig.hand), "forearm reaches knuckle hand");
    close(point(rig.hand), point(actor.weaponPivot, 0, 0, -.4), "knuckles hold existing sword wrap");
    close(point(actor.weaponPivot), pivot, "sword pivot position unchanged");
    assert.deepEqual([actor.weaponPivot.rotation.x, actor.weaponPivot.rotation.y, actor.weaponPivot.rotation.z], pose);
  }
  assert.deepEqual(actor.weaponPivot.children, weaponChildren);
});
