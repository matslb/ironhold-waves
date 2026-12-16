import test from "node:test";
import assert from "node:assert/strict";
import { settlement, inSettlement, gateWaypoint, footprint, wallDistance } from "../src/systems/settlementScale.js";

test("scaled parts turn with the house, including contact at a corner or from inside", () => {
  const model = { position: { x: 12, z: 23 }, rotation: { y: Math.PI / 2 }, scale: { x: 2, z: 3 } };
  const [x, z, radius, , box] = footprint(model, 1, 2, 3, 1);
  assert.deepEqual([x, z], [15, 17]);
  assert.equal(radius, Math.hypot(2, 6));
  const normal = {};
  const distance = (dx, dz) => wallDistance({ x, z, box }, x + dx, z + dz, normal);
  assert.ok(Math.abs(distance(9, 6) - 5) < 1e-8);
  assert.ok(Math.hypot(normal.x - .6, normal.z - .8) < 1e-8);
  assert.equal(distance(0, -1), -1);
  assert.ok(Math.abs(normal.x) < 1e-8 && normal.z === -1);
  assert.equal(distance(0, 0), -2);
  assert.ok(Math.abs(Math.hypot(normal.x, normal.z) - 1) < 1e-8);
});

test("the city limits stop at the walls while villages retain their circular reach", () => {
  const town = { x: 50, z: 20, radius: 31, id: "crownring" };
  assert.equal(inSettlement({ x: 80, z: 20 }, town), false);
  assert.equal(inSettlement({ x: 50, z: 48 }, town), false);
  assert.equal(inSettlement({ x: 75, z: 45 }, town), true);
  const village = { ...town, id: "village-4" };
  assert.equal(inSettlement({ x: 80, z: 20 }, village), true);
  assert.equal(inSettlement({ x: 75, z: 45 }, village), false);
});

for (const id of ["crownford", "crownring"]) {
  test(id + " compass leads around closed sides and hands back the objective inside", () => {
    const town = { id, x: 31, z: 75, name: id };
    const plan = settlement[id];
    assert.equal(gateWaypoint({ x: -90, z: 30 }, town, [town]), town);
    for (let i = 0; i < 32; i++) {
      const angle = Math.PI * i / 16;
      const pos = { x: town.x + 66 * Math.sin(angle), z: town.z + 66 * Math.cos(angle) };
      const start = { ...pos };
      for (let step = 0; !inSettlement(pos, town) && step < 900; step++) {
        const goal = gateWaypoint(pos, town, [town]);
        const d = Math.hypot(goal.x - pos.x, goal.z - pos.z);
        assert.ok(d > 0);
        pos.x += .3 * (goal.x - pos.x) / d;
        pos.z += .3 * (goal.z - pos.z) / d;
        const dx = pos.x - town.x, dz = pos.z - town.z;
        if (Math.abs(dx) < plan.halfX + 1.4 && Math.abs(dz) < plan.halfZ + 1.4) {
          const west = plan.entrance === "west";
          assert.ok((west ? dx : dz) < 0);
          assert.ok(Math.abs((west ? dz : dx) - plan.offset) < plan.span / 2 - 1.38);
        }
      }
      assert.ok(inSettlement(pos, town));
      assert.equal(gateWaypoint(pos, town, [town]), town);
      assert.equal(gateWaypoint(pos, start, [town]).label, id + " gate");
    }
  });
}
