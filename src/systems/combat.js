// Combat rules shared by local and replicated attacks. Timers are simulation seconds.
export const FOLLOW_TIME = 2.5;
export const FOLLOW_GAIN = 6;
export const OPEN_TIME = 1.35;
export const CREST_BURST_STUN = .4;
export const SPARK_TIME = 3.5;
export const QUICK_RANGE = 12;
export const RIPOSTE_TIME = 1.6;
export const TIP_DISTANCE = 2.65;
export const burstRadius = 3.35;
export const DRAW_TIME = .9;
export const STEADY_TIME = .18;
const FULL_ARROW = 2.2;
export const FULL_FLAME_BONUS = 16;
export const MOVING_DRAW = .88;
const movingLimit = kind => kind === "arrow" ? MOVING_DRAW : .97;
const NOCK_TIME = .14;
const STILL_SPEED = .15;

export function beginDraw(actor, kind) {
  if (actor.draw || actor.rollTimer > 0) return false;
  actor.draw = { kind, time: 0, still: 0, power: 0, released: false };
  return true;
}

// A tap still has a short nock. Once the string is under tension the
// release samples the last visible frame, even at a low frame rate.
export function advanceDraw(actor, dt, held, moving) {
  const draw = actor.draw;
  draw.released ||= !held;
  const movingNow = moving || Math.hypot(actor.velocity?.x || 0, actor.velocity?.z || 0) > STILL_SPEED;
  draw.blocked = movingNow;
  const limit = movingLimit(draw.kind);
  if (draw.released && draw.time >= NOCK_TIME) {
    if (movingNow) draw.power = draw.tension * limit;
    return true;
  }
  draw.time = Math.min(draw.released ? NOCK_TIME : DRAW_TIME, draw.time + dt);
  draw.still = movingNow ? 0 : Math.min(STEADY_TIME, draw.still + dt);
  const tension = draw.time < NOCK_TIME ? .26 * draw.time / NOCK_TIME
    : .26 + .74 * (draw.time - NOCK_TIME) / (DRAW_TIME - NOCK_TIME);
  draw.tension = tension;
  draw.power = tension * (limit + (1 - limit) * draw.still / STEADY_TIME);
  return false;
}

export function shotPower(action, state) {
  if (!["arrow", "pierce", "heartseeker"].includes(action) || !Number.isFinite(state.shotPower)) return;
  // Room velocities are rounded to hundredths on each axis.
  const moving = Math.hypot(state.vx || 0, state.vz || 0) > STILL_SPEED + .01;
  return Math.max(0, Math.min(moving ? movingLimit(action) : 1, state.shotPower));
}

export function resetTechnique(actor) {
  actor.riposteTime = actor.secondaryBuffer = 0;
  actor.queuedSkill = null;
  actor.technique = "";
  actor.draw = null;
  actor.shotPower = undefined;
}

// Buffer only behind a committed basic attack. A bow can be held indefinitely,
// so the window starts on release. Utilities can act as soon as the pose ends.
export function skillWaitsForPrimary(actor, slot) {
  if (!["slash", "thrust", "lightning", "arrow"].includes(actor.attackKind)) return false;
  if (slot === "utility") return actor.attacking && (actor.character === "wizard" || actor.character === "sentinel");
  if (slot === "special" && actor.character === "wizard") return false;
  return (slot === "special" || slot === "payoff") && (actor.attacking || actor.attackCooldown > 0);
}

export function advanceTechnique(actor, dt) {
  actor.riposteTime = Math.max(0, (actor.riposteTime || 0) - dt);
  actor.secondaryBuffer = Math.max(0, (actor.secondaryBuffer || 0) - dt);
}

// Breathing room matters even at high levels. Hit refunds still apply immediately.
export function recoverResource(actor, dt) {
  if (actor.character !== "sentinel" && (actor.attacking || actor.rollTimer > 0)) return;
  actor.mana = Math.min(actor.maxMana, actor.mana + actor.manaRegen * dt);
}

// Pay at commit, then carry the result all the way to contact. An arrow
// already in flight cannot benefit from a later roll, kit change or regen.
export function commitPrimary(actor, tuning) {
  if (actor.character === "knight" && actor.riposteTime > 0) {
    actor.riposteTime = 0;
    return "riposte";
  }
  const ranger = actor.character === "ranger";
  if (ranger && actor.shotPower === 1) return "draw";
  if (!ranger && actor.character !== "wizard") return "";
  const cost = ranger ? tuning.arrowFocusCost : tuning.lightningManaCost;
  if (actor.mana < cost) return "spent";
  actor.mana -= cost;
  return "";
}

