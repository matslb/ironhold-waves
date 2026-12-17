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
  draw: { ...shot, kind: "draw", duration: 1.15, cooldown: 1.1, variant: "arrow", speed: 20, life: 1.7,
    damage: 16, guard: 22, muzzle: [-.5, 1.55, -.5], sound: "arrow" },
  spit: { ...shot, kind: "spit", duration: 1.08, cooldown: .95, variant: "venom", speed: 13, life: 2.4,
    damage: 18, guard: 24, muzzle: [0, .75, -.85], sound: "wispPulse" },
  hex: { ...shot, kind: "hex", duration: 1.23, cooldown: 1.09, variant: "hex", speed: 11, life: 3,
    damage: 16, guard: 24, muzzle: [0, 1, 0], sound: "wispPulse" },
  fire: { ...shot, kind: "fire", duration: 1.62, cooldown: 1.13, variant: "fire", arc: .29, speed: 7.5, life: 3.8,
    damage: 24, guard: 40, muzzle: [0, .28, -2.02], sound: "dragonFire" }
};

const venomFan = {
  ...specials.spit, duration: 1.39, arc: .41, cooldown: 1.12, speed: 11, life: 1.52,
  damage: 12, guard: 19, muzzle: [0, 1.42, -.77], spread: [0, .36, -.36]
};

export function enemyMove(enemy) {
  if (enemy.type === "sunScorpion" && enemy.state === "spit") return venomFan;
  return enemy.state === "attack" ? swings[enemy.type]?.[enemy.attackType] : specials[enemy.state];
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
  if (enemy.cooldown > 0 || enemy.openTime > 0) return null;
  switch (enemy.type) {
    case "bellDiver": return distance < 2.45 ? swings.bellDiver.slash
      : distance <= swings.bellDiver.heavy.reach - .3 ? swings.bellDiver.heavy : null;
    case "sunScorpion": return distance < 2.3 ? swings.sunScorpion.slash
      : distance < attackReach(swings.sunScorpion.heavy, enemy.radius) ? swings.sunScorpion.heavy
      : distance < 12 ? venomFan : null;
    case "frostHart": return distance < 3 ? swings.frostHart.slash
      : distance < 10 ? swings.frostHart.heavy : null;
    case "dragon": return distance > 3.8 && distance < 14 ? specials.fire : null;
    case "banditArcher": return distance > 3.2 && distance < 16 ? specials.draw : null;
    case "sandViper": return distance > 2.6 && distance < 14 ? specials.spit : null;
    case "wisp": return distance <= specials.pulse.reach ? specials.pulse : distance < 16 ? specials.hex : null;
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
