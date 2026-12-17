// The host uses these profiles for contact and the client uses the same
// geometry for its warnings. Angles are half-widths in radians, measured
// from the facing at commitment. Distance is in world metres.
export const STRIKE_AT = Object.freeze({
  slash: .52, heavy: .58, lunge: .54, pulse: .56, draw: .62, spit: .6, hex: .55, fire: .5
});
export const DRAGON_VOLLEY_TIMES = Object.freeze([STRIKE_AT.fire, .68, .86]);
export const DRAGON_VOLLEY_SPREAD = Object.freeze([0, .25, -.25]);

const slash = { kind: "slash", duration: 1.05, arc: .91, reach: 1.85, damage: 19, guard: 25, push: 0, cooldown: .49 };
const heavy = { kind: "heavy", duration: 1.54, arc: .57, reach: 2.15, damage: 36, guard: 49, push: .22, cooldown: .73 };
const swings = {
  barbarian: { slash, heavy },
  bellDiver: {
    slash: { ...slash, duration: 1.22, reach: 2.04, arc: 1.13, guard: 34 },
    // The wave breaks beyond the diver's fists. Roll in to punish.
    heavy: { ...heavy, duration: 1.85, arc: Math.PI, inner: 2.15, reach: 5.6, damage: 25, guard: 44, push: .45 }
  },
  sunScorpion: {
    slash: { ...slash, duration: 1.07, arc: 1.23, damage: 15 },
    heavy: { ...heavy, duration: 1.34, arc: .32, reach: 3.26, damage: 23, guard: 32 }
  },
  frostHart: {
    slash: { ...slash, duration: 1.28, arc: 1.45, reach: 2.56, damage: 22, guard: 35 },
    // The circle stays where its target stood at commitment.
    heavy: { ...heavy, duration: 1.72, arc: Math.PI, atTarget: true, reach: 1.85, damage: 25, guard: 38, cooldown: 1.04 }
  },
  bonewarden: {
    slash: { ...slash, duration: 1.11, arc: .4, damage: 21 },
    heavy: { ...heavy, duration: 1.47, arc: 1.18, damage: 29, guard: 43 }
  },
  bogLurker: {
    slash: { ...slash, duration: 1.21, arc: 1.19, damage: 21 },
    heavy: { ...heavy, duration: 1.89, arc: Math.PI, reach: 2.36, damage: 28, guard: 40 }
  },
  briarBeast: {
    slash: { ...slash, duration: 1.1, arc: .67 },
    heavy: { ...heavy, duration: 1.65, arc: .46, reach: 2.65, guard: 56, push: .42 }
  }
};

const shot = { arc: .2, reach: 3.2, ranged: true, aimHeight: .95 };
const specials = {
  lunge: { kind: "lunge", duration: .99, arc: .63, reach: 1.3, damage: 17, guard: 23, push: .18, cooldown: .56 },
  pulse: { kind: "pulse", duration: 1.24, arc: Math.PI, reach: 2.65, damage: 17, guard: 25, push: .16, cooldown: .76 },
  draw: { ...shot, kind: "draw", duration: 1.15, cooldown: 1.1, variant: "arrow", speed: 23, life: 1.7,
    damage: 16, guard: 22, muzzle: [-.5, 1.55, -.5], sound: "arrow" },
  spit: { ...shot, kind: "spit", duration: 1.08, cooldown: .95, variant: "venom", speed: 16, life: 2.4,
    damage: 18, guard: 24, muzzle: [0, .75, -.85], sound: "wispPulse" },
  hex: { ...shot, kind: "hex", duration: 1.23, cooldown: 1.09, variant: "hex", speed: 14, life: 3,
    damage: 16, guard: 24, muzzle: [0, 1, 0], sound: "wispPulse" },
  fire: { ...shot, kind: "fire", duration: 1.62, cooldown: 1.13, variant: "fire", arc: .29, speed: 9.5, life: 3.8,
    damage: 24, guard: 40, muzzle: [0, .28, -2.02], sound: "dragonFire" }
};

const venomFan = {
  ...specials.spit, duration: 1.39, arc: .41, cooldown: 1.12, speed: 13, life: 1.52,
  damage: 12, guard: 19, muzzle: [0, 1.42, -.77], spread: [0, .36, -.36]
};

// The same guardian profile drives the warning mesh, hit test and late joins.
const guardianMoves = {
  glowroot: { base:swings.bogLurker.heavy, ...swings.bogLurker.heavy, reach:3.35, duration:2.02 },
  amber: { base:venomFan, ...venomFan, spread:[0,.22,-.22,.44,-.44], arc:.5, life:1.7 },
  undertow: { base:swings.bellDiver.heavy, ...swings.bellDiver.heavy, reach:7.8, inner:2.55 },
  blackice: { base:swings.frostHart.heavy, ...swings.frostHart.heavy, reach:2.9, damage:29, cooldown:.84 }
};
export const MAX_SHOT_LANES = Math.max(DRAGON_VOLLEY_SPREAD.length, venomFan.spread.length, guardianMoves.amber.spread.length);

function guardianMove(enemy,move) {
  const special = guardianMoves[enemy.delveId];
  return special && move && special.base===move ? special : move;
}

export function enemyMove(enemy) {
  if (enemy.type === "sunScorpion" && enemy.state === "spit") return guardianMove(enemy,venomFan);
  return enemy.state === "attack" ? guardianMove(enemy,swings[enemy.type]?.[enemy.attackType]) : specials[enemy.state];
}