export function techniqueFor(action, value, power) {
  if (action === "slash" && value === "riposte") return value;
  if (action === "arrow" && value === "draw" && (power === undefined || power === 1)) return value;
  if ((action === "arrow" || action === "lightning") && value === "spent") return value;
  return "";
}

export function rollDamage(action, tuning, random = Math.random) {
  return tuning[action + "DamageMin"] + (tuning[action + "DamageBonus"] || 0)
    + Math.floor(random() * tuning[action + "DamageSpread"]);
}

// Range is measured in the horizontal plane. The knight's slash is measured
// to the centre, other attacks catch the near edge of a large body.
export function sweepProfile(action, t, technique) {
  switch (action) {
    case "slash": return { reach: t.slashRange + (technique === "riposte" ? .65 : 0), dot: .18, centre: true, push: t.slashKnockback * 1.8 };
    case "bash": return { reach: 2.55, dot: .26, stun: t.bashKnockback, push: t.bashVelocity + 3 };
    case "sweep": return { reach: t.sweepRange, dot: .26, stun: t.sweepStun, push: 8 };
    case "thrust": return { reach: t.thrustRange, dot: .82, push: t.thrustKnockback * 2.5 };
    case "shove": return { reach: 2.4, dot: .2, stun: t.shoveStun, push: t.shoveVelocity + 3 };
    case "moulinet": return { reach: t.moulinetRadius, dot: -1, stun: .3, push: 7 };
    case "hook": return { reach: t.hookRange, dot: .86, stun: t.hookStun, push: -t.hookPull, nearest: true };
    case "skewer": return { reach: t.skewerRange, dot: .6, stun: .5, push: 9 };
    case "burst": return { reach: burstRadius, dot: -1, push: 7 };
    case "stormcrown": return { reach: t.stormcrownRadius, dot: -1, stun: .8, push: 8 };
    case "parting": return { reach: 2.5, dot: .5, stun: .4, push: 11 };
    default: return null;
  }
}

export function inSweep(profile, distance, dot, radius) {
  return dot >= profile.dot && distance <= profile.reach + (profile.centre ? 0 : radius);
}

export function openEnemy(enemy, duration = OPEN_TIME) {
  enemy.openTime = duration;
}

export function tickEnemyCombat(enemy, dt) {
  if (enemy.evadeCooldown > 0) enemy.evadeCooldown = Math.max(0, enemy.evadeCooldown - dt);
  if (enemy.stepTime > 0) {
    enemy.stepTime = Math.max(0, enemy.stepTime - dt);
    if (!enemy.stepTime) enemy.velocity.multiplyScalar(.22);
  }
  if (enemy.openTime > 0) enemy.openTime = Math.max(0, enemy.openTime - dt);
  if (enemy.sparkTime > 0) enemy.sparkTime = Math.max(0, enemy.sparkTime - dt);
  if (enemy.hitGrace > 0) enemy.hitGrace = Math.max(0, enemy.hitGrace - dt);
  if (enemy.followUp && (enemy.followUp.time -= dt) <= 0) enemy.followUp = null;
}

export function drawDamage({ action, technique, shotPower: power }, damage) {
  // A starter arrow deals 4 at the nock, 23 at the running limit and
  // 37 at the anchor. Scale the whole curve with the equipped bow.
  if (action === "arrow") {
    if (technique === "draw") damage *= FULL_ARROW;
    else if (power !== undefined) {
      // The final stretch is available only on steady feet. Ramp up
      // continuously as the hand approaches the anchor.
      const finish = Math.max(0, (power - MOVING_DRAW) / (1 - MOVING_DRAW));
      damage *= 1.6 * power ** 1.35 + (FULL_ARROW - 1.6) * finish ** 2;
    }
  } else if (power !== undefined) {
    damage *= .65 + .35 * power ** 1.65;
    if (action === "pierce" && power === 1) damage += FULL_FLAME_BONUS;
  }
  return damage;
}

