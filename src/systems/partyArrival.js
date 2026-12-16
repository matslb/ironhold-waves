import { hashString } from "../core/math.js";

// Look around the host's latest reported position, even if their rendered
// model hasn't moved yet. Activity entry and late joins use their own spawns.
export function partyArrival(online, world, clearFooting, now) {
  if (online.role !== "join" || !online.connected || online.roomPhase !== "exploration") return null;
  const host = online.remotePlayers.get(online.hostId);
  if (!host?.playing || !(host.health > 0) || now - host.lastSeen > 12) return null;
  const center = host.targetPosition;
  if (!Number.isFinite(center?.x) || !Number.isFinite(center?.z)) return null;

  const occupied = [];
  for (const remote of online.remotePlayers.values()) {
    if (!remote.playing) continue;
    occupied.push(remote.targetPosition);
    if (remote.hasHorse) occupied.push(remote.horseTargetPosition);
  }

  // Spread simultaneous arrivals around the host. Check the short walk
  // back as well so a clear patch across a wall isn't a valid spawn.
  const step = Math.PI / 6;
  const start = hashString(online.localId) % 12;
  for (const distance of [2.7, 4.2]) {
    for (let i = 0; i < 12; i++) {
      const yaw = (start + i) * step;
      const dx = Math.sin(yaw), dz = Math.cos(yaw);
      const x = center.x + dx * distance, z = center.z + dz * distance;
      if (Math.hypot(x - world.origin.x, z - world.origin.z) > world.radius - 1) continue;
      if (occupied.some(p => p && Math.hypot(x - p.x, z - p.z) < 1.7)) continue;
      if (!clearFooting(x, z, .9)) continue;
      let clear = true;
      for (let d = .6; d < distance; d += .6) {
        if (!clearFooting(center.x + dx * d, center.z + dz * d, .62)) {
          clear = false;
          break;
        }
      }
      if (clear) return { x, y: 0, z, yaw };
    }
  }
  return null;
}

// Activity snapshots carry an ordered party list. Use that same order for
// both the host and guests, including late arrivals at the next bell.
export function placePartyMember(position, activity, id) {
  const { participants, center } = activity;
  const index = participants.indexOf(id);
  position.set(center?.x || 0, 0, center?.z || 0);
  if (index < 0 || participants.length < 2) return;
  const columns = Math.min(4, participants.length);
  const row = Math.floor(index / columns);
  const width = Math.min(columns, participants.length - row * columns);
  position.x += (index % columns - (width - 1) / 2) * 2.4;
  if (participants.length > columns) position.z += row ? 1.2 : -1.2;
}
