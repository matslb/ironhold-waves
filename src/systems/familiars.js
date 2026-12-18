// A bond belongs to the save, like a mount. The cave clear is the only
// ownership record, including for heroes who made the ascent before bonds.
export const familiars = {
  glowroot: { name:"Giltwing Moth", color:0x80ffcb,
    summary:"Glows gold and leads you to treasure within 28 m. Reveals hidden caches within 12 m." },
  amber: { name:"Ember Fox", color:0xff963d, cooldown:6, range:6, damage:9,
    summary:"Hits within 6 m ignite an ember for 9 extra damage every 6 s." },
  undertow: { name:"Choir Ray", color:0x68e8ff, cooldown:5, range:16, damage:8,
    summary:"Hits within 16 m echo for 8 damage to another engaged foe within 5 m every 5 s." },
  blackice: { name:"Rime Owl", color:0xc7adff, cooldown:7, range:20, damage:6, chill:2.5,
    summary:"Hits within 20 m deal 6 extra damage and slow pursuit by 45% for 2.5 s every 7 s." }
};

export function familiarId(id) {
  return typeof id === "string" && Object.hasOwn(familiars,id) ? id : "";
}

export function selectedFamiliar(save, id = save.familiar) {
  return familiarId(id) && save.dungeonClears[id] === true ? id : "";
}

export function rescuedFamiliarIds(save) {
  return Object.keys(familiars).filter(id => selectedFamiliar(save, id));
}

export function claimBond(save, site, guardian) {
  const id = familiarId(site.plan.id);
  if (!id || save.dungeonClears[id] || !site.stocked || site.mask !== 3 || guardian) return false;
  save.dungeonClears[id] = true;
  // Call the first rescue automatically. Respect an existing bond or a
  // deliberate choice to travel alone on subsequent rescues.
  if (!save.familiar && !Object.keys(familiars).some(key => key !== id && save.dungeonClears[key])) {
    save.familiar = id;
  }
  return true;
}

function distanceSq(a,b) {
  return (a.x-b.x)**2 + (a.z-b.z)**2;
}

export function seekGold(owner, hoards) {
  let nearest, best = 28**2;
  for (const {point} of hoards) {
    const d = distanceSq(owner,point);
    if (d <= best) { best = d; nearest = point; }
  }
  return nearest;
}

// Called only for a damaging direct hit on the host. Cooldown belongs to
// the hero across swaps. Neither burns nor familiar strikes call back here.
export function assistTarget(id, owner, struck, enemies, active, blocked) {
  const pet = familiars[familiarId(id)];
  if (!pet?.damage || distanceSq(owner,struck.position) > pet.range**2 || blocked(owner,struck.position)) return;
  if (id !== "undertow") return struck.dead ? undefined : struck;
  let target, best = 25;
  for (const foe of enemies) {
    if (foe === struck || foe.dead || !active(foe) || !(foe.hitGrace > 0 || foe.state === "chase")) continue;
    const d = distanceSq(foe.position,struck.position);
    if (d <= best && !blocked(struck.position,foe.position)) { best = d; target = foe; }
  }
  return target;
}
