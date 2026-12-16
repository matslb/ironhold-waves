import { createBrushwork } from "../src/systems/brushwork.js";
import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { BELLWATER_DUNGEON_ID, SILTWELL_DUNGEON_ID, DUNGEON_RADIUS } from "../src/config/gameplay.js";
import { createVaults } from "../src/systems/vaults.js";
import { buildStaticWorldBatches } from "../src/systems/staticWorldBatch.js";

const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
function extract(name) {
  const i = source.indexOf("  function " + name + "(");
  assert.notEqual(i, -1);
  return source.slice(i, source.indexOf("\n  function ", i + 1));
}
const mesh = (geometry, material, x, y, z) => {
  const piece = new THREE.Mesh(geometry, material);
  piece.position.set(x, y, z);
  return piece;
};

test("the active vault alone is visible, with an unbroken floor through all six entrances and a clear camera orbit", t => {
  // Only the vertex positions matter here. The browser renders the prints.
  const canvas = { getContext: () => new Proxy({}, { get: () => () => {} }) };
  const previous = globalThis.document;
  globalThis.document = { createElement: () => canvas };
  t.after(() => {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  });
  const vaults = createVaults({
    THREE,
    materials: new Proxy({}, { get: () => new THREE.MeshStandardMaterial() }),
    box: (w, h, d, m, ...p) => mesh(new THREE.BoxGeometry(w, h, d), m, ...p),
    cylinder: (r, b, h, n, m, ...p) => mesh(new THREE.CylinderGeometry(r, b, h, n), m, ...p),
    cone: (r, h, n, m, ...p) => mesh(new THREE.ConeGeometry(r, h, n), m, ...p)
  });
  const game = { dungeonGroup: new THREE.Group(), explorationGroup: new THREE.Group() };
  const current = { id: BELLWATER_DUNGEON_ID };
  const effects = new THREE.Scene();
  const brush = createBrushwork(effects);
  const context = {
    brush,
    THREE, game, DUNGEON_RADIUS, BELLWATER_DUNGEON_ID, SILTWELL_DUNGEON_ID, vaults, buildStaticWorldBatches,
    addDungeonObject: room => game.dungeonGroup.add(room),
    activeDungeonDefinition: () => current,
    localPlayerInArenaActivity: () => false
  };
  const code = ["setupDungeonInterior", "dungeonEntrance", "setDungeonVisible"].map(extract).join("\n");
  const { gate, show } = new Function(...Object.keys(context), code +
    "\nsetupDungeonInterior(); return { gate: dungeonEntrance, show: setDungeonVisible }")(...Object.values(context));
  assert.equal(game.dungeonGroup.children.length, 2);
  for (const id of [BELLWATER_DUNGEON_ID, SILTWELL_DUNGEON_ID]) {
    current.id = id;
    show(true);
    assert.equal(game.explorationGroup.visible, false);
    const active = game.dungeonGroup.children.filter(room => room.visible);
    assert.deepEqual(active.map(room => room.userData.dungeonId), [id]);
    const room = active[0];
    room.updateMatrixWorld(true);
    const walls = [], floor = [];
    room.traverseVisible(piece => {
      if (!piece.isMesh) return;
      if (piece.geometry.type === "RingGeometry" || piece.geometry.type === "CircleGeometry") floor.push(piece);
      else walls.push(piece);
    });
    assert.ok(walls.length > 0);
    assert.equal(floor.length, 2);
    const paving = floor.find(piece => piece.geometry.type === "RingGeometry").geometry.parameters;
    const centre = floor.find(piece => piece.geometry.type === "CircleGeometry").geometry.parameters;
    assert.equal(paving.innerRadius, centre.radius);
    assert.equal(paving.thetaSegments, centre.segments);
    // The real camera is at most 8.25 metres behind the player. Verify the
    // extra margin against the batched triangles at low and high pitch.
    const start = new THREE.Vector3(), dir = new THREE.Vector3();
    const ray = new THREE.Raycaster(start, dir, 0, DUNGEON_RADIUS + 10);
    for (let i = 0; i < 72; i++) {
      const angle = i * Math.PI / 36;
      dir.set(Math.sin(angle), 0, Math.cos(angle));
      for (const h of [0.75, 2.2, 5.4, 8.3]) {
        start.y = h;
        assert.equal(ray.intersectObjects(walls, false).length, 0, "orbit remains inside the architecture");
      }
    }
    for (let i = 0; i < 6; i++) {
      const { startX, startZ } = gate(i);
      for (const t of [0, 0.18, 0.33, 0.82, 1]) {
        // Stay just off shared triangle edges at the north gate.
        const probe = new THREE.Raycaster(new THREE.Vector3(t * startX + 1e-5, 1, t * startZ), new THREE.Vector3(0, -1, 0));
        const heights = probe.intersectObjects(floor, false).map(hit => hit.point.y);
        assert.ok(heights.length && heights.every(y => Math.abs(y) < 1e-6), "spawn path meets the floor at zero");
      }
    }
    brush.burst(new THREE.Vector3(), 0xffffff, 6);
    brush.draw(new THREE.PerspectiveCamera());
    assert.equal(effects.children[0].visible, true);
    show(false);
    assert.equal(effects.children[0].visible, false, "the departing room leaves no stale effects");
    assert.equal(game.explorationGroup.visible, true);
    assert.equal(game.dungeonGroup.visible, false);
  }
});
