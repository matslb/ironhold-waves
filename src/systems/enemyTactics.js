// The host uses these profiles for contact and the client uses the same
// geometry for its warnings. Angles are half-widths in radians, measured
// from the facing at commitment. Distance is in world metres.
export const STRIKE_AT = Object.freeze({
  slash: .52, heavy: .58, lunge: .54, pulse: .56, draw: .62, spit: .6, hex: .55, fire: .5
});
export const DRAGON_VOLLEY_TIMES = Object.freeze([STRIKE_AT.fire, .68, .86]);
export const DRAGON_VOLLEY_SPREAD = Object.freeze([0, .25, -.25]);

const slash = { kind: "slash", warning: "barbarianAttack", duration: .97, arc: .91, reach: 1.85, damage: 19, guard: 25, push: 0, cooldown: .49 };
const heavy = { kind: "heavy", warning: "barbarianHeavy", duration: 1.36, arc: .57, reach: 2.15, damage: 36, guard: 49, push: .22, cooldown: .56 };
const swings = {
  barbarian: { slash, heavy: { ...heavy, stun: .48 } },
  bellDiver: {
    slash: { ...slash, warning: "boneRattle", duration: 1.09, reach: 2.04, arc: 1.13, guard: 34 },
    // The wave breaks beyond the diver's fists. Roll in to punish.
    heavy: { ...heavy, warning: "bellSurge", duration: 1.85, arc: Math.PI, inner: 2.15, stun: .5, reach: 5.6, damage: 25, guard: 44, push: .45 }
  },
  sunScorpion: {
    slash: { ...slash, warning: "spiderLunge", duration: .98, arc: 1.23, damage: 15 },
    heavy: { ...heavy, warning: "tailSting", duration: 1.34, arc: .32, reach: 3.26, damage: 23, guard: 32 }
  },
  frostHart: {
    slash: { ...slash, warning: "iceStep", duration: 1.12, arc: 1.45, reach: 2.56, damage: 22, guard: 35 },
    // The circle stays where its target stood at commitment.
    heavy: { ...heavy, warning: "frostCall", duration: 1.72, arc: Math.PI, atTarget: true, reach: 1.85, damage: 25, guard: 38, cooldown: 1.04 }
  },
  bonewarden: {
    slash: { ...slash, warning: "boneRattle", duration: .97, arc: .4, damage: 21 },
    heavy: { ...heavy, warning: "boneSweep", duration: 1.28, arc: 1.18, damage: 29, guard: 43 }
  },
  bogLurker: {
    slash: { ...slash, warning: "mireSwing", duration: 1.07, arc: 1.19, damage: 21 },
    heavy: { ...heavy, warning: "mireSlam", duration: 1.64, stun: .56, arc: Math.PI, reach: 2.36, damage: 28, guard: 40 }
  },
  briarBeast: {
    slash: { ...slash, warning: "branchSnap", duration: .99, arc: .67 },
    heavy: { ...heavy, warning: "rootCharge", duration: 1.46, stun: .6, arc: .46, reach: 2.65, guard: 56, push: .42 }
  }
};

const shot = { arc: .2, reach: 3.2, ranged: true, aimHeight: .95 };
const specials = {
  lunge: { kind: "lunge", warning: "spiderLunge", duration: .94, arc: .63, reach: 1.3, damage: 17, guard: 23, push: .18, cooldown: .48 },
  pulse: { kind: "pulse", warning: "wispPulse", duration: 1.09, arc: Math.PI, reach: 2.65, damage: 17, guard: 25, push: .16, cooldown: .57 },
  draw: { ...shot, kind: "draw", warning: "bowDraw", duration: .99, cooldown: .78, variant: "arrow", speed: 23, life: 1.7,
    damage: 16, guard: 22, muzzle: [-.5, 1.55, -.5], sound: "arrow" },
  spit: { ...shot, kind: "spit", warning: "hiss", duration: .96, cooldown: .71, variant: "venom", speed: 16, life: 2.4,
    damage: 18, guard: 24, muzzle: [0, .75, -.85], sound: "spit" },
  hex: { ...shot, kind: "hex", warning: "wispHum", duration: 1.08, cooldown: .82, variant: "hex", speed: 14, life: 3,
    damage: 16, guard: 24, muzzle: [0, 1, 0], sound: "hex" },
  fire: { ...shot, kind: "fire", warning: "dragonRoar", duration: 1.5, cooldown: .96, variant: "fire", arc: .29, speed: 9.5, life: 3.8,
    damage: 24, guard: 40, muzzle: [0, .28, -2.02], sound: "dragonFire" }
};

