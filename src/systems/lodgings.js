import { roadGuide } from "./roadGuide.js";

// Five trades in each settlement. One field benefit at a time, shared by
// the exploration save, with no effect on trial or dungeon balance.
export const crafts = {
  hearth: { name: "Wayhouse", bench: "Hearth", title: "Rest & take bread", boon: "Fleet", effect: "+18% travel speed" },
  garden: { name: "Apothecary", bench: "Herb garden", title: "Blend tonic", boon: "Harvest", effect: "Double herbs" },
  chapel: { name: "Chapel", bench: "Shrine", title: "Light a candle", boon: "Shelter", effect: "20% less damage" },
  archive: { name: "Scriptorium", bench: "Reading desk", title: "Study field notes", boon: "Insight", effect: "+20% field XP" },
  lookout: { name: "Survey lodge", bench: "Lens", title: "Calibrate lens", boon: "Far sight", effect: "+75% map reach" }
};
const trades = Object.keys(crafts);
const titles = {
  home: ["Homestead","hearth"], mill: ["Goldsail Mill","lookout"],
  keep: ["Crown Hall","archive"], church: ["Suncrest Abbey","chapel"],
  "shop-8": ["Infirmary","garden"], "shop-9": ["Riders’ hall","hearth"]
};
export function readLedger(data) {
  const entries = Array.isArray(data?.stamps) ? data.stamps : [];
  const stamps = [...new Set(entries.filter(id => typeof id === "string" &&
    /^(home|mill|keep|church|shop-[0-589]|village-[0-5]-[0-4])$/.test(id)))];
  return { stamps, trade: trades.includes(data?.trade) ? data.trade : "" };
}

// Read the same transforms as the facades before the static world is batched.
export function entrances(group, world) {
  const list = [];
  group.traverse(model => {
    const tag = model.userData.entrance;
    if (!tag) return;
    const { depth, variant, biome } = tag;
    const x = model.position.x, z = model.position.z;
    const town = world.villages.find(v => (v.localX-x)**2 + (v.localZ-z)**2 < v.radius**2);
    const id = tag.id || (town ? town.id+"-"+variant : "home");
    const trade = titles[id]?.[1] || trades[variant % trades.length];
    const name = titles[id]?.[0] || crafts[trade].name;
    const angle = model.rotation.y;
    const nx = -Math.sin(angle), nz = -Math.cos(angle);
    const range = depth * model.scale.z;
    list.push({ id, town: town?.name || "Suncrest Vale", name, trade, biome, nx, nz, angle,
      x: world.origin.x+x+nx*range, z: world.origin.z+z+nz*range });
  });
  return list;
}

export function atDoor(doors, point, extra = 0) {
  let closest = null, best = Infinity;
  for (const door of doors) {
    const x = point.x-door.x, z = point.z-door.z;
    const side = Math.abs(x*door.nz - z*door.nx), out = x*door.nx + z*door.nz;
    if (side > 1.58 + extra || out < -.2 || out > 2.95 + extra) continue;
    const score = side*side + out*out;
    if (score < best) { closest = door; best = score; }
  }
  return closest;
}

export const HOUSE_STAMP_XP = 5;
const stampsPerMilestone = 3;
const reachPerMilestone = 2;
const maxMilestones = 14;

export const sealReach = stamps => 34 + reachPerMilestone * Math.min(maxMilestones, Math.floor(stamps.length/stampsPerMilestone));

export function houseStampProgress(stamps, total) {
  const count = stamps.length;
  const remaining = stampsPerMilestone - count % stampsPerMilestone;
  const progress = count + "/" + total + " house stamps";
  if (count + remaining > Math.min(total, maxMilestones * stampsPerMilestone)) return progress;
  return progress + " · " + remaining + " more to reveal the map " + reachPerMilestone + " m farther";
}

export function pressChart(ledger, door, atlas, road) {
  const before = atlas.count();
  atlas.trace(road, 21);
  const first = !ledger.stamps.includes(door.id);
  if (first) ledger.stamps.push(door.id);
  return { xp: first ? HOUSE_STAMP_XP : 0, mapped: atlas.count() - before };
}

// Rotate the available charts by settlement so the outer villages also
// feature on the presses. Two early prints teach the routes to the gates.
export function chartFor(door, world) {
  const towns = [world.city,world.arenaCity,...world.villages.slice(0,6)];
  const home = towns.findIndex(t=>t.name===door.town);
  const number = Number(door.id.split("-").at(-1));
  const order = Number.isInteger(number) ? number : door.id==="church" ? 6 : 7;
  const others = towns.filter((_,i)=>i!==home);
  const dest = door.id==="home" ? world.city : door.id==="mill" ? world.arenaCity
    : others[(Math.max(0,home-1)+order)%others.length];
  return { id:dest.id, name:dest.name, points:roadGuide(world,door)(dest) };
}
