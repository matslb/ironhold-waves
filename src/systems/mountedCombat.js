import { openEnemy } from "./combat.js";

// A run-up is measured in valley metres, not time holding a movement key.
// The host measures the same displacement from a rider's position samples.
// Braking, landing, vaulting and swapping mounts all start a fresh run.
export const runDistance = 18;
export const ram = { duration:.55, contact:.36, reach:2, width:.82, push:9, nearest:true };
const sandLanceBonus = 15;
export const charges = {
  horse: { damage:30, name:"Break ranks", color:0xffce79, detail:"Stagger, push back and break guard." },
  courser: { damage:35, name:"Sand lance", color:0xffab57, detail:"Includes +" + sandLanceBonus + "% against unguarded foes." },
  stag: { damage:45, name:"Silver spring", color:0x96ffcd, detail:"Restore 8 of your class resource." },
  drake: { damage:50, name:"Cinder strike", color:0xff8150, detail:"Burn for 9 damage over 1.8 s." },
  starwhale: { damage:60, name:"Star song", color:0x99caff, detail:"Open a foe to a follow-up hit (+50%)." }
};

// Show the same rounded impact as combat, before burn or follow-up hits.
export function unguardedRamDamage(id, damage = charges[id].damage) {
  return id === "courser" ? Math.round(damage * (1 + sandLanceBonus / 100)) : damage;
}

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

// The rider commits the direction of travel, independent of camera and kit.
// Only witnesses may replay a ram without measuring the run-up themselves.
export function saddleAttack(mount, id, position, action, velocity, visualOnly = false) {
  if (action !== "ram" || !Object.hasOwn(charges,id) || (!visualOnly && mount.run?.fill !== 1)) return null;
  mount.run = null;
  return { id, x:position.x, z:position.z, yaw:Math.atan2(-velocity.x,-velocity.z) };
}

export function ramAttack(ride, character, sourceId, combatKey) {
  return { action:"ram", ride, character, sourceId, combatKey, yaw:ride.yaw };
}

// Sweep the mount's shoulders along the short stretch covered before contact.
// A close pass can hit even if the nose has already gone past the target.
export function passContact(ride, origin, target, forward, radius) {
  const dx = origin.x - ride.x, dz = origin.z - ride.z;
  const lengthSq = dx*dx + dz*dz;
  if (lengthSq > 4.5**2) return null;
  const tx = target.x - ride.x, tz = target.z - ride.z;
  const along = tx*forward.x + tz*forward.z;
  if (along < 0) return null;
  const u = lengthSq ? Math.min(1, Math.max(0, (tx*dx + tz*dz) / lengthSq)) : 0;
  const x = ride.x + u*dx, z = ride.z + u*dz;
  const ax = target.x - x, az = target.z - z;
  if (Math.abs(ax*forward.z - az*forward.x) > ram.width + radius
      || Math.hypot(ax,az) > ram.reach + radius) return null;
  return { x, z, distance:Math.hypot(tx,tz) };
}

const embers = { pierceBurnTicks:3, pierceBurnTickDamage:3, pierceBurnTickInterval:.6 };

// Apply the mount effect once, before resolving guard and knockback.
export function resolveCharge(enemy, attack, reward, covered, ignite) {
  const ride = attack.ride;
  if (!ride || ride.spent || !reward.damage || (covered && ride.id !== "horse")) return;
  ride.spent = true;
  reward.charge = ride.id;
  reward.label = charges[ride.id].name;
  switch (ride.id) {
    case "courser":
      reward.damage = unguardedRamDamage(ride.id, reward.damage);
      break;
    case "horse":
      reward.stun = Math.max(.44, reward.stun);
      break;
    case "stag":
      reward[attack.character === "knight" ? "guard" : "mana"] += 8;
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
