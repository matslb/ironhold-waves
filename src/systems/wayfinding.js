// World coordinates use +X east, +Z south. The camera faces -Z at yaw 0.
export function bearingTo(from, to, yaw) {
  const x = to.x - from.x;
  const z = to.z - from.z;
  return { angle: Math.atan2(x, -z) + yaw, distance: Math.hypot(x, z) };
}

export function mapPin(u, v, origin, radius, logicalSize) {
  const scale = radius / (logicalSize / 2 - 12);
  const x = (u - 0.5) * logicalSize * scale;
  const z = (v - 0.5) * logicalSize * scale;
  if (!(Math.hypot(x, z) <= radius)) return null;
  return { x: origin.x + x, z: origin.z + z };
}

function closest(from, points) {
  let result = null;
  let best = Infinity;
  for (const point of points) {
    const distance = (point.x - from.x) ** 2 + (point.z - from.z) ** 2;
    if (distance < best) {
      result = point;
      best = distance;
    }
  }
  return result;
}

const prey = { spiders: "spider", dragons: "dragon", wisps: "wisp", briarStalkers: "briarBeast" };

export function objectivePoint(quest, from, world, fallbackAreas) {
  if (quest.state === "done") return null;
  if (quest.state !== "active" || quest.id === "crownringTrial") {
    const npc = world.npcs.find(n => n.questId === quest.id) || world.npcs.find(n => n.name === quest.giver);
    return npc?.group.position ?? null;
  }
  if (quest.id === "skyDrake") return closest(from, fallbackAreas(quest));
  // Prefer the next usable pickup or living target. On a client with only
  // nearby actors replicated, fall back to the quest's search region.
  if (quest.id === "raiders" || Object.hasOwn(prey, quest.id)) {
    const enemies = world.enemies.filter(e => !e.dead && !e.activityId && (quest.id === "raiders" || e.type === prey[quest.id]));
    const target = closest(from, enemies.map(e => e.position));
    if (target) return target;
  } else {
    const items = world.questItems.filter(i => !i.collected && i.questId === quest.id);
    const target = closest(from, items.map(i => i.position));
    if (target) return target;
  }
  return closest(from, fallbackAreas(quest));
}

export function waypointFor(route, from, world, fallbackAreas) {
  if (!route) return null;
  if (route.person) {
    const npc = world.npcs.find(n => n.name === route.person);
    if (!npc) return null;
    const { x, z } = npc.group.position;
    return { x, z, label: "Talk to " + npc.name };
  }
  if (route.forage) {
    const herbs = world.exploration.herbNodes.filter(node => !node.collected);
    const point = closest(from, herbs.map(node => node.position));
    return point ? { x: point.x, z: point.z, label: "Valley herbs · " + route.remaining + " left" } : null;
  }
  if (route.point) return { ...route.point, label: route.label };
  const quest = world.quests.find(q => q.id === route.questId);
  if (!quest) return null;
  const point = objectivePoint(quest, from, world, fallbackAreas);
  if (!point) return null;
  const label = quest.state === "ready" ? "Return to " + quest.giver
    : quest.state === "available" ? "Talk to " + quest.giver
    : quest.id === "skyDrake" ? quest.objective
    : quest.title + "  " + quest.progress + "/" + quest.target;
  return { x: point.x, z: point.z, label };
}

export function travelRestriction({ online, inActivity, mounted, fighting, atTown }) {
  if (online) return "Fast travel is available in solo play.";
  if (inActivity) return "Finish or yield the activity to travel.";
  if (mounted) return "Dismount to travel.";
  if (fighting) return "Wait until the road is safe.";
  if (!atTown) return "Travel from home, a settlement or a lit beacon.";
  return "";
}
