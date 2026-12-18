// Cosmetic motion shared by the controlled hero and co-op players. Pose
// clocks come from the combat simulation. No time scaling or simulation writes.
import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { createRangerBowPoseSystem } from "./rangerBowPose.js";

const bow = createRangerBowPoseSystem({ THREE });
const { sin, cos, PI, min, max } = Math;
const sat = v => min(1, max(0, v));
const ease = (a, b, t) => {
  const u = sat((t - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));

// Local and remote casts share the same contact beats. A held preparation,
// short cutting stroke and longer recovery keep each silhouette distinct.
export const contactBeat = Object.freeze({
  slash: .34, sweep: .4, bash: .26,
  lightning: .28, burst: .36, frostbind: .32, stormcrown: .45,
  arrow: .3, pierce: .42, heartseeker: .6,
  thrust: .3, shove: .24, moulinet: .42, hook: .36, skewer: .34
});

const stride = {
  knight:   { rate: 2.22, lift: .145, drive: .47, breath: 2.4 },
  wizard:   { rate: 2.05, lift: .115, drive: .36, breath: 1.85 },
  ranger:   { rate: 2.3, lift: .172, drive: .52, breath: 2.74 },
  sentinel: { rate: 2.14, lift: .148, drive: .48, breath: 2.1 }
};

function stepLeg(leg, m, style, brace, tuck) {
  const { side, knee } = leg.userData.rideRig;
  const ankle = leg.userData.ankle;
  // The mounted driver owns the entire leg until the stirrup is clear.
  if ((leg.userData.seat || 0) > .018) {
    ankle.rotation.set(0, 0, 0);
    return;
  }
  const swing = -side * sin(m.phase) * m.gait;
  const lift = max(0, -side * cos(m.phase)) ** 2 * m.gait;
  const bend = .73 * lift + .21 * brace;
  const hip = swing * style.drive * m.forward + bend + .13 * brace * side;
  const shin = hip - 1.61 * bend;
  const sideStep = m.strafe * swing * .28;
  const roll = sideStep + side * (.125 * brace + .08 * m.gait);
  // A planted foot must stay on the floor even during a low guard or
  // side step. Rotate the ankle back to level, then solve the hip height.
  leg.rotation.set(hip + tuck * 1.1, 0, roll, "ZXY");
  knee.rotation.set(shin - hip - tuck * 1.45, 0, 0, "ZYX");
  ankle.rotation.set(-shin, 0, -roll, "XYZ");
  leg.position.y = .09 + (.367 * cos(hip) + .243 * cos(shin)) * cos(roll) + style.lift * lift;
}

function knightPose(a, pivot, m, kind, t, wind, drive, swing, breath) {
  const bash = kind === "bash", wide = kind === "sweep";
  const cut = !bash && kind ? drive : 0;
  const raise = !bash && kind ? wind : 0;
  const push = bash ? drive : 0;
  const guard = m.guard * (1 - sat(drive));
  const salute = (a.resolveFlourishTimer || 0) / .45;
  const oath = sin(PI * sat(salute)) ** 2 * (1 - sat(push));
  const deflect = sin(PI * sat(m.parry / .28));
  const follow = cut * ease(wide ? .39 : .33, wide ? .62 : .52, t);
  // Pitch before yaw keeps the edge above the ground throughout a wide cut.
  const pitch = -.18 + .12 * swing + raise * (wide ? .59 : 1.22) +
    cut * (wide ? .24 : .44) - follow * (wide ? .14 : .45) + .43 * guard + .17 * push;
  const yaw = -.28 - raise * (wide ? 1.08 : .49) + cut * .42 + follow * (wide ? .91 : .57);
  pivot.position.set(.72 + .15 * raise - .21 * follow, 1.31 + .035 * breath + .25 * raise +
    .23 * cut + .08 * guard, -.17 + .07 * swing + .19 * raise - .46 * cut - .05 * follow);
  pivot.rotation.set(pitch, yaw, -.42 - .55 * raise - cut * (wide ? 1.1 : .44), "YXZ");
  const shield = a.shieldPivot;
  shield.rotation.set(.07 - guard * .15, .38 - .38 * guard - .3 * push + .38 * cut - .19 * oath,
    -.2 * guard + .13 * deflect - .18 * push - .55 * oath);
  shield.position.set(-.73 + .38 * guard + .22 * push - .08 * oath - .08 * cut,
    1.32 + .03 * breath + .22 * guard + .18 * push + .67 * oath + .08 * deflect,
    -.27 - .035 * swing - .35 * guard - .42 * push + .11 * cut - .085 * deflect + .08 * m.hurt);
  m.waist.rotation.y += -.27 * raise + (wide ? .57 : .4) * cut - .21 * guard - .18 * push;
  m.waist.rotation.x += .05 * wind - .14 * drive - .1 * guard + .1 * oath;
  m.waist.rotation.z += .1 * raise - .1 * follow + .07 * push;
  m.waist.position.z -= .09 * drive + .06 * guard;
}

// Give the open hand a bent elbow instead of swinging a rigid rod. During
// Shove its target converges onto a second point on the actual polearm.
function offHand(a, m, reach, shaft = 0) {
  const grip = m.offHand ||= { point: new THREE.Vector3(), side: -1 };
  grip.point.set(0, -reach, 0).applyQuaternion(a.leftArm.quaternion).add(a.leftArm.position);
  if (shaft > 0) {
    const point = m.shaft ||= new THREE.Vector3();
    const pivot = a.weaponPivot || a.swordPivot;
    point.set(0, 0, -1.16).applyQuaternion(pivot.quaternion).add(pivot.position);
    grip.point.lerp(point, shaft);
  }
}

function wizardPose(a, pivot, m, kind, wind, drive, swing, breath, aim) {
  const crown = kind === "stormcrown", burst = kind === "burst";
  const charge = crown ? drive + .58 * wind : 0;
  const thrust = crown || burst ? 0 : drive;
  const pulse = burst ? drive : 0;
  const lift = crown ? 0 : wind;
  pivot.position.set(.7 + .18 * charge + .14 * pulse, 1.07 + .03 * breath + .29 * lift +
    .5 * thrust + .9 * charge + .49 * pulse + .045 * swing, -.13 - .37 * thrust - .22 * charge - .18 * pulse);
  pivot.rotation.set(.08 + .47 * lift + .12 * swing - (.92 + (kind === "frostbind" ? .41 : 0) - aim) * thrust -
    .37 * pulse - .25 * charge, -.11 * thrust, -.16 - .16 * lift - .43 * pulse + .09 * charge);
  a.leftArm.rotation.set(.15 + .31 * swing + 1.37 * thrust + 2.31 * charge + .84 * pulse,
    0, -.12 - .3 * lift - .23 * thrust - .55 * charge - 1.01 * pulse);
  offHand(a, m, .66 + .11 * (thrust + pulse + charge) - .048 * m.gait);
  m.waist.rotation.y += .17 * thrust - .24 * lift;
  m.waist.rotation.x += .12 * lift - .15 * thrust + .115 * charge - .13 * pulse;
  m.waist.position.y += .065 * charge - .065 * lift;
  m.neck.rotation.x += .21 * charge;
}

function sentinelPose(a, pivot, m, kind, t, wind, drive, swing, breath) {
  const shove = kind === "shove", hook = kind === "hook", skewer = kind === "skewer";
  const spin = kind === "moulinet";
  const sweep = spin ? ease(.08, .29, t) * (1 - ease(.74, 1, t)) : 0;
  const pull = hook ? ease(.43, .64, t) * (1 - ease(.68, 1, t)) : 0;
  // Carry the whole body through the moulinet so the shaft travels around
  // the guard and never sweeps through the chest or the back of the helm.
  m.turn.rotation.y = spin ? PI * 2 * ease(.09, .84, t) : 0;
  const level = spin ? sweep : drive;
  const extend = spin ? 0 : drive;
  pivot.position.set(.69 + .09 * wind + .12 * sweep + .05 * pull,
    1.15 + .03 * breath + .1 * swing + .12 * wind + .325 * level,
    -.12 + .18 * wind - (skewer ? .59 : .51) * extend - .22 * sweep + .39 * pull);
  pivot.rotation.set(1.08 + .09 * swing - .39 * wind - (shove ? .94 : .88) * level + .11 * pull,
    .08 * wind + (shove ? 1.45 : spin ? -.52 : hook ? .27 : .045) * level + .47 * pull,
    -.08 - .36 * wind + (hook ? 1.46 : -.13) * level, "YXZ");
  a.leftArm.rotation.set(.18 + swing * .32 + .71 * wind + (shove ? 1.22 : -.55) * extend -
    .43 * sweep + .68 * pull, 0, -.12 - .46 * extend - .8 * sweep);
  offHand(a, m, .69 + .08 * level - .052 * m.gait, shove ? ease(.86, 1, drive) : 0);
  m.waist.rotation.y += -.22 * wind + (shove ? -.05 : .205) * extend - .27 * pull;
  m.waist.rotation.x += .095 * wind - (skewer ? .21 : .135) * extend + .17 * pull;
  m.waist.position.z -= (skewer ? .2 : .085) * extend - .1 * pull;
  m.waist.position.y -= .08 * sweep;
}

// Both camera rigs follow one pull. Older room clients only send the
// release action, so reconstruct their short windup from its contact beat.
export function bowFrame(actor, t, kind) {
  if (actor.draw) {
    const draw = actor.draw.power;
    return { lift: ease(0, .26, draw), draw, kick: 0 };
  }
  const beat = contactBeat[kind];
  const lift = ease(0, beat * .8, t) * (1 - ease(max(.54, beat + .1), 1, t));
  const draw = Math.min(actor.shotPower ?? 1, ease(beat * .46, beat * .95, t)) * (1 - ease(beat, beat + .08, t));
  const kick = ease(beat, beat + .08, t) * (1 - ease(beat + .09, beat + .26, t));
  return { lift, draw, kick };
}

export function rangerShot(actor, t, kind) {
  const pivot = actor.bowPivot || actor.weaponPivot;
  const deliberate = kind === "heartseeker";
  const { lift, draw, kick } = bowFrame(actor, t, kind);
  pivot.rotation.set(.135 * kick, -.3 + 1.63 * lift,
    -.06 - (deliberate ? .19 : kind === "pierce" ? .53 : .35) * lift - .15 * kick);
  actor.rightArm.rotation.set(.08 + 1.4 * lift - .14 * kick, 0, .18 - .81 * lift + .53 * kick);
  bow(actor, draw, 1, lift, kick);
}

export function rangerParting(actor, snap) {
  const pivot = actor.bowPivot || actor.weaponPivot;
  pivot.rotation.set(.11 * snap, -.3 + 1.08 * snap, -.06 + snap * .78);
  actor.rightArm.rotation.set(.08 + .79 * snap, 0, .18 + .23 * snap);
  bow(actor, snap ** 6, 1, snap, .19 * snap);
}

function rangerPose(a, pivot, m, kind, t, swing, breath, tuck, aim) {
  if (kind || a.draw) {
    kind = a.draw?.kind || kind;
    rangerShot(a, t, kind);
    const beat = contactBeat[kind];
    const aimWeight = a.draw ? ease(0, .26, a.draw.power) : ease(0, beat * .76, t) * (1 - ease(beat + .15, 1, t));
    m.waist.rotation.y -= 1.30 * aimWeight;
    m.waist.rotation.x += (aim * .72 + (a.draw ? .008 * breath : .085 * sin((t - beat) * 15))) * aimWeight;
    m.neck.rotation.y += .31 * aimWeight;
  } else if (a.partingPoseTimer > 0) {
    const snap = ease(0, .27, a.partingPoseTimer);
    rangerParting(a, snap);
    m.waist.rotation.x += .31 * snap;
    m.waist.rotation.y -= .76 * snap;
    m.waist.position.y += .08 * snap;
  } else {
    bow(a, 0);
    pivot.position.y += .043 + .022 * breath + .087 * m.gait + .077 * swing + .38 * tuck;
    pivot.rotation.set(.28 * swing, -.3 + .14 * swing, -.06 - .13 * m.gait - 1.29 * tuck);
    a.rightArm.rotation.set(.08 + .48 * swing + 1.26 * tuck, 0, .18 + .04 * breath);
  }
  if (tuck > 0) {
    const roll = 1 - a.rollTimer / .38;
    m.turn.rotation.x = -PI * 2 * ease(.015, .985, roll);
    m.waist.rotation.x -= .54 * tuck;
    m.neck.rotation.x -= .21 * tuck;
    m.waist.position.y -= .26 * tuck;
    m.belt.rotation.x += .38 * tuck;
  }
}

// Only the Ranger's tumble inverts the rig. Use the current bounds after
// solving both hands, including whichever bow and quiver are equipped.
const bounds = new THREE.Box3();
export function settleRoll(actor) {
  const turn = actor.motion?.turn;
  if (!turn || !turn.rotation.x) return;
  turn.updateWorldMatrix(true, true);
  const floor = turn.parent.matrixWorld.elements[13];
  const bottom = bounds.setFromObject(turn, true).min.y;
  turn.position.y += floor - bottom + .035 * Math.abs(sin(turn.rotation.x));
}

export function poseHero(actor, dt, time, dx, dz, mounted = false) {
  const m = actor.motion;
  const root = actor.rider || actor.group;
  if (!mounted) root.rotation.x = root.rotation.z = 0;
  else actor.leftLeg.rotation.order = actor.rightLeg.rotation.order = "XYZ";
  const seal = actor.burstRing || actor.resolveAura;
  if (seal?.visible) seal.position.y = .08 - (actor.jump?.rise || 0);
  const style = stride[actor.character] || stride.knight;
  const pivot = actor.weaponPivot || actor.staffPivot || actor.bowPivot || actor.swordPivot;
  const yaw = actor.group.rotation.y;
  const distance = Math.hypot(dx, dz);
  const speed = min(8, distance / max(.001, dt));
  const amount = mounted ? 0 : ease(.04, 5.8, speed) ** .56;
  m.gait = damp(m.gait, amount, amount > m.gait ? 23 : 16, dt);
  if (distance > .0001) {
    m.strafe = (dx * cos(yaw) - dz * sin(yaw)) / distance;
    m.forward = -(dx * sin(yaw) + dz * cos(yaw)) / distance;
  } else {
    m.strafe = m.strafe || 0;
    m.forward = m.forward ?? 1;
  }
  m.phase += mounted ? 0 : min(dt * 15.5, distance * style.rate * 1.06 + dt * 1.4 * m.gait);
  m.contactIndex = Math.floor(m.phase / PI + .5);
  m.planted = (m.contactIndex % 2 ? actor.leftLeg : actor.rightLeg).userData.ankle;
  const action = actor.attacking ? actor.attackKind : actor.actionAnim;
  const kind = Object.hasOwn(contactBeat, action) ? action : "";
  const t = !kind ? 0 : actor.attacking ? sat(actor.attackTimer / actor.attackDuration)
    : sat(actor.actionAnimTimer / actor.actionAnimDuration);
  const beat = contactBeat[kind] || .5;
  const strike = kind ? ease(beat * .51, beat, t) : 0;
  const release = kind === "skewer" ? .76 : kind === "hook" ? .65 : .52;
  const recoilBeat = ease(beat, beat + .055, t) * (1 - ease(beat + .055, beat + .19, t));
  const drive = strike * (1 - ease(release, .992, t)) * (1 + .042 * recoilBeat);
  const wind = kind ? ease(0, beat * .47, t) * (1 - strike) : 0;
  const weight = sat(drive + wind);
  const tuck = actor.character === "ranger" && !mounted && actor.rollTimer > 0 && !(actor.partingPoseTimer > 0)
    ? ease(.0, .24, 1 - actor.rollTimer / .38) * ease(.0, .23, actor.rollTimer / .38) : 0;
  m.guard = damp(m.guard, actor.blocking ? 1 : 0, actor.blocking ? 28 : 15, dt);
  m.parry = max(0, (m.parry || 0) - dt);
  const hurt = sat((actor.hurtTimer || 0) / .42);
  m.hurt = sin(PI * hurt ** 2) * hurt;
  const recoil = (m.recoil || 0) * m.hurt;
  const breath = sin(time * style.breath + style.drive * 9);
  // Let weight overtake the feet on braking. A brief, bounded turn lead
  // cushions changes of direction without lagging the actual aim or controls.
  const turnDelta = yaw - (m.previousYaw ?? yaw);
  m.previousYaw = yaw;
  const turn = Math.atan2(sin(turnDelta), cos(turnDelta));
  m.turnLead = damp((m.turnLead || 0) + turn * .21, 0, 9, dt);
  m.lean = damp(m.lean, amount, 6.5, dt);
  const inertia = (amount - m.lean) * (1 - weight);
  const turnLead = .28 * Math.tanh(m.turnLead * 4) * (1 - weight);
  const swing = sin(m.phase) * m.gait * (1 - weight);
  const bob = (.014 - .052 * cos(2 * m.phase)) * m.gait;
  const brace = max(m.guard, .86 * weight);
  const aim = Math.min(.6, Math.max(-.49, actor.attackAimPitch || 0));
  m.turn.rotation.set(0, 0, 0);
  m.turn.position.y = 1.26;
  m.waist.position.set(.046 * swing - .03 * recoil, .96 + .023 * breath + bob - .045 * brace - .073 * m.hurt,
    .06 * m.hurt - .056 * inertia);
  m.waist.rotation.set(-.14 * inertia - .114 * m.forward * m.gait - .022 * breath + .23 * m.hurt,
    .095 * swing - turnLead + .024 * sin(time * 1.38) + .12 * recoil,
    -.062 * swing + .31 * turnLead - .11 * m.strafe * m.gait - .19 * recoil, "YXZ");
  m.belt.rotation.set(.11 * m.gait, -.14 * swing - turnLead, -.063 * swing);
  m.belt.position.y = 1.01 + .74 * bob - .038 * brace - .031 * m.hurt;
  m.neck.rotation.set(.037 * breath - .135 * m.hurt, .072 * sin(time * .98) * (1 - weight), .018 * sin(time * 2.5));
  actor.leftArm.rotation.set(0, 0, 0);
  actor.rightArm.rotation.set(0, 0, 0);
  if (actor.character === "knight") knightPose(actor, pivot, m, kind, t, wind, drive, swing, breath);
  if (actor.character === "wizard") wizardPose(actor, pivot, m, kind, wind, drive, swing, breath, aim);
  if (actor.character === "sentinel") sentinelPose(actor, pivot, m, kind, t, wind, drive, swing, breath);
  if (actor.character === "ranger") rangerPose(actor, pivot, m, kind, t, swing, breath, tuck, aim);
  m.neck.rotation.y += .34 * turnLead - .66 * m.waist.rotation.y;
  m.neck.rotation.z -= .53 * m.waist.rotation.z;
  if (m.plume) m.plume.rotation.x = -.15 * swing + .14 * drive + .045 * sin(time * 4.1);
  if (m.feather) m.feather.rotation.z = .16 * swing + .07 * sin(time * 4.8);
  if (m.hat) m.hat.rotation.z = .055 + .041 * swing - .044 * drive + .027 * breath;

  if (!mounted) {
    stepLeg(actor.leftLeg, m, style, brace, tuck);
    stepLeg(actor.rightLeg, m, style, brace, tuck);
    if (actor.jump?.rise) {
      const fold = sin(PI * actor.jump.phase);
      for (const leg of [actor.leftLeg, actor.rightLeg]) {
        const lead = leg === actor.leftLeg;
        leg.rotation.x += (lead ? .84 : .38) * fold;
        leg.userData.rideRig.knee.rotation.x -= (lead ? 1.03 : .94) * fold;
        leg.userData.ankle.rotation.x -= .18 * fold;
      }
      m.waist.rotation.x -= .19 * fold;
      m.waist.position.y -= .08 * fold;
    }
    const cape = m.mantle;
    const lift = .04 + .03 * sin(time * 2.4) + .26 * m.gait + .19 * drive + .06 * tuck;
    cape.rotation.x = damp(cape.rotation.x, -lift, 12, dt);
    cape.rotation.z = damp(cape.rotation.z, .16 * swing + .53 * turnLead + .14 * m.strafe * m.gait - .24 * m.waist.rotation.y, 10, dt);
  } else {
    // Cut down beside the neck. A mounted moulinet turns the weapon
    // around the shoulders while both boots stay planted in the stirrups.
    if (kind === "moulinet") {
      pivot.rotation.y += m.turn.rotation.y;
      m.turn.rotation.y = 0;
      pivot.position.y += .38 * drive;
    } else if (actor.character === "knight" || actor.character === "sentinel") {
      pivot.rotation.x -= (kind === "slash" ? .64 : .45) * drive;
      pivot.position.x += .20 * drive;
      pivot.position.y -= .19 * drive;
      m.waist.rotation.z -= .15 * drive;
    }
    if (kind === "shove") offHand(actor, m, .69 + .08 * drive, ease(.86, 1, drive));
    else if (m.offHand && !kind) offHand(actor, m, .68);
    actor.leftLeg.userData.ankle.rotation.set(0, 0, 0);
    actor.rightLeg.userData.ankle.rotation.set(0, 0, 0);
  }
  m.drape.morphTargetInfluences[0] = (.48 + .47 * sin(time * 5 + m.phase * .51)) *
    (.18 + .6 * m.gait + .22 * drive);
}
