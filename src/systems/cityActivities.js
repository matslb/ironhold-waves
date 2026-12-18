// A watch bell is permanent quest progress. A lap is a single attempt,
// so saving halfway cannot stop the clock or carry marks into a new lap.
export const lapLimit = 12;

export function cityActivities(watch, yard, bells, drill) {
  let next = 0, elapsed = 0, replay = false, still = 0;
  let lastX, lastZ;
  const practising = () => drill.state === "active" || replay;
  function target(quest) {
    if (quest === bells) return watch.marks[bells.progress];
    if (quest === drill) return yard.marks[next];
  }

  function resetLap() {
    next = elapsed = 0;
  }

  function tick(dt, point, mounted, grounded) {
    if (practising()) {
      const mark = target(drill);
      const distance = Math.hypot(mark.position.x-point.x,mark.position.z-point.z);
      if (next) elapsed += dt;
      if (mounted || distance > 24 || elapsed > lapLimit) {
        const failed = next > 0;
        if (distance > 24 || mounted) replay = false;
        resetLap();
        if (failed) return {message:mounted ? "Dismount to practise" : "Drill reset · Start at the gold mark"};
      } else if (grounded && distance < 1.38) {
        next++;
        if (next < yard.marks.length) return {mark, note:310+next*62};
        const time = Math.max(.01,Math.round(elapsed*100)/100);
        replay = false;
        resetLap();
        return {mark,note:660,time};
      }
    }
    if (bells.state !== "active") return;
    const mark = target(bells);
    if (mounted || !grounded || Math.hypot(point.x-mark.position.x,point.z-mark.position.z)>1.36) {
      still = 0;
      return;
    }
    if (!still || Math.hypot(point.x-lastX,point.z-lastZ)>.14) {
      lastX = point.x;
      lastZ = point.z;
      still = 0;
    }
    still += dt;
    if (still >= 1-1e-8) {
      still = 0;
      return {mark,note:[392,494,587][bells.progress],bell:true};
    }
  }

  function guide() {
    if (still) return {mark:target(bells),label:"Stand still · "+Math.ceil((1-still)*10)/10+" s"};
    if (next || replay) return {mark:target(drill),label:next
      ? "Mark "+(next+1)+"/4 · "+(lapLimit-elapsed).toFixed(1)+" s"
      : "Quickstep · Start here"};
  }

  function paint(dt,t,quiet) {
    for (const site of [watch,yard]) {
      const duty = site === watch;
      const current = duty ? bells.state === "active" && target(bells) : practising() && target(drill);
      site.marks.forEach((mark,i)=>{
        const selected = mark === current;
        mark.glow.visible = selected || i < (duty ? bells.progress : next);
        mark.arrow.visible = selected;
        if (selected) mark.arrow.position.y = 2.2+(quiet ? 0 : .19*Math.sin(t*4));
        if (mark.swing>0) {
          mark.swing = Math.max(0,mark.swing-dt);
          mark.cup.rotation.z = quiet ? 0 : .44*mark.swing*Math.sin(mark.swing*12);
        }
      });
    }
  }
  return { tick, guide, target, paint,
    get marksCrossed() { return next; },
    practise() { resetLap(); replay = drill.state === "done"; },
    interrupt() { resetLap(); still = 0; replay = false; }
  };
}
