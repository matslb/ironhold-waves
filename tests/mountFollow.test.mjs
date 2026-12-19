import test from "node:test";
import assert from "node:assert/strict";
import { combatFollowTarget, mountIds, followDistances } from "../src/systems/mounts.js";

const player = { x: 3, y: 0, z: 5 };
const chaser = { position: { x: 3, z: -7 }, state: "chase", targetId: "me" };
function target(mount, enemies = [chaser], teleport = false) {
  const out = {};
  return combatFollowTarget(mount, player, enemies, "me", teleport, out) ? out : null;
}

test("mounts step sideways first, then follow within riding reach on the same side", () => {
  for (const id of mountIds) for (const side of [-1, 1]) {
    const mount = { ...followDistances(id, side === 1), position: { x: player.x + side, z: player.z + 6 * side } };
    const step = target(mount);
    assert.equal(step.z, mount.position.z);
    assert.ok((step.x - player.x) * side > 3);
    mount.position = step;
    const beside = target(mount);
    assert.equal(beside.z, player.z);
    const offset = (beside.x - player.x) * side;
    assert.ok(offset > mount.minFollowDistance && offset < mount.mountDistance);
  }
});

test("catch-up lands beside the player and small shifts in pursuit keep the same flank", () => {
  const mount = { ...followDistances("horse"), position: { x: 3, z: -35 } };
  const foe = { ...chaser, position: { ...chaser.position } };
  const beside = target(mount, [foe], true);
  assert.equal(beside.z, player.z);
  assert.ok(Math.abs(beside.x - player.x) > 4);
  foe.position.x += .1;
  assert.ok((target(mount, [foe], true).x - player.x) * (beside.x - player.x) > 0);
});

test("patrols, defeated enemies and other players' fights leave normal following alone", () => {
  const mount = { ...followDistances("horse"), position: { x: 3, z: 11 } };
  assert.ok(target(mount));
  const ignored = [{ state: "patrol" }, { dead: true }, { targetId: "ally" }, { entryDelay: 1 },
    { position: { x: 3, z: 50 } }, { activityId: "arena" }, { delveId: "cave" }];
  assert.equal(target(mount, ignored.map(fields => ({ ...chaser, ...fields }))), null);
  assert.equal(mount.followThreat, null);
  assert.ok(target(mount, [{ ...chaser, targetId: "", remoteControlled: true }]));
});
