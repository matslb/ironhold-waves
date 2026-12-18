import { roost } from "./hillside.js";

export const raceLimit = 13;
export const warmup = .8;
export const heatRadius = 1.5, ventRadius = 2.4, perchRadius = 2.2;
const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
export const wildDragon = enemy => enemy.type === "dragon" && !enemy.activityId && !enemy.delveRoom && !enemy.delveId;

// Only full trials advance the saved quest. Heat, perches and race time
// belong to a single attempt. The old five-egg saves retain their count.
export function createBrood(quest, origin) {
  const points = [[roost.x+2.6,roost.z-1.3],[224,130.6],[208,133],[191,141.5]]
    .map(([x,z]) => ({x:x+origin.x,z:z+origin.z}));
  const last = points.length-1;
  const spans = points.slice(1).map((p,i)=>distance(p,points[i]));
  const length = spans.reduce((a,b)=>a+b);
  const chick = { ...points[0], yaw:0 };
  let heat = 0, breaths = 0, retry = 0;
  let next = 1, armed = false, elapsed = 0, label = "";
  const active = () => quest.state === "active";
  const index = () => quest.progress === 3 ? next : quest.progress === 4 ? (armed ? next : last) : 0;
  let lost = false;
  const coolingTime = () => 1.8 - breaths*.25;
  const target = () => lost ? chick : points[index()];
  function interrupt() {
    heat = breaths = retry = elapsed = 0;
    armed = lost = false;
    label = "";
    next = 1;
    Object.assign(chick, quest.progress === 4 ? points[last] : points[0]);
    if (quest.progress === 4) chick.yaw = Math.atan2(points[last].x-points[last-1].x,points[last].z-points[last-1].z);
  }
  interrupt();

  function tend(dt, point, grounded) {
    const d = distance(point,points[0]);
    if (d > 8) { heat = 0; return; }
    if (retry > 0) {
      retry -= dt;
      label = "Too hot! Let the shell cool";
      return;
    }
    const limit = warmup+coolingTime();
    const count = (breaths+1)+"/3 · ";
    if (heat < warmup) {
      heat = grounded && d <= heatRadius ? heat+dt : 0;
      label = count + (heat === 0 ? "Step into the gold" : "Hold still…");
      if (heat >= warmup) {
        label = count+"Step back!";
        return { note: 260 };
      }
    } else if (grounded && d > ventRadius) {
      heat = 0;
      breaths++;
      label = "Step into the gold";
      return { note: 410+breaths*90, complete: breaths === 3 };
    } else {
      heat += dt;
      label = count+"Step back! "+(limit-heat).toFixed(1)+"s";
      if (heat >= limit) {
        heat = 0;
        retry = 1;
        label = "Too hot! Let the shell cool";
        return { message:label };
      }
    }
  }

  function flyTo(point, step) {
    const d = distance(chick,point);
    if (d < .01) return;
    chick.yaw = Math.atan2(chick.x-point.x,chick.z-point.z);
    const f = Math.min(1,step/d);
    chick.x += (point.x-chick.x)*f;
    chick.z += (point.z-chick.z)*f;
  }

  function lead(dt, point, grounded) {
    const gap = distance(chick,point);
    // Keep the hatchling on the pass if the player leaves to do other work.
    const previous = points[next-1];
    if (distance(point,previous) > 23 && distance(point,points[next]) > 23) {
      flyTo(previous,dt*4.6);
      lost = true;
      return;
    }
    lost = gap > 18;
    if (lost) {
      if (distance(point,points[next]) < 12 || gap < 30) label = "Go back for the hatchling";
      return;
    }
    const d = distance(point,target());
    if (gap > 1.6) flyTo(point,Math.min(gap-1.6,dt*4.6));
    label = "Feather "+next+"/"+last+" · "+Math.ceil(d)+" m";
    if (d > perchRadius || !grounded) return;
    if (gap > 2.7) { label = "Wait for the hatchling"; return; }
    const complete = next === last;
    const note = 390+next*70;
    if (!complete) next++;
    return { note, complete };
  }

  function race(dt,point,grounded) {
    if (!armed) {
      if (distance(point,points[last]) > perchRadius || !grounded) return;
      armed = true;
      next = last-1;
    }
    if (!elapsed && distance(point,points[last]) <= perchRadius) {
      label = "Run home to start · "+raceLimit+"s";
      return;
    }
    elapsed += dt;
    if (elapsed >= raceLimit) {
      interrupt();
      return {message:"The drake won · Return to the far feather to retry"};
    }
    let remaining = length*elapsed/raceLimit;
    let i = last;
    while (i > 1 && remaining > spans[i-1]) {
      remaining -= spans[i-1];
      i--;
    }
    Object.assign(chick,points[i]);
    flyTo(points[i-1],remaining);
    label = (next ? "Feather "+(last-next)+"/2" : "To the nest!")+" · "+(raceLimit-elapsed).toFixed(1)+"s";
    if (grounded && distance(point,target()) <= perchRadius) {
      const complete = next === 0;
      if (!complete) next--;
      return { note: 750-next*100, complete };
    }
  }

  function tick(dt,point,mounted,grounded) {
    label = "";
    if (quest.state === "ready") {
      // Finish the flight even if the runner beat the drake by several seconds.
      flyTo(points[0],dt*8);
      return;
    }
    if (!active() || quest.progress < 2) return;
    if (mounted) {
      const failed = armed;
      armed = false;
      elapsed = heat = retry = 0;
      if (quest.progress === 4) Object.assign(chick,points[last]);
      if (distance(point,target()) < 12 || distance(point,chick)<12) label = "Dismount to continue";
      if (failed) return { message:"Race on foot · Return to the far feather" };
      return;
    }
    if (quest.progress === 2) return tend(dt,point,grounded);
    if (quest.progress === 3) return lead(dt,point,grounded);
    if (quest.progress === 4) return race(dt,point,grounded);
  }
  function guide() {
    if (!active() || !label) return;
    const fill = quest.progress === 2
      ? (heat < warmup ? heat/warmup : 1-(heat-warmup)/coolingTime())
      : armed ? 1-elapsed/raceLimit : null;
    return {mark:{position:target()},label,fill,back:heat >= warmup};
  }
  return { points, chick, target, tick, interrupt, guide, index,
    get lost() { return lost; }, get heat() { return heat; }, get breaths() { return breaths; },
    get racing() { return elapsed > 0 && active(); } };
}
