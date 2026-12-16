// Short, seekable scenes for both hero rigs. All times are simulation seconds.
// The caller owns the ground position, yaw and character state, and runs the
// usual grip solver after this pose. Only the normal pose channels are used.
import { Euler, Quaternion, Vector3 } from "../vendor/three-0.160.0.module.min.js";
import { poseRiderLegs } from "./suncrestHeroes.js";
import { rangerShot } from "./heroMotion.js";

export const passageDuration = Object.freeze({ death: 1.32, rise: 1.48, arrival: 1.62 });
const { abs, acos, asin, atan2, cos, sin, max, min, PI } = Math;
const smooth = (a, b, time) => {
  const u = min(1, max(0, (time - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

// Hip, knee and ankle lengths match sculptHero. The trailing foot is the
// anchor. The lead foot takes one short step, with a little toe clearance.
function plant(leg, drop, stride, lift, spread) {
  const { knee, side } = leg.userData.rideRig;
  const a = .367, b = .243;
  // Roll onto the trailing toe as the shin approaches horizontal.
  // The offset and depth are the lower boot band in sculptHero.
  const rock = side < 0 ? 0 : .14 * smooth(.05, .215, drop);
  const heelLift = .09 * (cos(rock) - 1) + (.06 + .155 * 1.425) * sin(rock);
  const height = a + b - drop - lift - heelLift;
  const bend = acos(max(-1, min(1, (height * height + stride * stride - a * a - b * b) / (2 * a * b))));
  const hip = atan2(stride, height) + atan2(b * sin(bend), a + b * cos(bend));
  leg.rotation.set(hip, -side * spread, 0, "YXZ");
  knee.rotation.set(-bend, 0, 0, "ZYX");
  leg.userData.ankle.rotation.set(bend - hip - rock, 0, 0);
}

// Counter-rotate the wrist in the shoulder frame. A low bow of the torso
// should set a blade on the ground, never drive it through the floor.
const angles = new Euler(), upright = new Quaternion(), temp = new Vector3();
function orient(node, waist, pitch, yaw, roll) {
  upright.setFromEuler(angles.set(pitch, yaw + waist.rotation.y, roll, "YXZ"));
  node.quaternion.copy(waist.quaternion).invert().multiply(upright);
}

function armPose(actor, kneel, fold, shock, salute, air, reach) {
  const m = actor.motion, waist = m.waist;
  const pivot = actor.weaponPivot || actor.staffPivot || actor.bowPivot || actor.swordPivot;
  actor.leftArm.rotation.set(0, 0, 0);
  actor.rightArm.rotation.set(0, 0, 0);
  if (actor.character === "ranger") {
    // Release any nocked arrow. Balance with the bow, then shade the eyes
    // with the free arm for a quick look along the road.
    rangerShot(actor, 0, "arrow");
    pivot.position.set(-.7 - .24 * air - .13 * salute, 1.043 + .43 * air + .25 * salute + .17 * fold,
      -.08 - .17 * kneel + .08 * fold - .24 * salute);
    orient(pivot, waist, -.32 * fold, -.3 - .32 * air + .4 * salute,
      -.06 - .94 * kneel - .26 * fold - 1.03 * air + .58 * salute);
    actor.rightArm.rotation.set(.08 + .88 * kneel + .84 * fold + 2.08 * salute - .49 * air,
      .21 * salute, .18 + 1.07 * air + .28 * shock - .5 * salute);
    return;
  }
  if (actor.character === "knight") {
    // Catch the landing behind the shield, then present the sword upright.
    pivot.position.set(.72 + .14 * shock - .16 * salute, 1.31 + .24 * salute + .09 * kneel,
      -.17 - .21 * kneel + .045 * fold - .26 * salute);
    const height = temp.copy(pivot.position).setY(pivot.position.y - .96).applyQuaternion(waist.quaternion).y
      + waist.position.y + m.turn.position.y - 1.26;
    const length = abs(pivot.children[0]?.userData.tipZ || 2);
    const rest = -asin(min(.88, max(0, (height - .295) / length)));
    orient(pivot, waist, -.18 + (rest + .18) * kneel + .48 * shock + 1.52 * salute + .37 * air,
      -.28 - .49 * kneel - .71 * air + .41 * salute, -.42 - .65 * kneel + .4 * salute);
    const shield = actor.shieldPivot;
    shield.position.set(-.73 + .28 * air - .14 * kneel, 1.32 + .43 * air + .21 * fold + .13 * salute,
      -.27 - .3 * air + .14 * fold - .13 * salute);
    orient(shield, waist, .07 - .48 * fold, .38 + .34 * kneel - .4 * air, -.16 * air + .34 * fold);
    return;
  }
  const left = m.offHand ||= { point: new Vector3(), side: -1 };
  if (actor.character === "wizard") {
    // The staff tilts away as the hand goes slack, and rises before the
    // shoulders. The open palm leads the spell without firing a projectile.
    pivot.position.set(.7 + .16 * air + .14 * salute, 1.07 + .28 * kneel + .75 * salute + .4 * air,
      -.13 - .12 * kneel + .12 * fold - .21 * salute);
    orient(pivot, waist, .08 - .43 * kneel - 1.18 * fold + .21 * air, -.19 * fold, -.16 - .56 * air - .22 * salute);
    left.point.set(-.66 - .48 * air - .36 * salute, 1.07 + .4 * kneel + .58 * air + .88 * salute,
      -.11 - .46 * kneel - .13 * fold - .29 * salute);
    return;
  }
  // Brace the horizontal haft with two hands, then swing it up like a
  // standard. Blend onto an actual point on the shaft, not a fixed glove.
  pivot.position.set(.69 - .2 * reach + .06 * salute, 1.15 + .27 * kneel + .39 * reach + .46 * salute,
    -.12 - .16 * kneel - .16 * fold - .23 * reach);
  orient(pivot, waist, 1.08 - .43 * kneel - .71 * fold - .92 * reach + .32 * salute,
    -.46 * fold + 1.55 * reach, -.08 - .7 * fold - .25 * salute);
  left.point.set(-.66 - .16 * shock, 1.04 + .35 * kneel + .15 * salute, -.12 - .31 * kneel - .24 * fold);
  if (reach > 0) {
    temp.set(0, 0, -1.06).applyQuaternion(pivot.quaternion).add(pivot.position);
    left.point.lerp(temp, reach);
  }
}

export function posePassage(actor, kind, elapsedSeconds, reducedMotion = false) {
  const m = actor.motion;
  if (!m || !Object.hasOwn(passageDuration, kind)) return;
  const t = min(passageDuration[kind], max(0, elapsedSeconds || 0));
  const death = kind === "death", arrival = kind === "arrival";
  const wizard = actor.character === "wizard", ranger = actor.character === "ranger";
  const knight = actor.character === "knight";
  const ease = (a, b) => smooth(a, b, t);
  const pulse = (a, b, c) => ease(a, b) * (1 - ease(b, c));
  let kneel, stride, fold, shock = 0, rebound = 0, nod = 0, air = 0, height = 0, salute = 0, reach = 0;
  if (reducedMotion) {
    kneel = death ? ease(.08, .86) : arrival ? 0 : 1 - ease(.14, 1.06);
    fold = kneel * .38;
    stride = kneel;
  } else if (death) {
    shock = pulse(0, .14, .38);
    stride = ease(.12, .43);
    kneel = ease(.21, .54) - .13 * pulse(.54, .65, .87);
    fold = ease(.49, 1.04) - .055 * pulse(1.04, 1.14, 1.32);
    rebound = pulse(.4, .56, .77);
    nod = pulse(.16, .58, .8) + .64 * pulse(.91, 1.08, 1.29);
  } else if (arrival) {
    // Gravity drives the last part of the drop. Contact precedes maximum
    // compression. The mage floats down and the ranger lands much lower.
    const fall = min(1, t / .34);
    air = 1 - ease(.26, .54);
    height = (wizard ? .72 : ranger ? .98 : .59) * (wizard ? 1 - ease(0, .34) : 1 - fall * fall);
    stride = 1 - ease(.74, 1.21);
    kneel = (wizard ? .36 : ranger ? .95 : .78) * (.35 * air + .78 * pulse(.3, .48, .85));
    fold = (ranger ? .41 : wizard ? .06 : .21) * pulse(.33, .49, .8);
    rebound = pulse(.32, .46, .74);
    nod = pulse(.34, .51, .75);
    salute = pulse(.58, .95, 1.62);
    if (actor.character === "sentinel") reach = 1 - ease(.44, .81);
  } else {
    // Head first, then trunk, then legs. The planted foot recovers last.
    kneel = 1 - ease(.51, 1.16);
    fold = 1 - ease(.16, .81);
    stride = 1 - ease(.78, 1.2);
    salute = .34 * pulse(.72, 1.12, 1.48);
    nod = -pulse(.02, .36, .81);
  }

  poseRiderLegs(actor, false, 0, 1);
  m.gait = m.lean = m.guard = m.turnLead = 0;
  m.previousYaw = actor.group.rotation.y;
  const drop = .253 * kneel;
  m.turn.position.y = 1.26 - drop + height;
  m.turn.rotation.set(0, 0, 0);
  const footLift = reducedMotion ? 0 : .075 * sin(PI * stride);
  plant(actor.rightLeg, drop, 0, 0, .09 * kneel);
  plant(actor.leftLeg, drop, .27 * stride, footLift, .33 * stride);
  m.belt.position.y = 1.01 + .034 * kneel;
  m.belt.rotation.set(.055 * stride, -.07 * stride, .02 * kneel);
  m.waist.position.set(.065 * kneel + .057 * fold, .96 - .05 * kneel - .056 * rebound + .047 * salute,
    .1 * shock - .09 * kneel - .1 * fold);
  const twist = knight ? -.22 : wizard ? .18 : ranger ? -.47 : .29;
  m.waist.rotation.set(.23 * shock - .31 * kneel - .91 * fold - .1 * rebound + .08 * salute,
    -.1 * shock + .17 * kneel + .29 * twist * fold + twist * salute + .31 * air, .12 * shock - .14 * kneel - .11 * fold, "YXZ");
  m.neck.rotation.set(-.22 * shock - .16 * kneel - .18 * fold - .33 * nod + .12 * salute,
    -.35 * m.waist.rotation.y + (ranger ? .37 : -.11) * salute, .09 * fold + .1 * shock);
  armPose(actor, kneel, fold, shock, salute, air, reach);
  const flutter = min(1, air + shock + .63 * rebound + .4 * salute);
  m.mantle.rotation.set(-.04 - .49 * flutter + .19 * fold, 0, .13 * kneel - .21 * air + .12 * salute);
  m.drape.morphTargetInfluences[0] = .08 + .8 * flutter;
  if (m.plume) m.plume.rotation.x = .31 * nod - .16 * salute;
  if (m.feather) m.feather.rotation.z = -.32 * air + .35 * nod;
  if (m.hat) m.hat.rotation.z = .055 + .14 * nod - .09 * salute;
}
