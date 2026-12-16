// Valley coordinates. The first point joins a beacon lane. The following
// points are physical gates shared by the road, the timer and the compass.
export const valleyRadius = 460;
export const terrainHalf = valleyRadius + 30;
export const trails = [
  { id:"harp", name:"Sun Harp", from:"sun", hue:0xffb444, gold:24,
    chime:{x:-48,z:-331,hint:"East from Sun Harp, below the snowy saddle."},
    road:[[-116,-112],[-103,-143],[-89,-184],[-105,-220],[-152,-245],[-187,-289],[-170,-333],[-138,-369]] },
  { id:"stars", name:"Star Court", from:"thorn", hue:0xf1a6ec, gold:23,
    chime:{x:361,z:-215,hint:"Southeast from Star Court, beyond the purple ridge."},
    road:[[183,-80],[181,-114],[207,-140],[224,-168],[214,-225],[181,-266],[203,-307],[251,-322]] },
  { id:"tree", name:"Emberbough", from:"fen", hue:0xff8459, gold:25,
    chime:{x:-396,z:126,hint:"Northwest from Emberbough, above the river."},
    road:[[-138,128],[-149,164],[-169,206],[-153,254],[-181,296],[-238,279],[-275,245],[-319,267]] },
  { id:"bells", name:"Ice Bells", from:"pine", hue:0x92efff, gold:22,
    chime:{x:307,z:287,hint:"Northeast from Ice Bells, behind the twin peaks."},
    road:[[119,141],[116,176],[133,217],[113,249],[126,293],[178,307],[201,345],[175,374]] }
].map(trail=>{
  const gates = trail.road.slice(1).map(([x,z],i)=>{
    const [px,pz] = trail.road[i], [nx,nz] = trail.road[i+2] || [x,z];
    return {x,z,yaw:Math.atan2(nx-px,nz-pz)};
  });
  return {...trail,gates,...gates.at(-1),chime:{...trail.chime,id:"chime-"+trail.id}};
});

export function readRecords(saved) {
  const times={};
  for (const t of trails) {
    const value=saved?.[t.id];
    if (Number.isFinite(value) && value>0) times[t.id]=value;
  }
  return times;
}

export function beginRun(trail) {
  return {trail, next:1, seconds:0, boost:4};
}

// Time only advances during play. A missed gate can be doubled back to.
// The inner line buys enough wind to carry through a long bend on foot.
export function advanceRun(run,dt,x,z) {
  run.seconds+=dt;
  run.boost=Math.max(0,run.boost-dt);
  const gate=run.trail.gates[run.next];
  const distance=Math.hypot(x-gate.x,z-gate.z);
  if (distance>105) return "left";
  if (distance>5) return "";
  const offset=Math.abs((x-gate.x)*Math.cos(gate.yaw)-(z-gate.z)*Math.sin(gate.yaw));
  const depth=Math.abs((x-gate.x)*Math.sin(gate.yaw)+(z-gate.z)*Math.cos(gate.yaw));
  if (offset>4 || depth>2) return "";
  if (++run.next===run.trail.gates.length) return "finish";
  run.boost=offset<=1.85 ? 6 : 2;
  return run.boost===6 ? "centre" : "edge";
}

export function finishRun(run,records) {
  const {id,gold}=run.trail;
  const time=Math.max(.1,Math.round(run.seconds*10)/10);
  const old=records[id];
  records[id]=Math.min(old || Infinity,time);
  return {time, best:!old || time<old, first:!old, star:time<=gold && !(old<=gold)};
}

export function roadBonus(discovered) {
  return 5*trails.filter(t=>discovered.has(t.chime.id)).length;
}
