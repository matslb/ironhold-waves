// Buildings are laid out in metres relative to a roughly 2.6 m villager.
// Keep openings at a consistent height while varying the size of the lot.
export const settlement = {
  homestead: 1.49,
  townhouse: 1.48,
  well: { width: 1.28, height: 1.44 },
  church: { width: 1.2, height: 1.51 },
  castle: { width: 1.4, height: 1.62 },
  stable: { width: 1.65, height: 2.08, depth: 1.72 },
  gateTowerWidth: 2.65,
  crownford: {
    halfX: 37, halfZ: 37, entrance: "north", offset: 0,
    wall: 6.2, gate: 6.2, span: 6.8, tower: 9.2, radius: 1.92, roof: 4.4
  },
  crownring: {
    halfX: 29, halfZ: 27, entrance: "west", offset: -18,
    wall: 5.4, gate: 5.8, span: 6.2, tower: 8.1, radius: 1.7, roof: 3.65
  }
};

// Leave a full gap facing the road instead of dropping a house across it.
// Use the same three random draws per plot as the original village layout.
export function villagePlot(entranceAngle, index, random, biome) {
  const angle = entranceAngle + (index + .5) * Math.PI * 2 / 5 + (random() - .5) * .15;
  const distance = 13.35 + random() * 2.1 + (biome === "swamp" || biome === "briar" ? .65 : 0);
  const scale = 1.38 + random() * .12;
  return { angle, distance, scale };
}

// Register the footprint in the same local frame as the model. The enclosing
// radius belongs to the grid only. The player walks right up to the facade.
export function footprint(model, halfX, halfZ, centerX = 0, centerZ = 0) {
  const cos = Math.cos(model.rotation.y), sin = Math.sin(model.rotation.y);
  const dx = centerX * model.scale.x, dz = centerZ * model.scale.z;
  const x = model.position.x + cos * dx + sin * dz;
  const z = model.position.z - sin * dx + cos * dz;
  halfX *= model.scale.x;
  halfZ *= model.scale.z;
  return [x, z, Math.hypot(halfX, halfZ), "structure", { halfX, halfZ, cos, sin }];
}

// Signed distance to the nearest wall. Return the outward normal when
// resolving motion, including for saves that now start inside a larger lot.
export function wallDistance(collider, x, z, normal) {
  const { halfX, halfZ, cos, sin } = collider.box;
  const dx = x - collider.x, dz = z - collider.z;
  const u = cos * dx - sin * dz, v = sin * dx + cos * dz;
  const a = Math.abs(u) - halfX, b = Math.abs(v) - halfZ;
  const corner = a > 0 && b > 0;
  const d = corner ? Math.sqrt(a*a + b*b) : Math.max(a,b);
  if (normal) {
    const nx = (u < 0 ? -1 : 1) * (corner ? a/d : a >= b ? 1 : 0);
    const nz = (v < 0 ? -1 : 1) * (corner ? b/d : b > a ? 1 : 0);
    normal.x = cos * nx + sin * nz;
    normal.z = cos * nz - sin * nx;
  }
  return d;
}

// A circular discovery radius would let players discover Crownring and
// travel from it while standing outside a closed stretch of wall.
export function inSettlement(point, town) {
  const plan = settlement[town.id];
  const x = point.x - town.x, z = point.z - town.z;
  return plan?.halfX ? Math.abs(x) < plan.halfX && Math.abs(z) < plan.halfZ
    : x*x + z*z < town.radius * town.radius;
}

// The pin stays on the destination. Only the compass leads around the
// perimeter, across the threshold and back to the original objective.
export function gateWaypoint(from, target, cities) {
  for (const city of cities) {
    if (!city || !inSettlement(from, city) || inSettlement(target, city)) continue;
    return gateApproach(from, city, true);
  }
  for (const city of cities) {
    if (!city || inSettlement(from, city) || !inSettlement(target, city)) continue;
    // Leave the quest name and distance visible on the cross-country leg.
    const plan = settlement[city.id];
    const approach = Math.max(plan.halfX, plan.halfZ) + 42;
    if (Math.hypot(from.x - city.x, from.z - city.z) <= approach) return gateApproach(from, city, false);
  }
  return target;
}

function gateApproach(from, city, leaving) {
  const { halfX, halfZ, entrance, offset } = settlement[city.id];
  // Work in a frame facing out through the gate. Round the near corner
  // before the far one so a route from the rear never points into stone.
  const west = entrance === "west";
  const across = west ? from.z - city.z : from.x - city.x;
  const out = west ? city.x - from.x : city.z - from.z;
  const edge = west ? halfZ : halfX, face = west ? halfX : halfZ;
  const aligned = Math.abs(across - offset) < 1.65;
  let u = offset, v = face + (leaving ? -5 : 5);
  if (aligned && Math.abs(out - face) < 8) {
    v = face + (leaving ? 4 : -4);
  } else if (!leaving && out < face + 3 && (out <= -face || Math.abs(across) >= edge)) {
    u = (across < 0 ? -1 : 1) * (edge + 6);
    if (out <= -face && Math.abs(across) < edge + 3) v = -face - 6;
  }
  return {
    x: city.x + (west ? -v : u), z: city.z + (west ? u : -v),
    label: city.name + " gate"
  };
}
