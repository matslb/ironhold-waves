// The world position stays on the navigation plane. All views, projectiles
// and short obstacles sample this same arc above the current terrain.
const duration = riding => riding ? .74 : .64;
const recovery = .16;

export function startJump(actor, riding) {
  if (actor.jump || actor.rollTimer > 0 || actor.stunTime > 0 || actor.passage || !(actor.health > 0)) return false;
  actor.jump = { riding, elapsed:0, rise:0, phase:0 };
  return true;
}

export function advanceJump(actor, dt) {
  const jump = actor.jump;
  if (!jump) return false;
  const time = duration(jump.riding);
  const landed = jump.elapsed < time && jump.elapsed + dt >= time;
  jump.elapsed += dt;
  jump.phase = Math.min(1, jump.elapsed / time);
  jump.rise = (jump.riding ? 1.58 : 1.3) * 4 * jump.phase * (1-jump.phase);
  if (jump.elapsed >= time + recovery) actor.jump = null;
  return landed;
}

// Only the elapsed time travels over the wire. A guest cannot choose the
// height of the arc, and a lost landing packet still brings them down.
export function readJump(actor, elapsed, riding) {
  if (!Number.isFinite(elapsed) || elapsed < 0 || elapsed >= duration(riding) || actor.passage || actor.airY != null) {
    actor.jump = null;
    return;
  }
  actor.jump = { riding, elapsed };
  advanceJump(actor, 0);
}
