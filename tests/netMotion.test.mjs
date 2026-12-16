import test from "node:test";
import assert from "node:assert/strict";
import { followSample } from "../src/systems/netMotion.js";

test("sprinting stays close between uneven 10 Hz updates at 30, 60 and 120 fps", () => {
  for (const hz of [30, 60, 120]) {
    const position = { x: 0, y: 7, z: 0 };
    const sample = { x: 0, y: 0, z: 0 };
    const v = { x: 8, z: -6 };
    let age = 0, next = 0, sum = 0, peak = 0;
    const jitter = [0, .032, -.016, .015, -.027];
    for (let i = 0; i < 6 * hz; i++) {
      const t = i / hz;
      if (t >= next / 10 + .08 + jitter[next % jitter.length]) {
        sample.x = v.x * next / 10;
        sample.z = v.z * next / 10;
        age = .08;
        next++;
      }
      const before = position.x;
      age = followSample(position, sample, v, age, 1 / hz);
      if (t < 1) continue;
      const error = Math.abs(Math.hypot(position.x, position.z) - 10 * (t + 1 / hz));
      sum += error;
      peak = Math.max(peak, error);
      assert.ok(position.x >= before, "no backwards steps during steady movement");
      assert.equal(position.y, 7);
    }
    assert.ok(sum / (5 * hz) < .23 && peak < .42, JSON.stringify({ hz, sum, peak }));
  }
});

test("a missing packet cannot let a projectile fly forever, a correction converges", () => {
  const p = { x: 0, y: 2, z: 0 }, sample = { ...p }, v = { x: 0, y: 4, z: 10 };
  let age = .1;
  for (let i = 0; i < 120; i++) age = followSample(p, sample, v, age, 1/60, true);
  assert.ok(Math.abs(p.y - 3.04) < .001 && Math.abs(p.z - 2.6) < .001);
  age = .08;
  for (let i = 0; i < 30; i++) age = followSample(p, sample, { x: 0, y: 0, z: 0 }, age, 1/60, true);
  assert.ok(Math.abs(p.y - 2) < .001 && Math.abs(p.z) < .001);
});

test("an activity transition snaps straight to the new location", () => {
  const p = { x: 185, z: -7 };
  followSample(p, { x: 2, z: 1 }, { x: 10, z: 6 }, .1, 1/60);
  assert.deepEqual(p, { x: 2, z: 1 });
});
