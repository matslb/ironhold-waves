// Combat rules shared by local and replicated attacks. Timers are simulation seconds.
export const FOLLOW_TIME = 2.5;
export const FOLLOW_GAIN = 6;
export const OPEN_TIME = 1.35;
export const CREST_BURST_STUN = .4;
export const SPARK_TIME = 3.5;
export const DRAW_TIME = 1.2;
export const STEADY_TIME = .4;
export const QUICK_RANGE = 12;
export const RIPOSTE_TIME = 1.6;
export const TIP_DISTANCE = 2.65;
export const burstRadius = 3.35;

export function resetTechnique(actor) {
  actor.riposteTime = actor.drawTime = actor.secondaryBuffer = 0;
  actor.technique = "";
  actor.drawBlocked = false;
}

export function advanceTechnique(actor, dt, moving = false) {
  actor.riposteTime = Math.max(0, (actor.riposteTime || 0) - dt);
  // A ranger can nock on the move, but must finish the draw on steady feet.
  // Looking around never interrupts a draw.
  if (actor.character === "ranger") {
    actor.drawBlocked = moving || actor.rollTimer > 0 || (actor.attacking && actor.attackKind !== "arrow");
    actor.drawTime = Math.max(actor.drawBlocked ? STEADY_TIME : 0, (actor.drawTime || 0) - dt);
  }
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
  if (ranger) {
    const ready = !actor.drawTime;
    actor.drawTime = DRAW_TIME;
    if (ready) return "draw";
  } else if (actor.character !== "wizard") return "";
  const cost = ranger ? tuning.arrowFocusCost : tuning.lightningManaCost;
  if (actor.mana < cost) return "spent";
  actor.mana -= cost;
  return "";
}

export function techniqueFor(action, value) {
  if (action === "slash" && value === "riposte") return value;
  if (action === "arrow" && value === "draw") return value;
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
    case "bash": return { reach: 2.35, dot: .26, stun: t.bashKnockback, push: t.bashVelocity + 3 };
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
  if (enemy.openTime > 0) enemy.openTime = Math.max(0, enemy.openTime - dt);
  if (enemy.sparkTime > 0) enemy.sparkTime = Math.max(0, enemy.sparkTime - dt);
  if (enemy.hitGrace > 0) enemy.hitGrace = Math.max(0, enemy.hitGrace - dt);
  if (enemy.followUp && (enemy.followUp.time -= dt) <= 0) enemy.followUp = null;
}

// A single direct hit takes the opening. A skill can create the next
// opening by interrupting a real windup. Damage over time bypasses this.
export function resolveStrike(enemy, attack, distance, damage, covered = false) {
  const { action, technique } = attack;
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
    damage *= 2.2;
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
    damage *= 1 - Math.min(.5, (distance - QUICK_RANGE) / 16);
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

// Crest guards protect the approach. Starting a swing drops the crest
// for the full attack, so patient hits also work at level one.
export function crestRaised(enemy) {
  return !!enemy.vanguard && !(enemy.stunned > 0 || enemy.openTime > 0)
    && (enemy.state === "entering" || enemy.state === "chase" || enemy.state === "patrol");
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
