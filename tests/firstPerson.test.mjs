import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { EYE_HEIGHT, RETICLE_NDC_Y, SIGHT_OFFSET, placeEyes, setPerspective, sightOffset } from "../src/systems/firstPerson.js";
import { blocksLens } from "../src/systems/sightlines.js";
import { makeInkPass } from "../src/systems/woodcut.js";

test("switching views preserves the sight line at different screen shapes and headings", () => {
  const reticle = { style: {} };
  const feet = new THREE.Vector3(12, 7, -4);
  for (const aspect of [.95, 1.6, 2.25]) {
    const camera = new THREE.PerspectiveCamera(58, aspect, .1, 520);
    const original = camera.projectionMatrix.clone();
    for (const [pitch, yaw] of [[.4, -1.2], [-.2, 0], [-.95, 4]]) {
      setPerspective(camera, reticle, false);
      assert.equal(reticle.style.top, "38%");
      assert.ok(original.equals(camera.projectionMatrix));
      camera.rotation.set(pitch, yaw, 0, "YXZ");
      camera.updateMatrixWorld();
      const aim = new THREE.Vector3(0, RETICLE_NDC_Y, .5).unproject(camera).sub(camera.position).normalize();
      setPerspective(camera, reticle, true);
      placeEyes(camera, feet, yaw, pitch + SIGHT_OFFSET);
      assert.equal(reticle.style.top, "50%");
      assert.ok(camera.getWorldDirection(new THREE.Vector3()).distanceTo(aim) < 1e-9);
      assert.ok(camera.position.distanceTo(new THREE.Vector3(12,7+EYE_HEIGHT,-4)) < 1e-9);
    }
  }
});

test("changing vertical field of view keeps the aim ray aligned in both views", () => {
  const reticle = { style: {} };
  const feet = new THREE.Vector3();
  const camera = new THREE.PerspectiveCamera(58, 3440 / 1440, .1, 520);
  for (const [requested, expected] of [[45, 50], [50, 50], [64, 64], [74, 74], [85, 74], [NaN, 58]]) {
    setPerspective(camera, reticle, false, requested);
    assert.equal(camera.fov, expected);
    assert.equal(reticle.style.top, "38%");
    camera.rotation.set(-.3, .9, 0, "YXZ");
    camera.updateMatrixWorld();
    const aim = new THREE.Vector3(0, RETICLE_NDC_Y, .5).unproject(camera).sub(camera.position).normalize();
    setPerspective(camera, reticle, true, requested);
    assert.equal(camera.fov, expected + 16);
    assert.equal(reticle.style.top, "50%");
    placeEyes(camera, feet, .9, -.3 + sightOffset(requested));
    assert.ok(camera.getWorldDirection(new THREE.Vector3()).distanceTo(aim) < 1e-9);
  }
});

test("level first-person sight passes through each hero's standing eyes or visor", () => {
  const camera = new THREE.PerspectiveCamera();
  const feet = new THREE.Vector3(3, 7, -2);
  for (const character of ["knight", "wizard", "ranger", "sentinel"]) {
    const height = character === "knight" ? 2.17 : 2.125;
    for (const [seat, bob] of [[0, 0], [1.61, .064]]) {
      const base = feet.clone();
      base.y += seat + bob;
      placeEyes(camera, base, 0, 0, bob, character);
      const sight = new THREE.Vector3(feet.x, feet.y + seat + height, feet.z - 1.5);
      assert.ok(Math.abs(sight.project(camera).y) < 1e-9, character);
    }
  }
});

test("mounted view cancels saddle bounce and only clears overlapping bodies", () => {
  const camera = new THREE.PerspectiveCamera();
  const feet = new THREE.Vector3(5, 2, -7);
  placeEyes(camera, feet, 0, 0);
  const position = camera.position.clone();
  feet.y += .064;
  placeEyes(camera, feet, 0, 0, .064);
  assert.ok(camera.position.distanceTo(position) < 1e-9);
  const hides = (x, y) => blocksLens(camera.position, feet, new THREE.Vector3(x, y, -7), .6, 2.6);
  assert.equal(hides(5.1, 2), true);
  assert.equal(hides(5.1, 0), false);
  assert.equal(hides(6, 2), false);
});

test("hands draw over the world without losing its fog, depth or renderer settings", () => {
  const world = new THREE.Scene();
  world.fog = new THREE.FogExp2(0x123456, .05);
  const camera = new THREE.PerspectiveCamera(74, 1.5, .1, 520);
  const hands = { scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(64, 1.5, .1, 8) };
  const original = hands.camera.projectionMatrix.clone();
  let target, fail = false;
  const rendered = [];
  const renderer = {
    autoClear: true, info: { autoReset: true },
    capabilities: { isWebGL2: true }, extensions: { has: () => true },
    getDrawingBufferSize(size) { size.set(640, 480); },
    setRenderTarget(value) { target = value; },
    render(scene, view) {
      if (scene !== hands.scene) {
        rendered.push(scene === world ? "world" : "ink");
        return;
      }
      rendered.push("hands");
      assert.equal(this.autoClear, false);
      assert.equal(this.info.autoReset, false);
      const z = (cam, depth) => new THREE.Vector3(0, 0, -depth).project(cam).z;
      assert.ok(z(view, .3) < z(view, 3));
      assert.ok(z(view, 3) < z(camera, .3));
      if (fail) throw new Error("interrupted");
    }
  };
  const draw = makeInkPass(renderer);
  for (const economy of [true, false]) {
    for (fail of [false, true]) {
      rendered.length = 0;
      if (fail) assert.throws(() => draw(world, camera, economy, hands), /interrupted/);
      else draw(world, camera, economy, hands);
      assert.deepEqual(rendered, economy || fail ? ["world", "hands"] : ["world", "hands", "ink"]);
      assert.ok(original.equals(hands.camera.projectionMatrix));
      assert.equal(world.fog.density, .05);
      assert.equal(renderer.info.autoReset, true);
      assert.equal(renderer.autoClear, true);
      assert.ok(!target);
    }
  }
});
