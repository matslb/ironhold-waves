// Anchors are local to the generated valley. Cache IDs travel with the
// player's purse across seeds and visits to other players’ worlds.
export const mothCaches = [
  ["glowroot", "Glowroot Hollow", "Dewdrop pendant", 12],
  ["village-0", "East Meadow", "Silk purse", 12],
  ["stars", "Star Court", "Star sapphire", 16],
  ["amber", "Amber Throat", "Scarab seal", 14],
  ["harp", "Sun Harp", "Sunwire brooch", 16],
  ["village-1", "West Meadow", "Honeycomb ring", 12],
  ["undertow", "Drowned Choir", "Moon pearl", 16],
  ["tree", "Emberbough", "Fire opal", 16],
  ["blackice", "Blackice Chasm", "Frostglass crown", 18],
  ["bells", "Ice Bells", "Winter chime", 18]
].map(([anchor, landmark, name, value]) => ({
  id: "giltwing-" + anchor, set: "Giltwing", moth: true, anchor, landmark, name, value
}));

export function mothClue(purse) {
  const missing = mothCaches.filter(item => !purse.found.includes(item.id));
  const count = mothCaches.length - missing.length;
  return "Hidden caches " + count + "/" + mothCaches.length + (missing.length
    ? " · Search around " + missing[0].landmark : " · Set complete");
}

// Search a ring within the moth’s sensing range first. Expand only when
// scenery blocks the approach. No world RNG or other players’ finds involved.
export function mothCacheSpot(center, blocked, ground) {
  let best, score = Infinity;
  for (let i = 0; i < 2400; i++) {
    const radius = Math.sqrt(14 ** 2 + i * 1.4);
    const x = center.x + Math.cos(i * 2.399963) * radius;
    const z = center.z + Math.sin(i * 2.399963) * radius;
    if (blocked(x, z)) continue;
    const y = ground(x, z);
    const slope = Math.max(Math.abs(ground(x + 1, z) - y), Math.abs(ground(x - 1, z) - y),
      Math.abs(ground(x, z + 1) - y), Math.abs(ground(x, z - 1) - y));
    const cost = slope + .012 * radius;
    if (cost < score) {
      best = { x, z };
      score = cost;
    }
    if (slope < .16 || radius * .012 > score) break;
  }
  return best;
}