// A single direct hit takes the opening. A skill can create the next
// opening by interrupting a real windup. Damage over time bypasses this.
export function resolveStrike(enemy, attack, distance, damage, covered = false) {
  const { action, technique, shotPower: power } = attack;
  damage = drawDamage(attack, damage);
  const opening = enemy.openTime > 0;
  const tip = action === "thrust" && distance >= TIP_DISTANCE;
  // Check the incoming angle before spending a mark or the cast's one refund.
  // Crown of Storms is a guard breaker and can still detonate a mark.
  const surge = enemy.sparkTime > 0 && (action === "stormcrown" || (action === "burst" && !covered));
  let label = "", mana = 0, guard = 0, stun = 0;
  // Burst hits each target differently. A guard can brace again before
  // the caster finishes recovering and releases another bolt.
  if (action === "burst" && !covered) stun = enemy.vanguard ? CREST_BURST_STUN : .64;
  if (technique === "spent") {
    damage *= .4;
    label = action === "arrow" ? "Weak shot" : "Weak bolt";
  } else if (technique === "riposte") {
    damage *= 2.25;
    stun = .65;
    label = "Riposte";
  } else if (technique === "draw") {
    label = "Full draw";
  } else if (tip) {
    damage *= 1.65;
    label = "Long reach";
    mana = 6;
  } else if (action === "arrow") {
    mana = 3;
  } else if (action === "lightning") {
    if (enemy.sparkTime > 0) {
      // Extra bolts cannot extend the window to detonate the mark.
      damage *= .5;
      label = "Already marked";
    } else if (!covered) {
      enemy.sparkTime = SPARK_TIME;
      mana = 8;
    }
  } else if (surge) {
    enemy.sparkTime = 0;
    damage += 30;
    label = "Overload";
    mana = 12;
  }
  // Gradual falloff from 12 to 20 metres. Steady shots and special
  // abilities keep their reach. Distance is measured from the launch spot.
  if ((action === "arrow" || action === "lightning") && technique !== "draw" && distance > QUICK_RANGE) {
    const falloff = power === undefined ? 1 : Math.min(1, (1 - power) * 2);
    damage *= 1 - falloff * Math.min(.5, (distance - QUICK_RANGE) / 16);
    if (!label) label = "Distant";
  }
  if (opening) {
    enemy.openTime = 0;
    damage *= 1.5;
    label = label ? label + " + punish" : "Punish";
  }
  // Resource returns are per swing, even if the tip catches a whole line.
  if (action === "slash") guard = attack.tuning.guardOnSlashHit;
  if (attack.rewarded) guard = mana = 0;
  if (guard || mana) attack.rewarded = true;
  const reward = { damage: Math.round(damage), label, mana, guard, stun };
  if (tip || surge || technique === "draw" || technique === "riposte") reward.precise = true;
  return reward;
}

export function interrupt(enemy, duration, action) {
  if (!(duration > 0)) return false;
  enemy.stepTime = 0;
  enemy.stunned = Math.max(enemy.stunned || 0, duration);
  const attacking = ["attack", "lunge", "pulse", "draw", "spit", "hex", "fire"].includes(enemy.state);
  if (!attacking) return false;
  const broken = !enemy.attackHitDone;
  if (broken) {
    // Allies can punish during the stagger. A stronger sigil stun still counts.
    const quickRecovery = enemy.vanguard && action === "burst";
    openEnemy(enemy, quickRecovery ? Math.min(duration, OPEN_TIME) : OPEN_TIME);
  }
  enemy.state = "chase";
  enemy.attackType = null;
  enemy.attackTimer = 0;
  enemy.attackHitDone = false;
  enemy.cooldown = Math.max(enemy.cooldown || 0, duration + .32);
  return broken;
}

// Raiders brace early in an overhead blow. Bonewardens keep their
// shield up almost to contact. Both expose their backs and recovery.
export function crestRaised(enemy) {
  if (enemy.stunned > 0 || enemy.openTime > 0) return false;
  if (enemy.state === "attack" && enemy.attackType === "heavy" && !enemy.attackHitDone) {
    const brace = enemy.type === "bonewarden" ? .52 : enemy.type === "barbarian" ? .32 : 0;
    return enemy.attackTimer < enemy.attackDuration * brace;
  }
  return !!enemy.vanguard && (enemy.state === "entering" || enemy.state === "chase" || enemy.state === "patrol");
}

// Incoming vector points from attacker to guard. Combat passes a unit
// vector, the HUD already has the displacement and its horizontal length.
export function crestCovers(enemy, dx, dz, length = 1) {
  return crestRaised(enemy) && length > 0
    && Math.sin(enemy.yaw) * dx + Math.cos(enemy.yaw) * dz >= .35 * length;
}

export function resolveCrest(enemy, stun, reward) {
  if (stun > 0) {
    openEnemy(enemy);
    reward.label = "Guard break";
  } else {
    reward.damage = Math.max(1, Math.round(reward.damage * .3));
    reward.label = "Guarded";
    reward.guarded = true;
  }
}
