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