export function attackReach(move, radius) {
  return move.reach + (move.ranged || move.inner || move.atTarget || move.kind === "pulse" ? 0 : radius);
}

export function inStrikeZone(enemy, move, point) {
  const dx = point.x - enemy.position.x, dz = point.z - enemy.position.z;
  if (move.atTarget) {
    return Math.hypot(dx + Math.sin(enemy.yaw) * enemy.aimDistance, dz + Math.cos(enemy.yaw) * enemy.aimDistance) <= move.reach;
  }
  const distance = Math.hypot(dx, dz);
  if (move.inner && distance < move.inner) return false;
  if (distance > attackReach(move, enemy.radius)) return false;
  if (move.arc === Math.PI || distance < .001) return true;
  const forward = -Math.sin(enemy.yaw) * dx - Math.cos(enemy.yaw) * dz;
  return forward >= Math.cos(move.arc) * distance;
}

// The first raider blow is always light. Wardens probe then sweep, rootmaws
// punish distance with a long headbutt, and lurkers slam the ground up close.
export function nextEnemyMove(enemy, distance) {
  return guardianMove(enemy,selectMove(enemy,distance));
}

function selectMove(enemy, distance) {
  if (enemy.cooldown > 0 || enemy.openTime > 0) return null;
  switch (enemy.type) {
    case "bellDiver": return distance < (enemy.delveId==="undertow" ? 2.65 : 2.45) ? swings.bellDiver.slash
      : distance <= guardianMove(enemy,swings.bellDiver.heavy).reach - .3 ? swings.bellDiver.heavy : null;
    case "sunScorpion": return distance < 2.3 ? swings.sunScorpion.slash
      : distance < attackReach(swings.sunScorpion.heavy, enemy.radius) ? swings.sunScorpion.heavy
      : distance < 12 ? venomFan : null;
    case "frostHart": return distance < 3 ? swings.frostHart.slash
      : distance < 10 ? swings.frostHart.heavy : null;
    case "dragon": return distance > 3.8 && distance < 19 ? specials.fire : null;
    case "banditArcher": return distance > 3.2 && distance < 21 ? specials.draw : null;
    case "sandViper": return distance > 2.6 && distance < 17 ? specials.spit : null;
    case "wisp": return distance <= specials.pulse.reach ? specials.pulse : distance < 18 ? specials.hex : null;
    case "spider": return distance <= attackReach(specials.lunge, enemy.radius) - .1 ? specials.lunge : null;
  }
  const previous = enemy.lastSwing;
  const moves = swings[enemy.type];
  if (!moves) return null;
  const close = distance < 1.6 + enemy.radius;
  const reach = enemy.type === "briarBeast" && !close && distance < attackReach(moves.heavy, enemy.radius) - .3;
  if (!close && !reach) return null;
  if (reach || (enemy.type === "bogLurker" ? previous !== "heavy" : previous === "slash")) return moves.heavy;
  return moves.slash;
}

// Melee commits as soon as the shape appears. A shot can turn while the
// shooter draws, but stays fixed for the final 440 ms and the entire volley.
export function canTrackShot(move, elapsed) {
  return move.ranged && elapsed < move.duration * STRIKE_AT[move.kind] - .44;
}

// Set once when the host seeds a wild encounter. A rematch stacks on top
// of that hall's tier, never on the last guardian's already scaled stats.
const tiers = [
  { health:1.1, damage:1.1, speed:1, xp:1 },
  { health:1.72, damage:1.6, speed:1.12, xp:1.6 },
  { health:2.5, damage:2.12, speed:1.22, xp:2.4 }
];

export function scaleValleyEnemy(enemy, tier, rank = 0) {
  const stats = tiers[tier - 1];
  enemy.tier = tier;
  enemy.health = enemy.maxHealth = Math.round(enemy.maxHealth * stats.health * (1 + .09 * rank));
  enemy.damageMul = (enemy.damageMul || 1) * stats.damage * (1 + .07 * rank);
  enemy.speed *= stats.speed;
  enemy.xpMul = stats.xp;
}

// Close the gap on a hero who keeps attacking while backing away.
// Ease off near contact so a sprint or a dodge can still break pursuit.
export function pursuitSpeed(enemy, distance) {
  const pace = enemy.speed * (enemy.type === "spider" ? 1.24 : 1.1);
  const run = Math.min(1, Math.max(0, (distance - 3) / 5));
  const rushing = enemy.hitGrace > 0 && !enemy.desiredRange && enemy.type !== "wisp";
  return Math.min(7.4, rushing ? Math.max(5.9, pace) + 1.65 * run : pace + 2.15 * run);
}

// A first hit can draw one idle ally. Do not spread the alert through a
// wall or between a hall and the valley, or chain it through other patrols.
export function alertPatrol(enemy, enemies, wallBetween) {
  let nearest;
  let best = (enemy.tier === 1 ? 9 : 14) ** 2;
  for (const other of enemies) {
    if (other === enemy || other.dead || !other.exploration || other.state !== "patrol"
        || other.delveId !== enemy.delveId || other.hitGrace > 0) continue;
    const d2 = (other.position.x - enemy.position.x) ** 2 + (other.position.z - enemy.position.z) ** 2;
    if (d2 < best && !wallBetween(enemy.position, other.position)) {
      best = d2;
      nearest = other;
    }
  }
  if (nearest) {
    nearest.state = "chase";
    nearest.hitGrace = 5;
  }
}
