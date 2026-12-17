import { rangerShot, rangerParting } from "../src/systems/heroMotion.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRangerBowPoseSystem } from "../src/systems/rangerBowPose.js";
import { createArmGripSolver } from "../src/systems/characterGrip.js";

const THREE = await import(process.env.RANGER_BOW_THREE_MODULE
  || "../src/vendor/three-0.160.0.module.min.js");
const runtime = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
function source(name) { const start = runtime.indexOf(`  function ${name}(`); return runtime.slice(start, runtime.indexOf("\n  function ", start + 1)); }
function builders() {
  const materials = new Proxy({}, { get() { return new THREE.MeshStandardMaterial(); } });
  const cached = new Map();
  const makeBox = (w, h, d, material, x, y, z) => {
    const key = [w, h, d].join(); if (!cached.has(key)) cached.set(key, new THREE.BoxGeometry(w, h, d));
    const mesh = new THREE.Mesh(cached.get(key), material); mesh.position.set(x, y, z); return mesh;
  };
  const makeCylinder = (a, b, h, segments, material, x, y, z) => { const mesh = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, segments), material); mesh.position.set(x, y, z); return mesh; };
  const makeSphere = (r, material, x, y, z) => { const mesh = new THREE.Mesh(new THREE.SphereGeometry(r), material); mesh.position.set(x, y, z); return mesh; };
  return new Function("THREE", "materials", "makeBox", "makeCylinder", "makeSphere", "addShadow", `${source("buildRangerWeapon")}\nreturn buildRangerWeapon;`)(THREE, materials, makeBox, makeCylinder, makeSphere, object => object);
}
function actor(weapon) {
  const root = new THREE.Group(); const pivot = new THREE.Group(); pivot.position.set(-0.7, 1, -0.08); pivot.add(weapon); root.add(pivot);
  function arm(side) {
    const arm = new THREE.Group(); arm.position.set(side * 0.55, 1.74, 0);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.38)); upper.position.y = -0.19;
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.36)); forearm.position.y = -0.56;
    const hand = new THREE.Group(); hand.position.y = -0.79;
    arm.add(upper, forearm, hand); arm.userData.gripRig = { upper, forearm, hand, upperLength: 0.38, lowerLength: 0.4 }; root.add(arm); return arm;
  }
  return { root, weaponPivot: pivot, leftArm: arm(-1), rightArm: arm(1), character: "ranger" };
}
function point(object, x = 0, y = 0, z = 0) { return object.localToWorld(new THREE.Vector3(x, y, z)); }
function close(a, b) { assert.ok(a.distanceTo(b) < 1e-6, `endpoint separation ${a.distanceTo(b)}`); }

test("all three Ranger kits have two shared string boxes that join tips and the drawn midpoint", () => {
  const build = builders(); const update = createRangerBowPoseSystem({ THREE }); let cachedGeometry;
  for (const kit of ["ranger_ash_bow", "ranger_roadwarden_bow", "ranger_crownring_recurve", "ranger_briarstring_bow"]) {
    const weapon = build(kit); const a = actor(weapon); const string = update(a, 1);
    assert.equal(string.upper.geometry, string.lower.geometry);
    if (cachedGeometry) assert.equal(string.upper.geometry, cachedGeometry); else cachedGeometry = string.upper.geometry;
    assert.equal(cachedGeometry.parameters.height, 1);
    for (const [mesh, tip] of [[string.upper, 0.48], [string.lower, -0.48]]) {
      close(point(mesh, 0, 0.5), point(weapon, 0, tip, 0.15));
      close(point(mesh, 0, -0.5), point(weapon, string.center.x, string.center.y, string.center.z));
    }
    assert.ok(string.center.distanceTo(new THREE.Vector3(0, 0, 0.15)) > 0.3);
  }
});

test("local and remote shot/parting poses lift the bow and keep both hands within two-link reach", () => {
  const align = createArmGripSolver({ THREE }); const build = builders();
  for (const kind of ["arrow", "pierce", "heartseeker", "parting"]) {
    const a = actor(build("ranger_crownring_recurve"));
    a.root.position.set(13, 4, -7); a.root.scale.set(1.2, 0.9, 1.1); a.root.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.8);
    for (let frame = 0; frame <= 100; frame++) {
      const t = frame / 100;
      if (kind === "parting") rangerParting(a, Math.pow(1 - t, 0.6)); else rangerShot(a, t, kind);
      const string = a.weaponPivot.children[0].userData.bowString;
      const leftTarget = a.leftArm.worldToLocal(point(a.weaponPivot, 0, 0, -0.1));
      assert.ok(leftTarget.length() <= 0.78 + 1e-6, `${kind} bow hand reach`);
      align(a.leftArm, a.weaponPivot, { side: -1, point: { x: 0, y: 0, z: -0.1 } });
      if (string.drawAmount > 0) {
        const target = point(a.weaponPivot.children[0], string.center.x, string.center.y, string.center.z);
        assert.ok(a.rightArm.worldToLocal(target.clone()).length() <= 0.78 * 0.98 + 1e-6, `${kind} string hand reach`);
        align(a.rightArm, a.weaponPivot.children[0], string.gripOptions);
        close(point(a.rightArm.userData.gripRig.hand), target);
      }
      if ((kind === "parting" && frame === 0) || (kind !== "parting" && frame === 50)) assert.ok(a.weaponPivot.position.y > 1.59, `${kind} chest-height bow`);
    }
  }
});

test("idle or mounted reset releases the string hand and restores arm children while authored group easing stays intact", () => {
  const update = createRangerBowPoseSystem({ THREE }); const align = createArmGripSolver({ THREE }); const a = actor(builders()("ranger_ash_bow"));
  const rig = a.rightArm.userData.gripRig; const rest = [rig.upper.position.clone(), rig.forearm.position.clone(), rig.hand.position.clone()];
  const string = update(a, 1); align(a.rightArm, a.weaponPivot.children[0], string.gripOptions);
  a.rightArm.rotation.x = -0.7;
  update(a, 0, 0.2);
  assert.equal(string.drawAmount, 0); assert.equal(a.rightArm.rotation.x, -0.7);
  close(rig.upper.position, rest[0]); close(rig.forearm.position, rest[1]); close(rig.hand.position, rest[2]);
  assert.ok(a.weaponPivot.position.y > 1 && a.weaponPivot.position.y < 1.62);
  close(string.center, new THREE.Vector3(0, 0, 0.15));
  for (let frame = 0; frame < 100; frame++) update(a, 0, 0.2);
  assert.ok(Math.abs(a.weaponPivot.position.y - 1) < 1e-6); assert.ok(Math.abs(a.weaponPivot.position.z + 0.08) < 1e-6);
  assert.equal(string.upper.geometry.parameters.height, 1);
});

test("a held shot pulls the actual nock farther with each increase in power", () => {
  for (const kind of ["arrow", "pierce", "heartseeker"]) {
    const a = actor(builders()("ranger_ash_bow"));
    a.weaponPivot.scale.y = 1.32;
    const string = a.weaponPivot.children[0].userData.bowString;
    let last = 0;
    for (const power of [.26, .4, .62, .8, .97, 1]) {
      a.draw = {kind, power};
      rangerShot(a, 0, kind);
      const distance = string.center.distanceTo(new THREE.Vector3(0, 0, .15));
      assert.ok(distance > last, kind + " at " + power);
      assert.equal(string.drawAmount, power);
      close(string.arrow.position, string.center);
      assert.ok(string.arrow.visible);
      last = distance;
    }
  }
});
