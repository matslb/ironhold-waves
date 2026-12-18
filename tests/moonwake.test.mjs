import test from "node:test";
import assert from "node:assert/strict";
import { Group } from "../src/vendor/three-0.160.0.module.min.js";
import {
  charts, traceLight, chartGuide, slantsDown, turnLens, readMoonwake,
  newFlight, steerFlight, landFlight, flightGoal, flightLength, stars,
  observatory, reservedForMoonwake
} from "../src/systems/moonwake.js";
import { moonGarden, skyVoyage } from "../src/systems/moonArt.js";

const solutions = [[16, 2, 26], [17, 19, 33, 3], [16, 18, 2, 5, 20, 32]];
const par = solutions.map(path => path.length);

test("every reachable chart layout has a finite beam trace and a useful hint", () => {
  assert.deepEqual(charts.map(c => c.par), par);
  for (const [index, chart] of charts.entries()) {
    assert.equal(chart.stars, index + 1);
    for (let mask = 0; mask < chart.size; ++mask) {
      const result = traceLight(chart, mask);
      assert.ok(result.rays.length <= 4 * chart.cells.length);
      const hint = chartGuide(chart, mask);
      if (result.solved) {
        assert.deepEqual(hint, { distance: 0, next: -1 });
        continue;
      }
      const bit = chart.bits[hint.next];
      assert.ok(bit && Number.isFinite(hint.distance));
      assert.equal(chartGuide(chart, mask ^ bit).distance, hint.distance - 1);
    }
  }
});

test("the two gears turn together and split beams must light all three stars", () => {
  const chart = charts[2], gear = chart.bits[5];
  assert.equal(chart.bits[29], gear);
  for (const cell of [5, 29]) {
    assert.notEqual(slantsDown(chart, gear, cell), slantsDown(chart, 0, cell));
  }
  let mask = 0;
  for (const cell of solutions[2]) {
    assert.ok(!traceLight(chart, mask).solved);
    mask ^= chart.bits[cell];
  }
  assert.deepEqual(traceLight(chart, mask).lit, new Set([6, 12, 22]));
});

test("chart locks, draft, best turns and first-time rewards belong to the player", () => {
  let state = readMoonwake();
  const other = readMoonwake();
  assert.equal(turnLens(state, 1, 17), undefined);
  assert.equal(turnLens(state, 0, 14), undefined);
  assert.deepEqual(state, other);
  for (const [index, path] of solutions.entries()) {
    turnLens(state, index, path[0]);
    state = readMoonwake(JSON.parse(JSON.stringify(state)));
    assert.equal(state.draft.moves, 1);
    turnLens(state, index, path[0]);
    const solve = () => path.map(cell => turnLens(state, index, cell)).at(-1);
    assert.equal(solve().first, true);
    assert.equal(state.draft, null);
    assert.equal(state.best[index], path.length + 2);
    state = readMoonwake(state);
    assert.equal(solve().first, false);
    assert.equal(state.best[index], path.length);
  }
  assert.deepEqual(state.best, par);
  assert.deepEqual(other, { best: [], record: 0, draft: null });
});

test("old or damaged saves cannot unlock later charts or keep impossible flights", () => {
  assert.deepEqual(readMoonwake(null), readMoonwake());
  assert.deepEqual(readMoonwake({ best: [3, 1, 6], record: 20,
    draft: { index: 2, moves: 1, mask: 1 } }), { best: [3], record: 0, draft: null });
  assert.equal(readMoonwake({ best: par, record: stars.length + 1 }).record, 0);
  for (const mask of [-1, 1.1, 3, charts[0].size]) {
    assert.equal(readMoonwake({ draft: { index: 0, moves: 1, mask } }).draft, null);
  }
});

function fly(dt, aim) {
  const run = newFlight();
  while (run.time < flightLength) {
    steerFlight(run, dt, aim(run));
    assert.ok(Math.abs(run.x) <= 7 && Math.abs(run.y) <= 3.7);
  }
  return run;
}

