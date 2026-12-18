// Buildings are laid out in metres relative to a roughly 2.6 m villager.
// Keep openings at a consistent height while varying the size of the lot.
function walledTown(plan) {
  const {entrance,offset,span,halfX,halfZ,rim} = plan;
  const pier = side => {
    const u = offset + side*(span+gateTowerWidth)/2;
    return entrance === "west" ? [-halfX,u] : [u,-halfZ];
  };
  return {...plan, rim:[pier(-1), ...rim, pier(1)]};
}

const gateTowerWidth = 2.65;
export const settlement = {
  homestead: 1.49,
  townhouse: 1.48,
  well: { width: 1.28, height: 1.44 },
  church: { width: 1.2, height: 1.51 },
  castle: { width: 1.4, height: 1.62 },
  stable: { width: 1.65, height: 2.08, depth: 1.72 },
  gateTowerWidth,
  crownford: walledTown({
    halfX: 37, halfZ: 37, entrance: "north", offset: 0,
    // From one gate pier around to the other. A third value marks a
    // lookout and gives its extra height above the ordinary wall towers.
    // The western bailey bows around the keep, the east hugs the church.
    rim: [
      [-15,-36], [-24,-33,0], [-32,-26], [-36,-16],
      [-38,-3,1], [-40,10], [-39,21], [-35,28,1.8], [-23,34],
      [-9,37], [4,36,0], [18,33], [29,27], [35,17,.5],
      [37,5], [36,-11], [31,-22,.8], [23,-30], [12,-35]
    ],
    wall: 6.2, gate: 6.2, span: 6.8, tower: 9.2, radius: 1.92, roof: 4.4
  }),
  crownring: walledTown({
    halfX: 29, halfZ: 27, entrance: "west", offset: -18,
    // The offset west barbican protects the lists. The south curve
    // follows the stands between the infirmary and barracks.
    rim: [
      [-28,-25], [-18,-27,.6], [-5,-27], [8,-25],
      [18,-21,0], [25,-15], [29,-6], [29,5,.9], [26,15],
      [20,21], [10,25], [-2,27,0], [-14,25], [-23,20],
      [-28,12,.4], [-29,2]
    ],
    wall: 5.4, gate: 5.8, span: 6.2, tower: 8.1, radius: 1.7, roof: 3.65
  })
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

// Include the gate threshold when closing the wall polygon for discovery.
export function inSettlement(point, town) {
  const rim = settlement[town.id]?.rim;
  const x = point.x - town.x, z = point.z - town.z;
  if (!rim) return x*x + z*z < town.radius * town.radius;
  let inside = false;
  for (let i = 0, j = rim.length - 1; i < rim.length; j = i++) {
    const [a,b] = rim[j], [c,d] = rim[i];
    if ((b > z) !== (d > z) && x < a + (z-b)*(c-a)/(d-b)) inside = !inside;
  }
  return inside;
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

// Follow a lane outside the masonry. Project onto its closest leg and
// look a few metres along the shorter arc, including from a cut corner.
function outerLane(plan) {
  const west = plan.entrance === "west";
  const gate = west ? [-plan.halfX-6, plan.offset] : [plan.offset, -plan.halfZ-6];
  const points = [gate, ...plan.rim.map(([x,z]) => {
    const factor = 1 + 7 / Math.hypot(x,z);
    return [x*factor,z*factor];
  }), gate];
  let length = 0;
  const legs = points.slice(1).map(([x,z],i) => {
    const [a,b] = points[i], dx = x-a, dz = z-b;
    const size = Math.hypot(dx,dz), start = length;
    length += size;
    return {a,b,dx,dz,start,size};
  });
  return {legs,length};
}

const lanes = { crownford: outerLane(settlement.crownford), crownring: outerLane(settlement.crownring) };

function gateApproach(from, city, leaving) {
  const { halfX, halfZ, entrance, offset } = settlement[city.id];
  const west = entrance === "west";
  const x = from.x-city.x, z = from.z-city.z;
  const across = (west ? z : x)-offset;
  const face = west ? halfX : halfZ;
  const out = -(west ? x : z)-face;
  function goal(dx,dz) {
    return {x:city.x+dx, z:city.z+dz, label:city.name+" gate"};
  }
  if (leaving || out >= 4 || Math.abs(across) < 1.65 && out > -8) {
    const aligned = Math.abs(across) < 1.65 && Math.abs(out) < 8;
    const v = face + (leaving ? -1 : 1)*(aligned ? -4 : 6);
    return west ? goal(-v,offset) : goal(offset,-v);
  }
  const {legs,length} = lanes[city.id];
  let best = Infinity, along = 0;
  for (const {a,b,dx,dz,start,size} of legs) {
    const t = Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(size*size)));
    const distance = (x-a-dx*t)**2 + (z-b-dz*t)**2;
    if (distance < best) {
      best = distance;
      along = start + size*t;
    }
  }
  const aim = Math.max(0,Math.min(length,along + (along < length/2 ? -5 : 5)));
  const leg = legs.find(l => aim <= l.start+l.size);
  const t = (aim-leg.start)/leg.size;
  return goal(leg.a+leg.dx*t,leg.b+leg.dz*t);
}
