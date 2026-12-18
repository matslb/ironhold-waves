import { openEnemy } from "./combat.js";

// A run-up is measured in valley metres, not time holding a movement key.
// The host measures the same displacement from a rider's position samples.
// Braking, landing, vaulting and swapping mounts all start a fresh run.
export const runDistance = 18;
export const charges = {
  horse: { name:"Break ranks", color:0xffce79, detail:"Stagger, push back and break guard." },
  courser: { name:"Sand lance", color:0xffab57, detail:"Deal 15% extra damage." },
  stag: { name:"Silver spring", color:0x96ffcd, detail:"Restore 8 of your class resource." },
  drake: { name:"Cinder strike", color:0xff8150, detail:"Burn for 9 damage over 1.8 s." },
  starwhale: { name:"Star song", color:0x99caff, detail:"Open a foe to a follow-up hit (+50%)." }
};

export function trackRun(mount, position, velocity, riding, sampled = false) {
  if (!riding || Math.hypot(velocity.x, velocity.z) < 5.5) {
    mount.run = null;
    return;
  }
  const run = mount.run ??= { x:position.x, z:position.z, fill:0 };
  // Once primed, keep the charge through a turn, until the rider slows.
  if (run.fill === 1) return;
  // The host can miss the first fraction of a gallop between position
  // samples. Allow at most one 120 ms update, bounded to two metres.
  const slack = sampled ? Math.min(2, Math.hypot(velocity.x,velocity.z) * .12) : 0;
  run.fill = Math.min(1, Math.hypot(position.x-run.x,position.z-run.z) / (runDistance - slack));
}

// Commit once at windup, including a miss. A projectile carries this same
// record across a later dismount. Never read a damage or charge flag off the wire.
export function saddleAttack(mount, id, position, action, technique, visualOnly = false) {
  if (!["slash","thrust","arrow","lightning"].includes(action)) return null;
  // A witness renders a shot already accepted by the host. Weak shots
  // spend the pass too, but cannot trigger the mount's gift.
  if (!visualOnly && mount.run?.fill !== 1) return null;
  mount.run = null;
  return { id, height:mount.seatHeight + (mount.hoverLift || 0), charged:technique !== "spent",
    x:position.x, z:position.z };
}

export function mountedSweep(profile, action) {
  if (!profile || (action !== "slash" && action !== "thrust")) return profile;
  // Keep enough clearance to strike beside the saddle. Dismount to cleave.
  return { ...profile, nearest:true, reach:profile.reach + .25,
    dot:action === "slash" ? 0 : profile.dot - .08 };
}

// Sample the short stretch that passed under the weapon before its contact
// beat. Never reach across a warp or award two hits on the same pass.
export function passContact(ride, origin, target, forward, profile, radius) {
  const dx = ride.x - origin.x, dz = ride.z - origin.z;
  const length = Math.hypot(dx,dz);
  if (length < .1 || length > 4.5) return null;
  for (let i = 1; i <= 3; i++) {
    const x = origin.x + dx * i/3, z = origin.z + dz * i/3;
    const ax = target.x-x, az = target.z-z, distance = Math.hypot(ax,az);
    if (distance <= profile.reach + (profile.centre ? 0 : radius)
        && ax*forward.x + az*forward.z >= profile.dot*distance) return { x, z, distance };
  }
  return null;
}

const embers = { pierceBurnTicks:3, pierceBurnTickDamage:3, pierceBurnTickInterval:.6 };

// A charge adds the steed's gift to a normal hit. Only the Courser
// increases direct damage. Class skills and weapon effects stay on foot.
export function resolveCharge(enemy, attack, reward, covered, ignite) {
  const ride = attack.ride;
  if (!ride?.charged || ride.spent || !reward.damage || (covered && ride.id !== "horse")) return;
  ride.spent = true;
  reward.charge = ride.id;
  reward.label = charges[ride.id].name;
  switch (ride.id) {
    case "courser":
      reward.damage = Math.round(reward.damage * 1.15);
      break;
    case "horse":
      reward.stun = Math.max(.44, reward.stun);
      break;
    case "stag":
      reward[attack.action === "slash" ? "guard" : "mana"] += 8;
      break;
    case "drake":
      if (!enemy.burnTicksLeft || enemy.burnTicksLeft * enemy.burnTickDamage < 9) {
        ignite(enemy, embers, attack.sourceId);
      }
      break;
    case "starwhale":
      openEnemy(enemy);
      break;
  }
}
