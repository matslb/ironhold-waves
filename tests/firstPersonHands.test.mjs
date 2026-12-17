import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { createFirstPersonHands } from "../src/systems/firstPersonHands.js";
import { contactBeat } from "../src/systems/heroMotion.js";
import { buildMarketWeapon } from "../src/systems/marketWeapons.js";

function fixture() {
  const materials = new Proxy({}, { get(target, key) { return target[key] ||= new THREE.MeshStandardMaterial(); } });
  function mesh(geometry, material, x = 0, y = 0, z = 0) {
    const part = new THREE.Mesh(geometry, material);
    part.position.set(x, y, z);
    return part;
  }
  const shapes = {
    materials,
    makeBox: (w, h, d, ...args) => mesh(new THREE.BoxGeometry(w, h, d), ...args),
    makeCylinder: (a, b, h, n, ...args) => mesh(new THREE.CylinderGeometry(a, b, h, n), ...args),
    makeCone: (r, h, n, ...args) => mesh(new THREE.ConeGeometry(r, h, n), ...args)
  };
  const built = [];
  const { scene, camera, update } = createFirstPersonHands({
    ...shapes,
    buildWeaponModel(id) {
      const [hero, kit] = id.split("_");
      const model = buildMarketWeapon(hero, kit, shapes);
      built.push(model);
      return model;
    }
  });
  const shieldPivot = new THREE.Group();
  shieldPivot.name = "heater";
  shieldPivot.add(shapes.makeBox(.91, .89, .11, materials.wood, 0, 0, -.141));
  function pose(character, state = {}, { aspect = 16 / 9, kit = "dawn", time = 0, quiet = false } = {}) {
    const id = character + "_" + kit;
    update(Object.freeze({ character, shieldPivot, ...state }), id, aspect, 1 / 60, time, quiet);
    scene.updateMatrixWorld();
    return scene.getObjectByName(id);
  }
  return { scene, camera, built, pose, shieldPivot };
}

test("first-person kits follow the equipped weapon and leave the hero's shield alone", () => {
  const { scene, built, pose, shieldPivot } = fixture();
  assert.equal(scene.background, null);
  const sword = pose("knight");
  const shield = scene.getObjectByName("heater");
  const rest = shield.getWorldPosition(new THREE.Vector3());
  pose("knight", { blocking: true });
  const guard = shield.getWorldPosition(new THREE.Vector3());
  assert.ok(guard.y > rest.y && guard.z < rest.z && guard.x > rest.x);
  assert.equal(shieldPivot.parent, null);
  assert.ok(shieldPivot.position.length() === 0);
  pose("knight", {}, { kit: "rime" });
  assert.equal(sword.parent, null);
  pose("wizard");
  assert.equal(pose("knight"), sword);
  assert.equal(built.length, 3);
});

test("idle weapons, raised shield and aimed spell keep the reticle clear", () => {
  const { scene, camera, pose } = fixture();
  const sight = new THREE.Raycaster();
  for (const aspect of [4 / 3, 16 / 9, 21 / 9]) {
    for (const [hero, state] of [
      ["knight", {}], ["knight", { blocking: true }], ["wizard", {}],
      ["wizard", { attacking: true, attackKind: "lightning", attackTimer: contactBeat.lightning, attackDuration: 1 }],
      ["ranger", {}], ["sentinel", {}]
    ]) {
      pose(hero, state, { aspect });
      assert.equal(camera.aspect, aspect);
      const visible = [];
      scene.traverseVisible(part => { if (part.isMesh) visible.push(part); });
      sight.setFromCamera({ x: 0, y: 0 }, camera);
      assert.equal(sight.intersectObjects(visible, false).length, 0, hero + " at aspect " + aspect);
    }
  }
});

test("the arrow follows both bowstring segments until each shot's contact beat", () => {
  const { pose } = fixture();
  for (const attackKind of ["arrow", "pierce", "heartseeker"]) {
    const { center, upper, lower, arrow } = pose("ranger").userData.bowString;
    const rest = center.z;
    const shot = t => pose("ranger", { attacking: true, attackKind, attackTimer: t, attackDuration: 1 });
    shot(contactBeat[attackKind] - .002);
    assert.ok(arrow.visible && center.z > rest && arrow.position.equals(center));
    for (const [segment, tip] of [[upper, .48], [lower, -.48]]) {
      const nock = new THREE.Vector3(0, -.5, 0).applyMatrix4(segment.matrix);
      const limb = new THREE.Vector3(0, .5, 0).applyMatrix4(segment.matrix);
      assert.ok(nock.distanceTo(center) < 1e-6);
      assert.ok(limb.distanceTo(new THREE.Vector3(0, tip, .15)) < 1e-6);
    }
    shot(contactBeat[attackKind]);
    assert.equal(arrow.visible, false);
    shot(contactBeat[attackKind] + .08);
    assert.ok(center.z < rest);
    pose("ranger");
    assert.equal(arrow.visible, true);
  }
});

test("quiet motion removes idle sway and preserves combat timing", () => {
  const { pose } = fixture();
  const motion = Object.freeze({ gait: .82, phase: 1, hurt: .4 });
  const quiet = { quiet: true, time: .73 };
  for (const [hero, actionAnim] of [["knight", "slash"], ["wizard", "lightning"], ["ranger", "arrow"], ["sentinel", "thrust"]]) {
    const rest = pose(hero).matrixWorld.clone();
    assert.ok(!pose(hero, { motion }, { time: .73 }).matrixWorld.equals(rest));
    assert.ok(pose(hero, { motion }, quiet).matrixWorld.equals(rest));
    const action = { motion, actionAnim, actionAnimTimer: contactBeat[actionAnim], actionAnimDuration: 1 };
    assert.ok(!pose(hero, action, quiet).matrixWorld.equals(rest));
  }
});

test("eye view draws continuously to the same anchor as the shot's power", () => {
  const { pose } = fixture();
  for (const kind of ["arrow", "pierce", "heartseeker"]) {
    for (const power of [.26,.5,.85,1]) {
      const string = pose("ranger", { draw:{ kind, power } }).userData.bowString;
      assert.equal(string.drawAmount, power);
      assert.ok(Math.abs(string.center.z - (.15 + .51 * power)) < 1e-6);
      assert.ok(string.arrow.visible && string.arrow.position.equals(string.center));
    }
  }
});
