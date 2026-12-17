// Hearing an offer, charting a road and earning a travel stop are distinct.
// Pre-journal saves wrote every quest, even before the player met its giver.
export function heardOffer(quest, contacts) {
  return quest.state !== "available" || (quest.heard ?? contacts.includes(quest.giver));
}

// Acquired jobs progress together. Only one of them can own the compass.
export function isAcquiredQuest(quest) {
  return quest?.state === "active" || quest?.state === "ready";
}

export function canTrackQuest(quest, eligible) {
  return isAcquiredQuest(quest) || (quest?.state === "available" && !!quest.heard && eligible(quest));
}

export function knownQuests(quests, eligible, tracked) {
  const rank = q => q.id === tracked ? 0 : q.state === "ready" ? 1 : q.state === "active" ? 2 : 3;
  return quests.filter(q => canTrackQuest(q, eligible)).sort((a, b) => rank(a) - rank(b));
}

export function readLeads(leads) {
  if (!Array.isArray(leads)) return [];
  return [...new Set(leads.filter(id => typeof id === "string" && /^[a-z0-9-]{1,48}$/i.test(id)))].slice(0, 80);
}

export function learnPlace(save, id) {
  if (id && !save.leads.includes(id)) save.leads.push(id);
}

export function knownPlaces(world, save, trails, contacts) {
  const found = id => world.discovered.has(id);
  const known = place => found(place.id) || save.leads.includes(place.id);
  return {
    towns: world.villages.filter(known),
    beacons: world.lookouts.filter(known),
    dungeons: world.dungeonPois.filter(p => p.cave || known(p) || save.dungeonClears[p.id] ||
      contacts.some(npc => npc.dungeonId === p.id)),
    races: trails.filter(t => found(t.from) || found(t.id) || save.records[t.id] ||
      world.windRun?.trail.id === t.id || world.atlas?.known(t.gates[0].x, t.gates[0].z)),
    houses: world.doors.filter(d => save.ledger.stamps.includes(d.id) || save.leads.includes("house-" + d.id))
  };
}
