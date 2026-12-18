import { DRAGON_VOLLEY_TIMES, STRIKE_AT, pursuitSpeed } from "./enemyTactics.js";

const wrap = angle => Math.atan2(Math.sin(angle), Math.cos(angle));
const ranged = actor => actor.desiredRange || actor.type === "wisp";
const offsets = [0, 1.52, -1.52, 2.64, -2.64];

// Keep a direct pursuer between two wings. Take the nearer empty side on
// arrival, then keep it even when allies cross or the hero turns around.
function assign(group, member) {
  const lanes = group.lanes;
  if (lanes[0] && ranged(lanes[0].enemy) && !ranged(member.enemy)) {
    const archer = lanes[0];
    lanes[0] = member;
    member.lane = 0;
    assign(group, archer);
    return;
  }
  let lane = 0;
  if (lanes[0]) {
    const right = wrap(member.bearing - lanes[0].bearing) >= 0;
    lane = 1;
    while (lanes[lane] && lanes[lane+1]) lane += 2;
    if (lanes[lane] || (!right && !lanes[lane+1])) lane++;
  }
  lanes[lane] = member;
  member.lane = lane;
}

// Space likely contacts, not just windups. A swordsman can get a blow in
// ahead of a distant fireball. Keep the whole dragon volley together.
function commit(group, member, move, distance, now) {
  const flight = move.ranged ? Math.max(0, distance + move.muzzle[2] * (member.enemy.scale || 1)) / move.speed : 0;
  const start = now + move.duration * STRIKE_AT[move.kind] + flight;
  const end = move.kind === "fire" ? now + move.duration * DRAGON_VOLLEY_TIMES.at(-1) + flight : start;
  if (group.members.size > 1) {
    if (now < group.next || (group.turn && group.turn !== member)) return false;
    if (group.contacts.some(hit => start < hit.end + .44 && end > hit.start - .44)) return false;
  }
  group.contacts.push({ start, end });
  group.chain = now - group.last < 1.1 ? group.chain + 1 : 1;
  group.last = now;
  group.next = now + (group.chain % 3 ? .36 : .8);
  return true;
}

// Host-only, updated by the normal intent loop. Idle patrols never join.
// Only active participants are visited here, independent of valley size.
export class EnemyGroups {
  constructor(canStep = () => true) {
    this.canStep = canStep;
    this.groups = new Map();
    this.time = 0;
    this.frame = 0;
  }

  begin(dt) {
    this.time += dt;
    for (const [key, group] of this.groups) {
      group.turn = null;
      for (const [enemy, member] of group.members) {
        if (enemy.dead || enemy.stunned > 0 || member.seen !== this.frame || enemy.targetId !== group.target) {
          group.members.delete(enemy);
          group.lanes[member.lane] = null;
        } else if (member.ready != null && (!group.turn || member.ready < group.turn.ready)) {
          group.turn = member;
        }
      }
      if (!group.members.size) {
        this.groups.delete(key);
        continue;
      }
      if (!group.lanes[0]) {
        const lead = group.lanes.find(m => m && !ranged(m.enemy)) || group.lanes.find(Boolean);
        group.lanes[lead.lane] = null;
        group.lanes[0] = lead;
        lead.lane = 0;
      }
      for (let i = group.contacts.length - 1; i >= 0; i--) {
        if (group.contacts[i].end + .44 < this.time) group.contacts.splice(i, 1);
      }
    }
    this.frame++;
  }

  join(enemy, target, distance) {
    if (distance > 23) return;
    const key = [target.id, enemy.activityId, enemy.delveId].join("|");
    let group = this.groups.get(key);
    if (!group) {
      group = { target:target.id, members:new Map(), lanes:[], contacts:[], next:0, last:-Infinity };
      this.groups.set(key, group);
    }
    const bearing = Math.atan2(enemy.position.z - target.position.z, enemy.position.x - target.position.x);
    let member = group.members.get(enemy);
    if (!member) {
      member = { enemy, group, bearing, ready:null };
      group.members.set(enemy, member);
      assign(group, member);
    }
    member.seen = this.frame;
    member.bearing = bearing;
    return member;
  }

  plan(enemy, target, distance, move) {
    const member = this.join(enemy, target, distance);
    if (!member) return;
    const group = member.group;
    member.hold = !!move && !commit(group, member, move, distance, this.time);
    member.ready = member.hold ? member.ready ?? this.time : null;
    member.steer = false;
    if ((move && !member.hold) || !member.lane) return member;

    const offset = offsets[1 + (member.lane - 1) % (offsets.length - 1)];
    const turn = wrap(group.lanes[0].bearing + offset - member.bearing);
    const range = enemy.type === "wisp" ? 4.8 : enemy.desiredRange;
    const pace = pursuitSpeed(enemy, distance - (range || 0));
    // Arc outside sword range. Inside it, take short steps and stay
    // reachable through the swing instead of orbiting at a sprint.
    const limit = Math.min(pace * .72, 1.45 + Math.max(0, distance - 3) * 1.15);
    const side = Math.sign(turn) * Math.min(limit, Math.abs(turn) * distance * 1.55);
    const gap = distance - (range || enemy.radius + .85);
    const forward = gap > 0 ? Math.min(gap * 2.6, Math.sqrt(pace * pace - side * side))
      : range ? Math.max(-enemy.speed * .86, gap) : 0;
    const x = Math.cos(member.bearing), z = Math.sin(member.bearing);
    const vx = -x * forward - z * side, vz = -z * forward + x * side;
    const probe = 1.25 / Math.max(1, Math.hypot(vx, vz));
    if (!this.canStep(enemy, enemy.position.x + vx * probe, enemy.position.z + vz * probe)) return member;
    member.steer = true;
    member.vx = vx;
    member.vz = vz;
    return member;
  }
}
