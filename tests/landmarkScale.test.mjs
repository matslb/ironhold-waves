import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { beacons, buildBeacon, beaconAt } from "../src/systems/beacons.js";
import { cutHorizon } from "../src/systems/skyline.js";
import { buildStaticWorldBatches } from "../src/systems/staticWorldBatch.js";

function build(mark) {
  const base = new THREE.Group();
  const materials = Object.fromEntries(["wood", "plaster", "stone", "darkStone", "gold", "cityBannerRed",
    "cityRoof", "sandstone", "pineSnow", "broadleafDeep"].map(name => [name, new THREE.MeshStandardMaterial()]));
  function part(shape) {
    return (...args) => {
      const [ink, x = 0, y = 0, z = 0] = args.splice(shape === THREE.CylinderGeometry ? 4 : 3);
      const mesh = new THREE.Mesh(new shape(...args), ink);
      mesh.position.set(x, y, z);
      return mesh;
    };
  }
  const model = buildBeacon(mark, {
    THREE, base, materials, box: part(THREE.BoxGeometry), cylinder: part(THREE.CylinderGeometry),
    cone: part(THREE.ConeGeometry)
  });
  base.updateMatrixWorld(true);
  return { ...model, base, materials };
}

function vertices(root, inspect) {
  const vertex = new THREE.Vector3(), matrix = new THREE.Matrix4();
  root.updateWorldMatrix(true, true);
  root.traverse(node => {
    if (!node.isMesh) return;
    for (let i = 0; i < (node.isInstancedMesh ? node.count : 1); i++) {
      if (node.isInstancedMesh) node.getMatrixAt(i, matrix);
      else matrix.identity();
      matrix.premultiply(node.matrixWorld);
      const p = node.geometry.attributes.position;
      for (let j = 0; j < p.count; j++) inspect(vertex.fromBufferAttribute(p, j).applyMatrix4(matrix), node);
    }
  });
}

test("all five signals clear the treeline while the original travel pads stay clear of the footings", () => {
  const sites = { mill: [16,21,-4], sun: [-149,-131,4], fen: [-161,138,-4], pine: [144,162,-4], thorn: [174,-84,4] };
  for (const mark of beacons) {
    const [x, z, pad] = sites[mark.id];
    assert.deepEqual([mark.x, mark.z], [x,z]);
    assert.equal(beaconAt(x, z + pad, 7), mark);
    const { base, spindle, rotor, y } = build(mark);
    assert.ok(y > 18 && mark.crown >= 16, mark.name);
    let reach = 0, triangles = 0;
    vertices(base, p => {
      if (p.y <= 5.25) reach = Math.max(reach, Math.hypot(p.x, p.z));
    });
    assert.ok(reach > 2 && reach <= 2.6, mark.name + " fits the existing collider");
    base.traverse(mesh => {
      if (!mesh.isMesh) return;
      const { index, attributes } = mesh.geometry;
      triangles += (index || attributes.position).count / 3 * (mesh.isInstancedMesh ? mesh.count : 1);
    });
    assert.ok(triangles < 2000, mark.name + " triangle budget");
    buildStaticWorldBatches({ THREE, root: base, excludeRoots: [spindle, rotor] });
    assert.ok(spindle.parent === base && spindle.children.length);
    if (rotor) assert.ok(rotor.parent === base && rotor.children.length);
  }
});

test("the signal can be read from perpendicular roads and clears both bezels at full bob", () => {
  for (const mark of beacons) {
    const { base, spindle, y, lit } = build(mark);
    const rims = base.children.filter(node => node.geometry?.type === "TorusGeometry");
    assert.equal(rims.length, 2);
    const axes = rims.map(rim => rim.getWorldDirection(new THREE.Vector3()));
    assert.ok(Math.abs(axes[0].dot(axes[1])) < 1e-6);
    assert.equal(spindle.children[0].material, lit);
    const { radius, tube } = rims[0].geometry.parameters;
    for (const rim of rims) assert.equal(rim.position.y, y);
    for (const bob of [-.16, .16]) {
      spindle.position.y = y + bob;
      vertices(spindle, p => {
        const extent = Math.abs(p.y - y) + Math.hypot(p.x, p.z);
        assert.ok(extent < radius - Math.SQRT2 * tube);
      });
    }
  }
});

test("the full sweep of Goldsail clears both the projecting eaves and mounted visitors", () => {
  const { base, rotor, materials } = build(beacons.find(mark => mark.id === "mill"));
  const cap = base.children.find(node => node.material === materials.cityRoof);
  const roof = new THREE.Box3().setFromObject(cap, true);
  let radius = 0, back = -Infinity;
  vertices(rotor, p => {
    radius = Math.max(radius, Math.hypot(p.x, p.y - rotor.position.y));
    back = Math.max(back, p.z);
  });
  assert.ok(radius > 5.5);
  assert.ok(rotor.position.y - radius >= 5.25);
  assert.ok(back < roof.min.z);
  const boss = new THREE.Box3().setFromObject(rotor.children.find(part => part.material === materials.gold), true);
  const axle = base.children.find(part => part.material === materials.wood && part.rotation.x !== 0);
  assert.ok(new THREE.Box3().setFromObject(axle, true).intersectsBox(boss));
});

// Record the panorama's actual mountain edges. The clouds are translucent.
function ridgeProfile() {
  const segments = [];
  let points = [];
  const ctx = {
    globalAlpha: 1, createLinearGradient: () => ({ addColorStop() {} }),
    fillRect() {}, translate() {}, rotate() {}, moveTo() {}, arc() {}, closePath() {}, stroke() {},
    beginPath() { points = []; },
    lineTo(x, y) { points.push([x, y]); },
    fill() {
      if (this.globalAlpha === 1 && points.length > 2) {
        for (let i = 0; i < points.length; i++) segments.push([points[i], points[(i+1) % points.length]]);
      }
    }
  };
  const previous = globalThis.document;
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  let horizon;
  try {
    ({ horizon } = cutHorizon(new THREE.MeshBasicMaterial()));
  } finally {
    if (previous) globalThis.document = previous;
    else delete globalThis.document;
  }
  const { width, height } = horizon.material.map.image;
  const vertexHeight = y => horizon.position.y + (.5 - y / height) * horizon.geometry.parameters.height;
  function at(angle) {
    const u = angle * width / (2 * Math.PI);
    let min = height;
    for (const [[x0, y0], [x1, y1]] of segments) {
      if (x0 === x1 || u < Math.min(x0, x1) || u > Math.max(x0, x1)) continue;
      min = Math.min(min, y0 + (y1 - y0) * (u - x0) / (x1 - x0));
    }
    return vertexHeight(min);
  }
  return { horizon, at, vertexHeight };
}

test("the alpine panorama has high ridges around the open mill pass and no visible seam", () => {
  const { horizon, at, vertexHeight } = ridgeProfile();
  assert.equal(horizon.material.map.image.width, 4096);
  assert.ok(Math.abs(vertexHeight(354)) < .01, "mist meets ground at the horizon");
  assert.ok(Math.abs(at(0) - at(2 * Math.PI)) < .01);
  assert.ok(at(0) > 130 && at(1) > 135, "high walls flank the mill road");
  assert.ok(at(.36) < 100, "sky remains visible above the road from home");
});
