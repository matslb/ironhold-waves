const ASSIST_WINDOW = 10_000;
const REPORT_WINDOW = 4_000;
const CONTACT_LIMIT = 512;
const HISTORY_LIMIT = 40;
export const PVP_ASSIST_LIMIT = 24;

export function validPvpLife(life) {
  return typeof life === "string" && life.length > 0 && life.length <= 40;
}

export function validPvpDefeat({ hit, assists }) {
  return Number.isSafeInteger(hit) && hit > 0 && Array.isArray(assists)
    && assists.length <= PVP_ASSIST_LIMIT && assists.every(id => Number.isSafeInteger(id) && id > 0);
}

function compareScore(a, b) {
  return b.kos - a.kos || a.deaths - b.deaths || b.assists - a.assists;
}

export function createPvpLedger(now = () => performance.now()) {
  const players = new Map();
  const contacts = new Map();
  const defeated = new Map();
  const history = [];
  let version = 1, round = 0, roundAt = 0, nextHit = 0, limit = 0;
  let winner = null, firstBlood = false;

  function track(id, requestedName) {
    const player = players.get(id);
    if (player?.requestedName === requestedName && player.present) return false;
    const taken = new Set([...players.values()].filter(other => other.id !== id).map(other => other.name));
    let name = player?.requestedName === requestedName ? player.name : requestedName;
    for (let suffix = 2; taken.has(name); suffix++) name = requestedName + " #" + suffix;
    if (player) Object.assign(player, { name, requestedName, present: true });
    else players.set(id, { id, name, requestedName, present: true, kos: 0, assists: 0, deaths: 0, streak: 0, wins: 0 });
    version++;
    return true;
  }

  function leave(id) {
    const player = players.get(id);
    if (!player?.present) return false;
    player.present = false;
    version++;
    return true;
  }

  function log(event) {
    history.push({ ...event, seq: ++version, round, seconds: Math.max(0, Math.floor((now() - roundAt) / 1000)) });
    if (history.length > HISTORY_LIMIT) history.shift();
  }

  function configure(value) {
    if (round || ![0, 5, 10].includes(value) || value === limit) return false;
    limit = value;
    version++;
    return true;
  }

  function startRound() {
    if (round && !winner) return false;
    round++;
    roundAt = now();
    winner = null;
    firstBlood = false;
    contacts.clear();
    defeated.clear();
    for (const player of players.values()) Object.assign(player, { kos: 0, assists: 0, deaths: 0, streak: 0 });
    log({ kind: "start", limit });
    return true;
  }

  function issue(attacker, victim, life, move) {
    if (!round || winner || attacker === victim || !validPvpLife(life) || defeated.get(victim) === life
        || !players.get(attacker)?.present || !players.get(victim)?.present) return null;
    const time = now();
    for (const [id, contact] of contacts) {
      if (time - contact.time <= ASSIST_WINDOW + REPORT_WINDOW && contacts.size < CONTACT_LIMIT) break;
      contacts.delete(id);
    }
    const id = ++nextHit;
    contacts.set(id, { time, attacker, victim, life, move });
    return { id, round, life };
  }

  // The defender resolves guard/dodge/health. They can only report a host-issued
  // blow against their own seat; the host owns attribution, timers and scores.
  function confirm(victim, result) {
    if (winner || !validPvpDefeat(result)) return false;
    const hit = contacts.get(result.hit);
    if (!hit || hit.victim !== victim || now() - hit.time > REPORT_WINDOW || defeated.get(victim) === hit.life) return false;
    const attacker = players.get(hit.attacker);
    const downed = players.get(victim);
    defeated.set(victim, hit.life);
    const helpers = new Set();
    for (const id of result.assists) {
      const assist = contacts.get(id);
      if (id < result.hit && assist?.victim === victim && assist.life === hit.life && assist.attacker !== hit.attacker
          && hit.time - assist.time <= ASSIST_WINDOW) helpers.add(players.get(assist.attacker));
    }
    for (const helper of helpers) helper.assists++;
    for (const [id, contact] of contacts) {
      if (contact.victim === victim && contact.life === hit.life) contacts.delete(id);
    }
    const shutdown = downed.streak >= 3 ? downed.streak : 0;
    downed.deaths++;
    downed.streak = 0;
    attacker.kos++;
    attacker.streak++;
    log({
      kind: "ko", attacker: attacker.name, victim: downed.name, move: hit.move, assists: [...helpers].map(player => player.name),
      firstBlood: !firstBlood, streak: attacker.streak >= 3 ? attacker.streak : 0, shutdown
    });
    firstBlood = true;
    if (limit && attacker.kos >= limit) {
      attacker.wins++;
      winner = { id: attacker.id, name: attacker.name };
      log({ kind: "win", name: winner.name, kos: attacker.kos });
    }
    return true;
  }

  function snapshot() {
    const ranking = [...players.values()].filter(player => player.present || player.kos || player.assists || player.deaths || player.wins)
      .sort((a, b) => compareScore(a, b) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
    let rank = 0;
    const standings = ranking.map(({ requestedName, ...player }, index) => {
      if (!index || compareScore(player, ranking[index - 1])) rank = index + 1;
      return { ...player, rank };
    });
    // Keep all current players even when many guests have passed through a room.
    return { version, round, limit, winner, standings: standings.filter((p, i) => i < 24 || p.present), history: history.slice() };
  }

  return { track, leave, configure, startRound, issue, confirm, snapshot };
}
