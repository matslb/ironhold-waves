import test from "node:test";
import assert from "node:assert/strict";
import { createArmGripSolver } from "../src/systems/characterGrip.js";

const THREE = await import(process.env.CHARACTER_GRIP_THREE_MODULE
  || "../src/vendor/three-0.160.0.module.min.js");

function fixture(side = 1) {
  const actor = new THREE.Group();
  const arm = new THREE.Group();
  arm.position.set(side * 0.58, 1.72, 0);
  const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.4)); upper.position.y = -0.2;
  const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.38)); forearm.position.y = -0.58;
  const elbow = new THREE.Group(); elbow.position.y = -0.4;
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.18)); cuff.position.y = -0.68;
  const hand = new THREE.Group(); hand.position.y = -0.8;
  arm.userData.gripRig = { upper, forearm, elbow, cuff, hand, upperLength: 0.4, lowerLength: 0.4 };
  arm.add(upper, forearm, elbow, cuff, hand);
  const pivot = new THREE.Group();
  actor.add(arm, pivot);
  return { actor, arm, pivot, upper, forearm, elbow, cuff, hand };
}
function close(actual, expected, label = "point", tolerance = 1e-6) {
  assert.ok(actual.distanceTo(expected) < tolerance, `${label}: (${actual.x}, ${actual.y}, ${actual.z}) vs (${expected.x}, ${expected.y}, ${expected.z})`);
}
function point(object, x = 0, y = 0, z = 0) { return object.localToWorld(new THREE.Vector3(x, y, z)); }
function axisRotation(object, x, y, z, angle) { object.quaternion.setFromAxisAngle(new THREE.Vector3(x, y, z).normalize(), angle); }
function setTarget(f, x, y, z) { f.pivot.position.copy(f.arm.position).add(new THREE.Vector3(x, y, z)); }

test("hand follows a moving handle through actor and existing arm transforms without moving the weapon", () => {
  const align = createArmGripSolver({ THREE });
  const f = fixture();
  f.actor.position.set(13, 4, -9); f.actor.scale.set(1.3, 0.9, 1.1);
  axisRotation(f.actor, 1, 2, 0.2, 0.7);
  axisRotation(f.arm, 1, 0, 1, -0.65);
  axisRotation(f.pivot, 1, 2, 3, 0.4);
  f.pivot.position.set(0.66, 1.12, -0.04);
  const grip = { x: 0, y: 0, z: -0.1 };
  const before = point(f.pivot, grip.x, grip.y, grip.z);
  const position = { ...f.pivot.position }; const rotation = { ...f.pivot.quaternion };
  assert.equal(align(f.arm, f.pivot, { point: grip }), true);
  close(point(f.hand), before, "hand at handle");
  assert.deepEqual({ ...f.pivot.position }, position);
  assert.deepEqual({ ...f.pivot.quaternion }, rotation);
  f.pivot.position.z -= 0.42;
  align(f.arm, f.pivot, { point: grip });
  close(point(f.hand), point(f.pivot, grip.x, grip.y, grip.z), "moving grip");
});

test("both cylinder links join shoulder, elbow and hand despite different original geometry lengths", () => {
  const align = createArmGripSolver({ THREE }); const f = fixture();
  setTarget(f, 0.1, -0.5, -0.05);
  align(f.arm, f.pivot);
  close(point(f.upper, 0, 0.2), point(f.arm), "upper at shoulder");
  close(point(f.upper, 0, -0.2), point(f.elbow), "upper at elbow");
  close(point(f.forearm, 0, 0.19), point(f.elbow), "forearm at elbow");
  close(point(f.forearm, 0, -0.19), point(f.hand), "forearm at hand");
  assert.ok(f.cuff.position.distanceTo(f.hand.position) < 0.13);
});

test("mirrored neutral elbows bend outward and back instead of across the torso", () => {
  const align = createArmGripSolver({ THREE }); const right = fixture(1); const left = fixture(-1);
  setTarget(right, 0, -0.5, 0); setTarget(left, 0, -0.5, 0);
  align(right.arm, right.pivot, { side: 1 }); align(left.arm, left.pivot, { side: -1 });
  assert.ok(right.elbow.position.x > 0); assert.ok(left.elbow.position.x < 0);
  assert.ok(right.elbow.position.z > 0); assert.ok(left.elbow.position.z > 0);
  assert.ok(Math.abs(right.elbow.position.x + left.elbow.position.x) < 1e-9);
  assert.ok(Math.abs(right.elbow.position.z - left.elbow.position.z) < 1e-9);
});

test("unreachable attacks stretch links evenly without accumulating scale or changing shared geometry", () => {
  const align = createArmGripSolver({ THREE }); const f = fixture();
  const upperGeometry = f.upper.geometry; const lowerGeometry = f.forearm.geometry;
  setTarget(f, 0.15, -0.7, -1.1);
  for (let frame = 0; frame < 200; frame++) align(f.arm, f.pivot);
  close(point(f.hand), point(f.pivot), "extended grip");
  close(point(f.upper, 0, -0.2), point(f.elbow), "extended upper");
  close(point(f.forearm, 0, -0.19), point(f.hand), "extended forearm");
  const expectedLength = new THREE.Vector3(0.15, -0.7, -1.1).length() / 2;
  assert.ok(Math.abs(f.upper.scale.y - expectedLength / 0.4) < 1e-9);
  assert.ok(Math.abs(f.forearm.scale.y - expectedLength / 0.38) < 1e-9);
  assert.equal(f.upper.geometry, upperGeometry); assert.equal(f.forearm.geometry, lowerGeometry);
  assert.equal(upperGeometry.parameters.height, 0.4); assert.equal(lowerGeometry.parameters.height, 0.38);
  setTarget(f, 0, -0.5, 0); align(f.arm, f.pivot);
  assert.ok(Math.abs(f.upper.scale.y - 1) < 1e-9);
});

test("folded and bend-axis-aligned targets remain finite; absent rigs are harmless", () => {
  const align = createArmGripSolver({ THREE }); const f = fixture();
  for (const target of [[0, 0, 0], [0.5, 0, 0.325], [0, -1e-8, 0]]) {
    setTarget(f, ...target); assert.equal(align(f.arm, f.pivot), true);
    close(point(f.hand), point(f.pivot));
    for (const object of [f.upper, f.forearm, f.elbow, f.hand]) {
      assert.ok(Number.isFinite(object.position.x + object.position.y + object.position.z));
      assert.ok(Number.isFinite(object.quaternion.x + object.quaternion.y + object.quaternion.z + object.quaternion.w));
    }
  }
  assert.equal(align(new THREE.Group(), f.pivot), false);
  assert.equal(align(f.arm, null), false);
});
