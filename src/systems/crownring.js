import { SIGIL_WAVES, WAVE_COUNTDOWN } from "../config/gameplay.js";

// The host chooses one shared sigil at entry and after each set of waves.
function sigilChoiceDue(cleared) {
  return cleared % SIGIL_WAVES === 0;
}

export function chooseSigil(ring, id) {
  if (ring.phase !== "intermission" || ring.nextWaveIn > 0 || !sigilChoiceDue(ring.wave)) return false;
  const offered = draft(ring.wave + 1, ring.sigils, ring.seed, ring.redrawn);
  if (!ring.sigils.includes(id) && !offered.includes(id)) return false;
  ring.sigils = [id];
  // Only the opening choice goes straight into combat.
  if (ring.wave) ring.nextWaveIn = WAVE_COUNTDOWN;
  return true;
}

export function openWaveBreak(ring) {
  if (ring.phase !== "wave") return false;
  ring.phase = "intermission";
  ring.nextWaveIn = sigilChoiceDue(ring.wave) ? 0 : WAVE_COUNTDOWN;
  ring.exitOpen = true;
  ring.clearedBy = ring.participants.slice();
  ring.redrawn = false;
  ring.lastOath = ring.oath;
  ring.oath = false;
  return true;
}

export const sigils = {
  fang: { name: "Wolf Fang", text: "+50% damage within 4 m.", icon: "M5 6l11 6 11-6-4 13-7 9-7-9z M10 10l6 11 6-11" },
  star: { name: "Far Star", text: "+65% damage beyond 6 m.", icon: "M16 2l3 11 11 3-11 3-3 11-3-11-11-3 11-3z" },
  ward: { name: "Stone Ward", text: "Ignore the first hit you take each wave.", icon: "M16 3L5 8v7q0 8 11 14 11-6 11-14V8z M16 9v13 M11 14h10" },
  echo: { name: "Thunder", text: "Every third hit adds 32 damage and stuns for 1 s. Weak shots don’t count.", icon: "M19 2 6 18h9l-2 12 13-17h-9z" },
  wind: { name: "Gale", text: "Move 25% faster. Secondary skills recover twice as fast.", icon: "M3 12h19a4 4 0 1 0-4-4M6 17h20 M3 22h14a4 4 0 1 1-4 4" },
  bloom: { name: "Heartroot", text: "Restore 22 extra HP at the start of each wave.", icon: "M16 29V14 M16 23Q4 22 4 10q11 0 12 13z M16 17Q15 4 28 4q0 12-12 13z" },
  glass: { name: "Sun Glass", text: "Deal 40% more damage. Take 50% more.", icon: "M3 12l7-8h12l7 8-13 17zM3 12h26M10 4l6 25 6-25" },
  frost: { name: "Rime", text: "First strike on each foe deals 25 extra damage and stuns for 1.5 s.", icon: "M16 2v28M4 9l24 14M4 23 28 9M12 6l4 4 4-4M12 26l4-4 4 4" }
};

export function draft(wave, equipped, seed, redrawn = false) {
  const available = Object.keys(sigils).filter(id => !equipped.includes(id));
  if (!redrawn && wave === 1) return ["fang", "star", "ward"];
  if (!redrawn && wave === SIGIL_WAVES + 1) {
    return ["echo", "wind", "bloom", "frost", "glass"].filter(id => available.includes(id)).slice(0, 3);
  }
  const rejected = redrawn ? draft(wave, equipped, seed) : [];
  const pool = available.filter(id => !rejected.includes(id));
  // Same offer on host, joiners and after pausing. Never reroll on redraw.
  let state = (seed + Math.imul(wave, 2654435761)) >>> 0;
  return Array.from({length: 3}, () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return pool.splice(Math.floor(state / 4294967296 * pool.length), 1)[0];
  });
}

