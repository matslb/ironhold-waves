import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { barding } from "../src/systems/market.js";
import { createValleyFolk } from "../src/systems/valleyFolk.js";
import { advanceMount } from "../src/systems/valleyMotion.js";

const paints = new Proxy({}, {
  get: (pool, key) => pool[key] ||= new THREE.MeshStandardMaterial({ map: new THREE.Texture() })
});
const folk = createValleyFolk(paints, {});
function meshes(rig) {
  const parts = [];
  rig.group.traverse(child => { if (child.isMesh) parts.push(child); });
  return parts;
}

for (const type of ["horse", "drake", "courser", "stag"]) {
  test(type + " skins tint the hide and markings independently per rider and reset cleanly", () => {
    const mount = folk[type](), other = folk[type]();
    const base = mount.body.material;
    const parts = meshes(mount).map(mesh => [mesh, mesh.geometry, mesh.material]);
    const colors = new Set();
    const saddle = mount.saddle.material;
    for (const detail of mount.tackDetails) detail.visible = false;
    for (const dye of ["pearl", "ember", "orchid"]) {
      mount.dress(dye, "");
      colors.add(mount.body.material.color.getHex());
      assert.equal(mount.body.material.map, base.map);
      assert.equal(other.body.material, base);
      assert.equal(other.body.material.color.getHex(), 0xffffff);
      assert.equal(mount.saddle.material, saddle);
      assert.ok(mount.tackDetails.every(detail => !detail.visible));
      if (type !== "horse") {
        const fin = type === "drake" ? mount.wings[0] : mount.tail;
        assert.ok(parts.some(([mesh, original]) => mesh.parent === fin &&
          mesh.geometry.attributes.color.array.some((value, i) => value !== original.attributes.color.array[i])));
      }
    }
    assert.equal(colors.size, 3);
    mount.dress("constructor", "__proto__");
    assert.equal(meshes(mount).length, parts.length);
    for (const [mesh, geometry, material] of parts) {
      assert.equal(mesh.geometry, geometry);
      assert.equal(mesh.material, material);
    }
  });

  test(type + " armor follows the head and torso, reuses both meshes and preserves the gait", () => {
    const mount = folk[type](), other = folk[type]();
    const original = new Set(meshes(mount));
    const additions = () => meshes(mount).filter(mesh => !original.has(mesh));
    const variants = new Set();
    for (const armor of Object.keys(barding)) {
      mount.dress("pearl", armor);
      const pieces = additions();
      assert.equal(pieces.length, 2);
      assert.ok(pieces.some(p => p.parent === mount.group));
      assert.ok(pieces.some(p => mount.neck.getObjectById(p.id)));
      for (const piece of pieces) {
        assert.ok(piece.geometry.attributes.position.array.every(Number.isFinite));
        assert.ok(piece.geometry.attributes.normal.array.every(Number.isFinite));
        assert.equal(piece.geometry.attributes.color.count,piece.geometry.attributes.position.count);
        variants.add(piece.geometry);
      }
      mount.dress("ember", armor);
      assert.ok(additions().every(p => pieces.includes(p)));
      for (let i = 0; i < 30; i++) {
        const yaw = Math.sin(i * .13);
        const args = [11, 1 / 60, yaw];
        assert.equal(advanceMount(mount, ...args), advanceMount(other, ...args));
        assert.ok(mount.neck.quaternion.equals(other.neck.quaternion));
        assert.ok(mount.saddle.position.equals(other.saddle.position));
      }
      other.dress("ember", armor);
      assert.equal(mount.body.material, other.body.material);
      assert.ok(pieces.every(p => meshes(other).some(q => p !== q && p.geometry === q.geometry)));
      other.dress("", "");
      assert.equal(additions().length, 2);
    }
    assert.equal(variants.size, 2 * Object.keys(barding).length);
    mount.dress("", "");
    assert.equal(additions().length, 0);
  });
}

test("each mount drives into the ram on contact and returns to its normal stride", async () => {
  const {starwhaleMount} = await import("../src/systems/skyArt.js");
  const {ram} = await import("../src/systems/mountedCombat.js");
  const {effectNames} = await import("../src/systems/foley.js");
  const {mountIds} = await import("../src/systems/mounts.js");
  const {ridePosture} = await import("../src/systems/valleyMotion.js");
  const joint = () => new THREE.Group();
  const actor = { attacking:true, attackKind:"ram", attackDuration:ram.duration,
    motion:{waist:joint(), neck:joint(), mantle:joint(), drape:{morphTargetInfluences:[0]}},
    leftArm:joint(),rightArm:joint() };
  for (const mountId of mountIds) {
    const make = () => Object.assign(mountId === "starwhale" ? starwhaleMount() : folk[mountId](), {mountId});
    const mount = make(), baseline = make();
    assert.ok(effectNames.includes("ram_" + mountId));
    for (const t of [.13,ram.contact,.82,1]) {
      actor.attackTimer = t*ram.duration;
      ridePosture(actor,mount,1/60);
      advanceMount(mount,10,1/60,0,1,null,actor.motion.ram);
      advanceMount(baseline,10,1/60,0);
      const angle = rig => (rig.neck || rig.group).rotation.x;
      const delta = angle(mount) - angle(baseline);
      if (t === 1) assert.equal(delta,0);
      else if (t === ram.contact) assert.ok(delta < -.24,mountId);
      else assert.ok(delta > 0,mountId);
    }
    actor.attackTimer = ram.contact*ram.duration;
    ridePosture(actor,mount,1/60,0,true);
    assert.ok(actor.motion.ram > 0 && actor.motion.ram < .4);
  }
  assert.ok(effectNames.includes("ramImpact"));
});
