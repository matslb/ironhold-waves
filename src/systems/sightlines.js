import * as THREE from "../vendor/three-0.160.0.module.min.js";

// Index the original pieces once, before static batching merges unrelated
// structures into much larger cells. Keep immutable world bounds only.
const CELL = 10;
const cell = p => Math.floor(p / CELL);
const key = (x,z) => x * 65536 + z;

export function indexScenery(root, excluded = [], trunks = [], gates = []) {
  const grid = new Map();
  const skip = new Set(excluded.filter(Boolean));
  const extent = new THREE.Vector3();
  root.updateWorldMatrix(true, true);
  function insert(box) {
    for (let x = cell(box.min.x); x <= cell(box.max.x); x++) {
      for (let z = cell(box.min.z); z <= cell(box.max.z); z++) {
        const id = key(x,z);
        if (!grid.has(id)) grid.set(id, []);
        grid.get(id).push(box);
      }
    }
  }
  for (const box of trunks) insert(box);
  // A closed slab still stops the camera. Keep its fixed footprint, then
  // ignore it after the door sinks below the paving.
  for (const gate of gates) {
    const box = new THREE.Box3().setFromObject(gate).expandByScalar(.16);
    box.gate = gate;
    insert(box);
  }
  function add(node) {
    if ((node !== root && !node.visible) || skip.has(node) || skip.has(node.material)) return;
    if (node.isMesh && !node.isInstancedMesh && !node.material.transparent) {
      const geometry = node.geometry;
      if (!geometry.boundingBox) geometry.computeBoundingBox();
      const box = geometry.boundingBox.clone().applyMatrix4(node.matrixWorld);
      box.getSize(extent);
      // Ignore steps, inlays, paths, herbs and the continuous ground mesh.
      if (extent.y > .36 && Math.max(extent.x,extent.z) < 95 && extent.x + extent.z > .24) {
        box.expandByScalar(.16);
        insert(box);
      }
    }
    for (const child of node.children) add(child);
  }
  add(root);
  return grid;
}

// Highest solid under the mount's body. A no-landing zone such as a
// riverbank can be completely empty at flight height.
export function sceneryTop(grid, x, z, radius) {
  let top = -Infinity;
  for (let i = cell(x - radius); i <= cell(x + radius); i++) {
    for (let j = cell(z - radius); j <= cell(z + radius); j++) {
      const boxes = grid.get(key(i,j));
      if (!boxes) continue;
      for (const box of boxes) {
        if (box.max.y <= top || (box.gate && !box.gate.visible)) continue;
        const dx = Math.max(0, box.min.x - x, x - box.max.x);
        const dz = Math.max(0, box.min.z - z, z - box.max.z);
        if (dx*dx + dz*dz < radius*radius) top = box.max.y;
      }
    }
  }
  return top;
}

const ray = new THREE.Ray(), hit = new THREE.Vector3();
export function safeBoom(grid, eye, desired, ground) {
  ray.origin.copy(eye);
  ray.direction.subVectors(desired,eye);
  let limit = ray.direction.length();
  ray.direction.normalize();
  if (grid) {
    for (let x = cell(Math.min(eye.x,desired.x)); x <= cell(Math.max(eye.x,desired.x)); x++) {
      for (let z = cell(Math.min(eye.z,desired.z)); z <= cell(Math.max(eye.z,desired.z)); z++) {
        const targets = grid.get(key(x,z));
        if (!targets) continue;
        for (const box of targets) {
          if (box.gate && !box.gate.visible) continue;
          if (ray.intersectBox(box,hit) && !box.containsPoint(eye)) {
            limit = Math.min(limit, Math.max(.01, eye.distanceTo(hit) - .13));
          }
        }
      }
    }
  }
  if (ground) {
    for (let d = 0.35; d <= limit + .35; d += .35) {
      ray.at(Math.min(d,limit), hit);
      if (hit.y < ground(hit.x,hit.z) + .32) return Math.max(.01, Math.min(d,limit)-.35);
    }
  }
  return limit;
}

// Follow the authored shoulder camera in free space. When an obstruction
// comes between the player and the camera pull forward immediately, then
// ease back. Keep aim parallel even when pressed right up against a wall.
export function shoulderRig() {
  const eye = new THREE.Vector3(), orbit = new THREE.Vector3(), end = new THREE.Vector3();
  let reach = Infinity, initial = true, zoom = 0;
  return function resolve(camera, look, target, playerPos, eyeY, grid, ground, dt,
      offset = 0, sightPitch = 0, floor = -Infinity) {
    eye.set(playerPos.x, eyeY, playerPos.z);
    if (initial || orbit.distanceToSquared(target) > 400) {
      orbit.copy(target);
      reach = Infinity;
      zoom = offset;
      initial = false;
    }
    const ease = 1 - Math.pow(.00004, dt);
    orbit.lerp(target, ease);
    camera.position.copy(orbit);
    camera.lookAt(look);
    // The reticle sits above centre. Move along its ray after turning the
    // camera so changing distance leaves the same target under the reticle.
    zoom += Math.min((offset - zoom) * ease, 7.5 * dt);
    if (Math.abs(zoom - offset) < .0001) zoom = offset;
    if (zoom) {
      end.set(0, -Math.sin(sightPitch), Math.cos(sightPitch)).applyQuaternion(camera.quaternion);
      end.multiplyScalar(zoom).add(orbit);
      end.y = Math.max(floor, end.y);
    } else end.copy(orbit);
    const limit = safeBoom(grid,eye,end,ground);
    reach = Math.min(limit, reach + dt * 7.5);
    camera.position.subVectors(end,eye).setLength(reach).add(eye);
    camera.userData.zoomOffset = zoom && reach >= eye.distanceTo(end) - .001 ? zoom : 0;
    return reach;
  };
}

// Passing through a crowd should never put the camera inside a bystander.
// Only cull the near foreground, and only below the top of the figure.
export function blocksLens(camera, hero, feet, radius, height) {
  const dx = feet.x - camera.x, dz = feet.z - camera.z;
  if (dx*dx + dz*dz > 3.1 * 3.1) return false;
  const vx = hero.x - camera.x, vz = hero.z - camera.z;
  const lengthSq = vx*vx + vz*vz;
  // At eye level there is no camera boom. Hide a bystander only while
  // the lens is inside their body, including co-op players at a shared spawn.
  if (lengthSq < .01) {
    return dx*dx + dz*dz < radius*radius && camera.y > feet.y && camera.y < feet.y + height;
  }
  const t = (dx*vx + dz*vz) / lengthSq;
  if (t >= .96 || t < 0) return false;
  const y = camera.y + (hero.y + 1.5 - camera.y) * t;
  return y > feet.y && y < feet.y + height &&
    (dx - t*vx)**2 + (dz - t*vz)**2 < radius*radius;
}
