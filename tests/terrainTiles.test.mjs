import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { groundHeight, paintValley, tileValley } from "../src/systems/terrain.js";
import { terrainHalf } from "../src/systems/windTrails.js";

test("valley tiles retain every cell, surface normal and painted seam including partial edges", () => {
  const segments = 73, size = segments * 2;
  const plane = new THREE.PlaneGeometry(size, size, segments, segments);
  const { position } = plane.attributes;
  for (let i = 0; i < position.count; i++) {
    position.setZ(i, 8 * Math.sin(i * .3) + 2 * Math.cos(i * .01));
  }
  plane.computeVertexNormals();
  paintValley(THREE, plane, [], () => 0);
  const original = plane.index.array.slice();
  const normals = plane.attributes.normal.array.slice();
  const material = new THREE.MeshStandardMaterial({ vertexColors: true });
  const { root, dispose } = tileValley(THREE, plane, material);
  assert.equal(root.children.length, 4);
  assert.equal(root.userData.staticBatch, false);
  const cells = new Set();
  const point = new THREE.Vector3();
  for (const mesh of root.children) {
    assert.equal(mesh.material, material);
    assert.ok(mesh.receiveShadow && !mesh.castShadow && mesh.frustumCulled);
    const tile = mesh.geometry;
    for (const [name, attribute] of Object.entries(plane.attributes)) {
      assert.equal(tile.attributes[name], attribute);
    }
    const box = new THREE.Box3();
    const indices = tile.index.array;
    for (let i = 0; i < indices.length; i += 6) {
      const first = indices[i];
      const cell = first - Math.floor(first / (segments + 1));
      assert.ok(!cells.has(cell));
      cells.add(cell);
      assert.deepEqual(indices.subarray(i, i + 6), original.subarray(cell * 6, cell * 6 + 6));
    }
    for (const index of indices) {
      point.fromBufferAttribute(position, index);
      box.expandByPoint(point);
      assert.ok(tile.boundingSphere.distanceToPoint(point) < 1e-8);
    }
    assert.ok(box.equals(tile.boundingBox));
  }
  assert.equal(cells.size, segments * segments);
  assert.deepEqual(plane.index.array, original);
  assert.deepEqual(plane.attributes.normal.array, normals);
  root.updateMatrixWorld();
  for (const [x, z] of [[66.9, 67.1], [67.1, 66.9], [71, 71], [0, 0]]) {
    const ray = new THREE.Raycaster(new THREE.Vector3(x, 100, z), new THREE.Vector3(0, -1, 0));
    const [hit] = ray.intersectObject(root);
    assert.ok(Math.abs(hit.point.y - groundHeight(position, size, segments, x, z)) < 1e-6);
  }
  dispose();
});

test("a shoulder camera culls most valley triangles and retains distant 32-bit indices", () => {
  const plane = new THREE.PlaneGeometry(terrainHalf * 2, terrainHalf * 2, terrainHalf, terrainHalf);
  const { root, dispose } = tileValley(THREE, plane, new THREE.MeshStandardMaterial());
  root.updateMatrixWorld();
  const camera = new THREE.PerspectiveCamera(58, 16 / 9, .1, 520);
  camera.position.set(5.6, 3, -7);
  camera.rotation.x = -.2;
  camera.updateMatrixWorld();
  const frustum = new THREE.Frustum().setFromProjectionMatrix(
    new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  const visible = root.children.filter(mesh => frustum.intersectsObject(mesh));
  const count = visible.reduce((sum, mesh) => sum + mesh.geometry.index.count, 0);
  assert.ok(count > 0 && count < plane.index.count / 2);
  const last = root.children.at(-1).geometry.index.array;
  assert.deepEqual(last.slice(-6), plane.index.array.slice(-6));
  dispose();
});

test("teardown releases generated geometry once and preserves caller-owned resources", () => {
  const plane = new THREE.PlaneGeometry(300, 40, 150, 20);
  const material = new THREE.MeshStandardMaterial();
  const { root, dispose } = tileValley(THREE, plane, material);
  new THREE.Scene().add(root);
  const tiles = root.children.map(mesh => mesh.geometry);
  const disposed = [];
  for (const resource of [plane, material, ...tiles]) {
    resource.addEventListener("dispose", () => disposed.push(resource));
  }
  dispose();
  dispose();
  assert.equal(root.parent, null);
  assert.deepEqual(disposed, tiles);
});