const formations = [
  ["The North Gate", "Face north. Let the pack close or strike from range.", ["barbarian", "spider", "barbarian"], [0, 0, 0]],
  ["Split Fangs", "The pack splits. Watch the side gate for the pounce.", ["spider", "barbarian", "spider", "barbarian"], [0, 0, 1, 0]],
  ["The Long Draw", "An archer covers the charge. Dodge across the shot.", ["banditArcher", "barbarian", "spider", "briarBeast"], [0, 1, 0, 3]],
  ["Ember Crown", "Stun the dragon or dodge its three lanes. Strike when it dips.", ["dragon", "spider", "barbarian"], [0, 1, 3]],
  ["Pale Lanterns", "Circle the wisps and keep clear of their blasts.", ["wisp", "wisp", "spider", "spider", "barbarian"], [1, 3, 0, 2, 2]],
  ["Dune Watch", "Close on the vipers before their guards surround you.", ["sandViper", "briarBeast", "barbarian", "sandViper", "spider"], [0, 0, 2, 1, 3]],
  ["Thornwall", "Break through the beasts to silence the archers.", ["briarBeast", "banditArcher", "briarBeast", "banditArcher", "spider"], [0, 0, 2, 2, 3]],
  ["Ashen Court", "Hunt the dragon or clear its escort first.", ["dragon", "briarBeast", "wisp", "barbarian", "spider"], [0, 3, 1, 2, 0]]
];

const labels = { barbarian: "Raider", spider: "Spider", briarBeast: "Briar beast", banditArcher: "Archer",
  wisp: "Wisp", dragon: "Dragon", sandViper: "Viper" };

export function encounter(wave, risk, partySize, seed) {
  const [title, hint, types, gates] = formations[(wave - 1) % formations.length];
  const roster = [...types];
  const extra = Math.min(6, Math.floor((wave - 1) / 3) + Math.max(0, partySize - 1));
  for (let i = 0; i < extra; i++) {
    // Later waves need covering fire even when the base formation repeats.
    roster.push(wave >= 7 && i === 0 ? "banditArcher"
      : ["spider", "barbarian", "briarBeast"][(seed + i + wave) % 3]);
  }
  if (risk) roster.push("spider");
  // Finish the first lesson with a guarded approach. Later groups mix
  // in one guard at most, including when the party gets reinforcements.
  const guardIndex = wave % 4 === 1 || wave % 4 === 2 ? types.lastIndexOf("barbarian") : -1;
  const counts = new Map();
  const lanes = [0, 0, 0, 0];
  const enemies = roster.map((type, index) => {
    const vanguard = index === guardIndex;
    const label = vanguard ? "Crest guard" : labels[type];
    counts.set(label, (counts.get(label) || 0) + 1);
    const gate = risk && index === roster.length - 1 ? 2 : gates[index] ?? (index % 4);
    const side = seed % 2 && gate % 2 ? 4 - gate : gate;
    const lane = lanes[side]++;
    return { type, vanguard, entrance: side + [4, 8, 0, 12][lane % 4], delay: lane * 1.1 + index * 0.3 };
  });
  // The enemy factories stop at wave 12. Continue increasing pressure
  // through wave 50 without changing attack warnings or the actor cap.
  const late = Math.min(38, Math.max(0, wave - 12));
  return {
    title, hint, enemies,
    roster: Array.from(counts, ([label, count]) => label + (count > 1 ? " ×" + count : "")).join("  ·  "),
    health: (Math.min(1.1, .72 + (wave - 1) * .04) + late * .015) * (1 + Math.max(0, partySize - 1) * .22),
    damage: 1.08 + Math.min(wave - 1, 11) * .012 + late * .014,
    speed: risk ? 1.15 : 1
  };
}

export function waveHealing(wave, equipped) {
  return (wave > 1 ? 10 : 0) + (equipped.includes("bloom") ? 22 : 0);
}

export function payout(wave, risk, flawless) {
  const xp = 18 + Math.min(62, wave * 8) + 3*Math.min(38, Math.max(0,wave-12));
  return { xp, bonus: (risk ? Math.ceil(xp / 2) : 0) + (flawless ? 10 : 0) };
}

export function sigilStrike(equipped, damage, distanceSq, hit, fresh) {
  let multiplier = equipped.includes("glass") ? 1.4 : 1;
  if (equipped.includes("fang") && distanceSq <= 16) multiplier *= 1.5;
  if (equipped.includes("star") && distanceSq > 36) multiplier *= 1.65;
  const echo = equipped.includes("echo") && hit > 0 && hit % 3 === 0;
  const frost = equipped.includes("frost") && fresh;
  return {
    damage: Math.round(damage * multiplier) + (echo ? 32 : 0) + (frost ? 25 : 0),
    stun: frost ? 1.5 : echo ? 1 : 0,
    effect: frost ? "Rime" : echo ? "Thunder" : ""
  };
}
