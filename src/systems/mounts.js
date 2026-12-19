import { ROADWARDEN_TACK_ID, ROADWARDEN_TACK_NAME } from "../config/gameplay.js";
import { charts, stars } from "./moonwake.js";
import { stagTrails } from "./wildQuests.js";

// Base speeds are metres per second. Tack modifies the horse alone.
// Apply terrain first, then the rider's choice of barding and temporary boosts.
export const mounts = {
  horse: { name:"Horse", giver:"Rowan", speed:10.4, radius:1.38, terrain:"road", bonus:.20,
    follow:{followDistance:7, minFollowDistance:4.6, mountDistance:7.6}, quality:"+20% on roads" },
  drake: { name:"Skyhatched Drake", giver:"Brunna", speed:11.6, radius:1.36, airSpeed:19, climb:15,
    follow:{followDistance:7.4, minFollowDistance:4.9, mountDistance:8}, quality:"Flight · Fast climb · Fire breath" },
  courser: { name:"Dune Courser", giver:"Saffa", speed:11, radius:1.2, terrain:"desert", bonus:.20,
    follow:{followDistance:7.8, minFollowDistance:5.2, mountDistance:8.4}, quality:"+6% speed · Extra 20% in the dunes" },
  stag: { name:"Silver Stag", speed:10.4, radius:1.04, terrain:"wild", bonus:.18,
    follow:{followDistance:5.8, minFollowDistance:3.9, mountDistance:6.6}, quality:"+18% off road · Fits narrow gaps" },
  starwhale: { name:"Starwhale", speed:11.2, radius:1.46, airSpeed:24, climb:12,
    follow:{followDistance:8, minFollowDistance:5, mountDistance:9}, quality:"Flight · Fast cruise · Star song" }
};
export const mountIds = Object.keys(mounts);

// Keep the entire resting distance within reach of the mount action.
const tackFollow={followDistance:6.4, minFollowDistance:4.2, mountDistance:7};
export function followDistances(id,tack) {
  return id==="horse" && tack ? tackFollow : mounts[id].follow;
}

// Follow beside the fight, leaving both the line of fire and the retreat path open.
export function combatFollowTarget(mount, player, enemies, localId, teleport, out) {
  let threat = null;
  let best = Infinity;
  for (const enemy of enemies) {
    if (enemy.dead || enemy.entering || enemy.entryDelay > 0 || enemy.state === "patrol" || enemy.delveId || enemy.activityId) continue;
    // Joiners receive target IDs for attacks, but not for ordinary pursuit.
    if (enemy.targetId !== localId && !(enemy.remoteControlled && !enemy.targetId && enemy.state === "chase")) continue;
    const dx = enemy.position.x - player.x;
    const dz = enemy.position.z - player.z;
    const d2 = dx * dx + dz * dz;
    if (d2 < .01 || d2 > 24 * 24) continue;
    // Avoid switching between equally close pursuers every frame.
    const score = enemy === mount.followThreat ? d2 * .7 : d2;
    if (score < best) {
      best = score;
      threat = enemy;
    }
  }
  if (mount.followThreat !== threat) mount.followSide = 0;
  mount.followThreat = threat;
  if (!threat) return false;

  const x = threat.position.z - player.z;
  const z = player.x - threat.position.x;
  const length = Math.hypot(x, z);
  const lateral = ((mount.position.x - player.x) * x + (mount.position.z - player.z) * z) / length;
  if (!mount.followSide || Math.abs(lateral) > .6) mount.followSide = lateral < 0 ? -1 : 1;
  const offset = mount.followSide * (mount.minFollowDistance + .6) / length;
  // Clear the lane first, even when the player backs straight into the mount.
  const anchor = !teleport && Math.abs(lateral) < 2.5 ? mount.position : player;
  out.x = anchor.x + x * offset;
  out.z = anchor.z + z * offset;
  out.y = player.y;
  return true;
}

export function mountUnlocked(save,id) {
  if (!save || !mountIds.includes(id)) return false;
  if (id==="starwhale") return save.moonwake?.best?.length === charts.length && save.moonwake.record === stars.length;
  if (id==="stag") return stagTrails.every(t=>save.quests?.[t.id]?.state==="done");
  return !!save[id+"Unlocked"];
}

const fittedSpeed = 11.2;
const speedBonus = Math.round((fittedSpeed / mounts.horse.speed - 1) * 100);
export const roadwardenTack = {
  id: ROADWARDEN_TACK_ID, name: ROADWARDEN_TACK_NAME,
  summary: "+" + speedBonus + "% horse speed",
  detail: mounts.horse.speed + " → " + fittedSpeed + " m/s"
};

export function mountQuality(id,tack) {
  return (id==="horse" && tack ? "+" + speedBonus + "% speed · " : "") + mounts[id].quality;
}

export function rideSpeed(id,tack,terrain) {
  const mount=mounts[id];
  const speed=id==="horse" && tack ? fittedSpeed : mount.speed;
  return mount.bonus && terrain===mount.terrain ? speed*(1+mount.bonus) : speed;
}
