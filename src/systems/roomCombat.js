import { caveAt } from "./caverns.js";
import { drawDamage } from "./combat.js";

export const roomCombatModes = Object.freeze({
  coop: { label: "Co-op", detail: "Players can fight side by side safely." },
  friendly: { label: "Friendly fire", detail: "Stray hits hurt but leave at least 1 HP. Settlements, Crownring and dungeons are protected." },
  pvp: { label: "PvP", detail: "Fight in the wilds. Settlements and encounters are protected. Knockouts send you to a churchyard with your XP intact." }
});

export function receivedRoomCombat(rules, revision) {
  return Array.isArray(rules) && typeof rules[0] === "string" && Object.hasOwn(roomCombatModes, rules[0])
    && Number.isSafeInteger(rules[1]) && rules[1] > revision;
}

export function roomCombatProtected(world, point, settlement) {
  const within = (centre, radius) => (centre.x - point.x) ** 2 + (centre.z - point.z) ** 2 <= radius ** 2;
  return within(world.spawn, 18)
    || world.villages.some(village => {
      const plan = settlement[village.id];
      return plan?.halfX
        ? Math.abs(village.x - point.x) <= plan.halfX + 4 && Math.abs(village.z - point.z) <= plan.halfZ + 4
        : within(village, village.radius + 4);
    })
    || world.churchyards?.sites.some(site => within(site.position, 12))
    || world.delves.some(({ bounds: b }) => Math.abs(point.x - b.x) <= b.w / 2 && Math.abs(point.z - b.z) <= b.d / 2)
    || !!caveAt(world, point);
}

export function roomContactDamage(mode, attack, rawDamage) {
  const damage = drawDamage(attack, rawDamage);
  const technique = attack.technique === "spent" ? .4 : attack.technique === "riposte" ? 2.25 : 1;
  return Math.max(1, Math.round(damage * technique * (mode === "friendly" ? .3 : .65)));
}

export function roomHealthAfterHit(mode, health, maxHealth, damage) {
  // Cap a single hit so a high-level kit still leaves room to react.
  const cap = Math.max(1, Math.floor(maxHealth * (mode === "friendly" ? .15 : .28)));
  const floor = mode === "friendly" ? Math.min(1, health) : 0;
  return Math.max(floor, health - Math.min(cap, damage));
}

// First intersection along a shot with an upright, terrain-anchored body.
// Returning the entry time lets a shot hit the nearest player in its path.
export function cylinderContact(fromX, fromY, fromZ, to, x, z, radius, minY, maxY) {
  const dx = to.x - fromX, dz = to.z - fromZ;
  const fx = fromX - x, fz = fromZ - z;
  const a = dx * dx + dz * dz;
  const c = fx * fx + fz * fz - radius * radius;
  let entry = 0, exit = 1;
  if (a < .000001) {
    if (c > 0) return null;
  } else {
    const b = fx * dx + fz * dz;
    const discriminant = b * b - a * c;
    if (discriminant < 0) return null;
    const root = Math.sqrt(discriminant);
    entry = Math.max(entry, (-b - root) / a);
    exit = Math.min(exit, (-b + root) / a);
  }
  const dy = to.y - fromY;
  if (Math.abs(dy) < .000001) {
    if (fromY < minY || fromY > maxY) return null;
  } else {
    const nearY = (minY - fromY) / dy, farY = (maxY - fromY) / dy;
    entry = Math.max(entry, Math.min(nearY, farY));
    exit = Math.min(exit, Math.max(nearY, farY));
  }
  return entry <= exit ? entry : null;
}