test("all twenty stars are reachable even at low frame rates, idling misses the goal", () => {
  for (const dt of [1 / 60, 1 / 24, .1]) {
    const perfect = fly(dt, run => stars[run.next] || run);
    assert.equal(perfect.score, stars.length);
    assert.equal(perfect.chain, stars.length);
    assert.ok(fly(dt, () => ({ x: 0, y: 0 })).score < flightGoal);
  }
});

test("blue stars give six seconds of wider reach, misses reset the chain", () => {
  const run = newFlight();
  const approach = (index, offset) => {
    const star = stars[index];
    Object.assign(run, { next: index, time: star.time - .05, x: star.x + offset, y: star.y });
    return steerFlight(run, .05, run);
  };
  assert.deepEqual(approach(3, 0), { hit: true, tide: true });
  assert.equal(run.tide, 6);
  assert.ok(approach(4, 3).hit);
  assert.equal(run.chain, 2);
  for (let i = 0; i < 65; ++i) steerFlight(run, .1, run);
  assert.equal(run.tide, 0);
  assert.equal(approach(9, -3).hit, false);
  assert.equal(run.chain, 0);
});

test("only a finished crossing after all charts pays out and the record survives retries", () => {
  const player = readMoonwake({ best: par });
  const run = { ...newFlight(), score: flightGoal, time: flightLength - .1 };
  assert.equal(landFlight(player, run), undefined);
  assert.equal(player.record, 0);
  run.time = flightLength;
  assert.equal(landFlight(readMoonwake(), run), undefined);
  assert.deepEqual(landFlight(player, { ...run, score: flightGoal - 1 }), { first: false });
  assert.deepEqual(landFlight(player, run), { first: true });
  const again = readMoonwake(player);
  assert.deepEqual(landFlight(again, { ...run, score: stars.length }), { first: false });
  assert.deepEqual(landFlight(again, run), { first: false });
  assert.equal(again.record, stars.length);
});

test("the terrace keeps its approach clear and reveals one animal per chart", () => {
  const { x, z } = observatory;
  assert.ok(Math.hypot(x, z) + 26 < 460);
  const parent = new Group(), walls = [];
  parent.position.set(1500, 0, 2400);
  const garden = moonGarden(parent, () => 5, (...args) => walls.push(args));
  assert.ok(walls.length);
  for (let i = 3; i <= 40; i += .5) {
    assert.ok(reservedForMoonwake(x, z + i));
    assert.ok(walls.every(([u, v, r]) => Math.hypot(x - u, z + i - v) > r + .75));
  }
  garden.update(0, 3, parent.position);
  assert.equal(garden.root.visible, false);
  const near = parent.position.clone().add(garden.root.position);
  let count;
  for (let n = 0; n <= charts.length; ++n) {
    garden.update(1, n, near);
    assert.ok(garden.root.visible);
    const visible = garden.root.children.filter(c => c.visible).length;
    if (n) {
      assert.equal(visible, count + 1);
      assert.ok(garden.reveal(n - 1, 1, 1.7).projectionMatrix.elements.every(Number.isFinite));
    }
    count = visible;
  }
  garden.dispose();
  assert.equal(parent.children.length, 0);
});

test("flight updates its camera and rider seat and releases scene geometry on exit", () => {
  const voyage = skyVoyage(), geometries = new Set(), disposed = new Set();
  for (const quiet of [false, true]) {
    voyage.render({ ...newFlight(), time: 17, x: 6, y: -2 }, 568 / 320, quiet, (scene, camera, seat) => {
      scene.updateMatrixWorld();
      assert.ok(seat.matrixWorld.elements.every(Number.isFinite));
      assert.equal(camera.aspect, 568 / 320);
      scene.traverse(obj => {
        if (obj.geometry) geometries.add(obj.geometry);
      });
    });
  }
  assert.ok(geometries.size);
  for (const geo of geometries) geo.addEventListener("dispose", () => disposed.add(geo));
  voyage.dispose();
  assert.equal(disposed.size, geometries.size);
});
