import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { marketKits } from "../src/content/marketKits.js";
import { buildMarketWeapon } from "../src/systems/marketWeapons.js";
import { createRangerBowPoseSystem } from "../src/systems/rangerBowPose.js";

function mesh(geometry, x, y, z) {
  const result = new THREE.Mesh(geometry);
  result.position.set(x, y, z);
  return result;
}

const helpers = {
  materials: {},
  makeBox: (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), x, y, z),
  makeCylinder: (a, b, h, n, m, x, y, z) => mesh(new THREE.CylinderGeometry(a, b, h, n), x, y, z)
};

test("each kit has distinct geometry, shared across wielders and previews", () => {
  const shapes = new Set();
  for (const [id, { character, affix }] of Object.entries(marketKits)) {
    const weapon = buildMarketWeapon(character, affix, helpers);
    const preview = buildMarketWeapon(character, affix, helpers);
    assert.notEqual(weapon, preview);
    const [frame, inlay] = weapon.children;
    for (const [i, part] of [frame, inlay].entries()) {
      assert.notEqual(part, preview.children[i], id);
      assert.equal(part.geometry, preview.children[i].geometry, id);
      assert.equal(part.material, preview.children[i].material, id);
      const { position, color, normal } = part.geometry.attributes;
      assert.ok(position.count > 0, id + " missing metal or luminous detail");
      for (const attribute of [position, color, normal]) {
        assert.equal(attribute.count, position.count, id);
        assert.ok(attribute.array.every(Number.isFinite), id);
      }
    }
    const profile = frame.geometry.attributes.position.array.join();
    assert.ok(!shapes.has(profile), id + " only recolors another kit");
    shapes.add(profile);
  }
});

test("each ranger bow draws to the fixed nocks without moving a second copy", () => {
  const pose = createRangerBowPoseSystem({ THREE });
  for (const { character, affix } of Object.values(marketKits)) {
    if (character !== "ranger") continue;
    const pivot = new THREE.Group();
    new THREE.Group().add(pivot);
    const bow = buildMarketWeapon(character, affix, helpers);
    const other = buildMarketWeapon(character, affix, helpers).userData.bowString;
    pivot.add(bow);
    const actor = { weaponPivot: pivot, rightArm: new THREE.Group() };
    const drawn = pose(actor, 1, 1, 1);
    assert.equal(drawn.arrow.visible, true);
    assert.ok(drawn.arrow.position.equals(drawn.center));
    assert.strictEqual(drawn.gripOptions.point, drawn.center);
    assert.equal(other.arrow.visible, false);
    assert.deepEqual(other.center.toArray(), [0, 0, .15]);
    for (const [segment, y] of [[drawn.upper, .48], [drawn.lower, -.48]]) {
      segment.updateMatrix();
      const nock = new THREE.Vector3(0, .5, 0).applyMatrix4(segment.matrix);
      assert.ok(nock.distanceTo(new THREE.Vector3(0, y, .15)) < 1e-6, affix);
    }
    pose(actor, 0);
    assert.equal(drawn.arrow.visible, false);
    assert.deepEqual(drawn.center.toArray(), [0, 0, .15]);
  }
});
