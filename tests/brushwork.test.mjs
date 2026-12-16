import { test } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { createBrushwork, sunSeal } from "../src/systems/brushwork.js";
import { pennant } from "../src/systems/crownringArt.js";
import { valleyWind, swifts } from "../src/systems/valleyWind.js";

function studio() {
  const scene = new THREE.Scene();
  const paint = createBrushwork(scene);
  const camera = new THREE.PerspectiveCamera();
  const [layer] = scene.children;
  function draw() {
    paint.draw(camera);
    const { drawRange, attributes } = layer.geometry;
    assert.equal(layer.visible, drawRange.count > 0);
    assert.ok(drawRange.count <= attributes.position.count);
    assert.equal(drawRange.count % 3, 0);
    return attributes.position.array.slice(0, drawRange.count * 3);
  }
  return { scene, paint, camera, layer, draw };
}

test("bursts use the exact supplied contact and keep a single bounded GPU buffer across resets", () => {
  const { scene, paint, layer, draw } = studio();
  const origin = new THREE.Vector3(4, 6, 8);
  paint.burst(origin, 0xfce78a, 0, "parry");
  origin.set(0,0,0);
  const before = draw();
  assert.ok(before.length > 0);
  assert.ok(before.every((v,i) => v >= [3,5,7][i%3] && v <= [5,7,9][i%3]));
  paint.advance(.09);
  assert.notDeepEqual(draw(), before);
  const store = layer.geometry.attributes.position.array;
  for (let n = 0; n < 10; n++) {
    paint.clear();
    paint.burst(origin, 0xffe091, 2048, "boon");
    assert.equal(draw().length, 256 * 2 * 6 * 3);
    assert.equal(scene.children.length, 1);
    assert.equal(layer.geometry.attributes.position.array, store);
    paint.advance(1.1);
    assert.equal(draw().length, 0);
  }
});

test("trails follow parent transforms, expire on simulation time and split across teleports", () => {
  const { paint, draw, camera } = studio();
  const group = new THREE.Group(), pivot = new THREE.Group();
  group.position.set(0,4,0);
  group.add(pivot);
  const actor = { group, swordPivot: pivot, character: "knight", attacking: true,
    attackTimer: .21, attackDuration: 1, attackKind: "slash" };
  paint.hero(actor);
  assert.equal(draw().length, 0);
  paint.advance(1/30);
  actor.attackTimer += 1/30;
  pivot.rotation.y = .44;
  paint.hero(actor);
  const cut = draw();
  assert.ok(cut.length > 0);
  assert.ok(cut.every((v,i) => i % 3 !== 1 || Math.abs(v-4)<1e-5));
  camera.rotation.y = Math.PI;
  assert.deepEqual(draw(), cut, "turning the camera does not move a blade edge");
  paint.advance(.18);
  assert.equal(draw().length, 0);
  const shot = { type: "lightning", group };
  paint.projectile(shot);
  group.position.x += .5;
  paint.advance(.02);
  paint.projectile(shot);
  assert.ok(draw().length > 0);
  group.position.x += 40;
  paint.advance(.02);
  paint.projectile(shot);
  assert.equal(draw().length, 0);
});

test("reduced motion clears residual strokes and suppresses optional dust, fragments and arrows", () => {
  const { paint, draw } = studio();
  const group = new THREE.Group();
  group.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()));
  paint.scatter({group});
  assert.ok(draw().length > 0);
  paint.reduce(true);
  const arrow = {type:"arrow",group};
  paint.projectile(arrow);
  paint.advance(.04);
  group.position.x++;
  paint.projectile(arrow);
  paint.scatter({group});
  paint.burst(group.position,0xffffff,6,"step");
  assert.equal(draw().length,0);
  paint.burst(group.position,0x85ffea,25,"parry");
  assert.ok(draw().length > 0, "defense cues remain visible");
});

test("the sweep of a raider is confined to the contact window", () => {
  const { paint, draw } = studio();
  const actor = { type:"barbarian", weaponPivot:new THREE.Group(), attackDuration:1, attackType:"heavy" };
  for (const t of [.1,.2,.3,.4,.5]) {
    actor.attackTimer = t;
    actor.weaponPivot.rotation.x = 3*t;
    paint.advance(.1);
    paint.enemy(actor,.58);
    assert.equal(draw().length > 0, t === .5);
  }
  paint.advance(.2);
  assert.equal(draw().length,0);
});

test("spell seals have finite vertices and an exact tip radius", () => {
  const seal = sunSeal(.65,.82,8);
  const points = seal.attributes.position;
  const v = new THREE.Vector3();
  let outer = 0;
  for (let i=0; i<points.count; i++) outer = Math.max(outer, v.fromBufferAttribute(points,i).length());
  assert.ok(Math.abs(outer - .82 * 1.24) < 1e-6);
});

test("pennant seams stay anchored while birds flap and glide without replacing buffers", () => {
  const flag = pennant(THREE);
  const cloth = flag.geometry.attributes.position;
  const pin = new THREE.Vector3().fromBufferAttribute(cloth,0);
  const end = new THREE.Vector3().fromBufferAttribute(cloth,cloth.count-1);
  flag.userData.wave(2,.4);
  assert.deepEqual(new THREE.Vector3().fromBufferAttribute(cloth,0),pin);
  assert.ok(new THREE.Vector3().fromBufferAttribute(cloth,cloth.count-1).distanceTo(end) > .02);
  const birds = swifts();
  const positions = birds.mesh.geometry.attributes.position;
  birds.update(1,true);
  const first = positions.array.slice();
  birds.update(1.04,true);
  assert.ok(positions.array.every(Number.isFinite));
  assert.notDeepEqual(positions.array,first);
  birds.update(2,false);
  assert.equal(birds.mesh.visible,false);
  assert.equal(birds.mesh.geometry.attributes.position,positions);
});

test("canopy motion leaves the shared source paint batchable on the next world seed", () => {
  const wind = valleyWind(), paint = new THREE.MeshStandardMaterial();
  const scene = new THREE.Group();
  const crown = new THREE.Mesh(new THREE.ConeGeometry(),paint);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(),paint.clone());
  const original = wall.material;
  scene.add(crown, wall);
  wind.dressValley(scene,[paint]);
  assert.equal(paint.onBeforeCompile,THREE.Material.prototype.onBeforeCompile);
  assert.notEqual(crown.material,paint);
  assert.equal(wall.material,original);
  const shader = {vertexShader: THREE.ShaderLib.standard.vertexShader, uniforms:{}};
  crown.material.onBeforeCompile(shader);
  wind.update(3.81);
  assert.equal(shader.uniforms.woodcutTime.value,3.81);
  const other = new THREE.Mesh(crown.geometry,paint);
  scene.add(other);
  wind.dressValley(scene,[paint]);
  assert.equal(other.material,crown.material);
});
