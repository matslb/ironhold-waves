import test from "node:test";
import assert from "node:assert/strict";
import { buildStaticWorldBatches } from "../src/systems/staticWorldBatch.js";

const THREE = await import(process.env.STATIC_BATCH_THREE_MODULE
  || "../src/vendor/three-0.160.0.module.min.js");
function material() { return new THREE.MeshStandardMaterial(); }
function triangle({ indexed = true, color = false } = {}) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]), 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1]), 2));
  if (indexed) geometry.setIndex(new THREE.BufferAttribute(new Uint16Array([0, 1, 2]), 1));
  if (color) geometry.setAttribute("color", new THREE.BufferAttribute(new Uint8Array([255, 0, 0, 0, 255, 0, 0, 0, 255]), 3, true));
  return geometry;
}
function batchMeshes(result) {
  const meshes = [];
  result.group.traverse(object => { if (object.isMesh) meshes.push(object); });
  return meshes;
}

test("merging bakes parent/root translations and preserves indexed art, UVs, color, material and flags", () => {
  const root = new THREE.Group(); root.position.set(100, 7, 200);
  const parent = new THREE.Group(); parent.position.set(2, 3, 4); parent.renderOrder = 4;
  root.add(parent);
  const geometry = triangle({ color: true });
  const originalPositions = [...geometry.attributes.position.array];
  const originalBounds = geometry.boundingBox;
  const paint = material();
  let sourceDisposals = 0;
  geometry.dispose = () => { sourceDisposals++; };
  paint.dispose = () => { sourceDisposals++; };
  const first = new THREE.Mesh(geometry, paint); const second = new THREE.Mesh(geometry, paint);
  first.position.x = 3; second.position.x = 5;
  for (const mesh of [first, second]) { mesh.castShadow = true; mesh.receiveShadow = true; mesh.renderOrder = 2; mesh.layers.mask = 5; }
  parent.add(first, second);
  const result = buildStaticWorldBatches({ THREE, root });
  const [merged] = batchMeshes(result);
  assert.equal(result.stats.batches, 1); assert.equal(result.stats.drawCallsSaved, 1);
  assert.deepEqual([...merged.geometry.attributes.position.array], [5, 3, 4, 6, 3, 4, 5, 4, 4, 7, 3, 4, 8, 3, 4, 7, 4, 4]);
  assert.deepEqual([...merged.geometry.index.array], [0, 1, 2, 3, 4, 5]);
  assert.deepEqual([...merged.geometry.attributes.uv.array], [...geometry.attributes.uv.array, ...geometry.attributes.uv.array]);
  assert.equal(merged.geometry.attributes.color.normalized, true);
  assert.ok(merged.geometry.attributes.color.array instanceof Uint8Array);
  assert.deepEqual([...merged.geometry.attributes.color.array], [...geometry.attributes.color.array, ...geometry.attributes.color.array]);
  assert.deepEqual([...geometry.attributes.position.array], originalPositions);
  assert.equal(geometry.boundingBox, originalBounds);
  assert.equal(merged.material, paint); assert.equal(merged.castShadow, true); assert.equal(merged.receiveShadow, true);
  assert.equal(merged.renderOrder, 2); assert.equal(merged.parent.renderOrder, 4); assert.equal(merged.layers.mask, 5);
  assert.equal(first.geometry, geometry); assert.equal(first.position.x, 3);
  assert.equal(parent.parent, null);
  let disposedCount = 0;
  const originalDispose = merged.geometry.dispose.bind(merged.geometry);
  merged.geometry.dispose = () => { disposedCount++; originalDispose(); };
  result.dispose(); result.dispose();
  assert.equal(disposedCount, 1);
  assert.deepEqual(root.children, [parent]); assert.deepEqual(parent.children, [first, second]);
  assert.equal(first.parent, parent); assert.equal(first.matrixAutoUpdate, true);
  assert.equal(result.group.parent, null); assert.equal(sourceDisposals, 0);
});