const venomFan = {
  ...specials.spit, duration: 1.26, arc: .41, cooldown: .89, speed: 13, life: 1.52,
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
  { level:1, health:1.1, damage:1.1, speed:1, xp:1 },
  { level:9, health:1.72, damage:1.6, speed:1.12, xp:1.6 },
  { level:19, health:2.5, damage:2.12, speed:1.22, xp:2.4 }
];

export function scaleValleyEnemy(enemy, tier, rank = 0, veteran = 0) {
  const stats = tiers[tier - 1];
  enemy.tier = tier;
  // Wild patrols have no authored level. Rate the same spawn roll, tier,
  // rematch and outer-valley growth that set their strength, once at home.
  enemy.level ??= stats.level + (enemy.spawnWave ?? 1) - 1 + rank + Math.round(25 * veteran);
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

// Only react to visible windups or shots already in flight. The step uses
// ordinary movement and collision, so a wide swing or a corner can catch it.
export function tryEvade(enemy, target, distance, toward, shots, wallBetween, bodyHeight) {
  if (enemy.type !== "banditArcher" && enemy.type !== "sandViper" && enemy.type !== "spider") return false;
  if (enemy.state !== "chase" || enemy.evadeCooldown > 0 || enemy.openTime > 0
      || enemy.stunned > 0 || enemy.chill > 0) return false;

  let x = 0, z = 0;
  if ((target.swing === "slash" || target.swing === "thrust") && distance < 3.8
      && Math.sin(target.yaw) * toward.x + Math.cos(target.yaw) * toward.z > .45) {
    // Get out of sword reach, or cut across a narrow spear thrust.
    const side = enemy.stepSide || 1;
    const back = target.swing === "slash" ? .92 : .36;
    const across = Math.sqrt(1 - back * back) * side;
    x = -toward.x * back - toward.z * across;
    z = -toward.z * back + toward.x * across;
  } else if (shots?.length) {
    for (const shot of shots) {
      if (shot.visualOnly || shot.hitIds?.has(enemy)) continue;
      const p = shot.group.position, v = shot.velocity;
      const dx = enemy.position.x - p.x, dz = enemy.position.z - p.z;
      const speed = Math.hypot(v.x, v.z);
      // Incoming fire from behind the foe rewards flanking in co-op.
      if (speed < 1 || v.x * toward.x + v.z * toward.z >= 0) continue;
      const time = (dx * v.x + dz * v.z) / (speed * speed);
      if (time < .12 || time > Math.min(.34, shot.life)) continue;
      const miss = (dz * v.x - dx * v.z) / speed;
      const height = p.y + time * v.y - enemy.group.position.y;
      if (Math.abs(miss) > enemy.radius + shot.radius || height < -shot.radius
          || height > bodyHeight(enemy) + shot.radius
          || wallBetween(p, enemy.position)) continue;
      const side = Math.abs(miss) > .08 ? Math.sign(miss) : enemy.stepSide || 1;
      x = -v.z * side / speed;
      z = v.x * side / speed;
      break;
    }
  }
  if (!x && !z) return false;
  enemy.stepSide = -(enemy.stepSide || 1);
  enemy.stepTime = .2;
  enemy.evadeCooldown = enemy.type === "spider" ? 4 : 3.2;
  enemy.velocity.set(x * 9, 0, z * 9);
  return true;
}

// A first hit can draw one idle ally. Do not spread the alert through a
// wall or between a hall and the valley, or chain it through other patrols.
export function alertPatrol(enemy, enemies, wallBetween, sourceId) {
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
    nearest.provokedBy = sourceId;
    nearest.hitGrace = 5;
  }
}
