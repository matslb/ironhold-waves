// Prediction is for presentation only. Combat still uses the last confirmed
// player transform and the host's authoritative monsters.
const MAX_LEAD = .26;
const WARP_DISTANCE_SQ = 8 * 8;

// Carry the velocity through each frame. Ease just the error at the start
// of the step, so a steady runner doesn't trail by another easing interval.
// Include y only for airborne projectiles; walkers sample terrain separately.
export function followSample(position, sample, velocity, age, dt, airborne = false) {
  const x = sample.x - position.x, z = sample.z - position.z;
  const snap = x * x + z * z > WARP_DISTANCE_SQ;
  const blend = snap ? 1 : 1 - Math.exp(-18 * dt);
  const nextAge = Math.min(MAX_LEAD, age + dt);
  const lead = snap ? 0 : nextAge - age + age * blend;
  position.x += x * blend + velocity.x * lead;
  position.z += z * blend + velocity.z * lead;
  if (airborne) position.y += (sample.y - position.y) * blend + velocity.y * lead;
  return nextAge;
}