test("excluded descendants, their ancestors and singletons stay live and retain sibling order on restore", () => {
  const root = new THREE.Group(); const parent = new THREE.Group(); root.add(parent);
  const paint = material(); const geometry = triangle();
  const first = new THREE.Mesh(geometry, paint); const second = new THREE.Mesh(geometry, paint);
  const live = new THREE.Group(); const liveMesh = new THREE.Mesh(geometry, paint); live.add(liveMesh);
  const distant = new THREE.Mesh(geometry, paint); distant.position.x = 100;
  parent.add(first, live, second, distant);
  const result = buildStaticWorldBatches({ THREE, root, excludeRoots: [live] });
  assert.equal(result.stats.batchedMeshes, 2); assert.equal(result.stats.skippedByReason.excluded, 1);
  assert.equal(liveMesh.parent, live); assert.equal(live.matrixAutoUpdate, true); assert.equal(parent.matrixAutoUpdate, true);
  assert.equal(parent.parent, root); assert.equal(distant.parent, parent); assert.equal(distant.matrixAutoUpdate, false);
  result.dispose();
  assert.deepEqual(parent.children, [first, live, second, distant]); assert.equal(distant.matrixAutoUpdate, true);
});

test("transparent, mirrored, callback, shader, morph and child-bearing meshes remain untouched", () => {
  const root = new THREE.Group(); const geometry = triangle(); const paint = material();
  const transparent = new THREE.Mesh(geometry, material()); transparent.material.transparent = true;
  const mirrored = new THREE.Mesh(geometry, paint); mirrored.scale.x = -1;
  const custom = new THREE.Mesh(geometry, paint); custom.onBeforeRender = () => {};
  const shader = new THREE.Mesh(geometry, material()); shader.material.isShaderMaterial = true;
  const childBearing = new THREE.Mesh(geometry, paint); childBearing.add(new THREE.Group());
  const morph = new THREE.Mesh(triangle(), paint); morph.geometry.morphAttributes.position = [geometry.attributes.position];
  const first = new THREE.Mesh(geometry, paint); const second = new THREE.Mesh(geometry, paint);
  root.add(transparent, mirrored, custom, shader, childBearing, morph, first, second);
  const result = buildStaticWorldBatches({ THREE, root });
  assert.equal(result.stats.batchedMeshes, 2);
  for (const mesh of [transparent, mirrored, custom, shader, childBearing, morph]) {
    assert.equal(mesh.parent, root); assert.equal(mesh.visible, true); assert.equal(mesh.matrixAutoUpdate, true);
  }
  assert.equal(result.stats.skippedByReason.reflectedTransform, 1);
  assert.equal(result.stats.skippedByReason.transparent, 1);
  result.dispose();
});

test("non-indexed art respects partial draw ranges and spatial/material/shadow partitions", () => {
  const root = new THREE.Group(); const paint = material();
  const geometry = triangle({ indexed: false });
  for (const [name, attribute] of Object.entries(geometry.attributes)) {
    geometry.setAttribute(name, new THREE.BufferAttribute(new Float32Array([...attribute.array, ...attribute.array]), attribute.itemSize));
  }
  geometry.setDrawRange(3, 3);
  const first = new THREE.Mesh(geometry, paint); const second = new THREE.Mesh(geometry, paint);
  const far = new THREE.Mesh(geometry, paint); far.position.x = -100;
  const alternate = new THREE.Mesh(geometry, material());
  const shadow = new THREE.Mesh(geometry, paint); shadow.castShadow = true;
  root.add(first, second, far, alternate, shadow);
  const result = buildStaticWorldBatches({ THREE, root, cellSize: 16 });
  assert.equal(result.stats.batches, 1); assert.equal(result.stats.batchedMeshes, 2);
  assert.deepEqual([...batchMeshes(result)[0].geometry.index.array], [3, 4, 5, 9, 10, 11]);
  assert.equal(far.parent, root); assert.equal(alternate.parent, root); assert.equal(shadow.parent, root);
  result.dispose();
});

test("large collections split into buffers that fit sixteen-bit indices", () => {
  const root = new THREE.Group(); const paint = material(); const geometry = triangle();
  for (let index = 0; index < 22000; index++) root.add(new THREE.Mesh(geometry, paint));
  const result = buildStaticWorldBatches({ THREE, root });
  assert.equal(result.stats.batches, 2); assert.equal(result.stats.batchedMeshes, 22000);
  assert.equal(result.stats.indices, 66000);
  for (const mesh of batchMeshes(result)) {
    assert.ok(mesh.geometry.attributes.position.count <= 65535);
    assert.ok(mesh.geometry.index.array instanceof Uint16Array);
  }
  result.dispose();
  assert.equal(root.children.length, 22000);
});
