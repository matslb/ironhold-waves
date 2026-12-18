// The rim polygon drives the terrain mesh, thermal, landing and foot patrols.
const tau=2*Math.PI;
const roosts=[
  ["hearth","Cinder Shelf",12,-274,74,23,"ember",["ram","ram"]],
  ["moss","Mosscap Hollow",-88,-44,91,28,"fern",["spindle","spindle"]],
  ["glass","Rimebreak",155,5,112,26,"ice",["brute","ram"]],
  ["spear","Needle Orchard",-91,138,92,24,"fern",["ram","spindle"]],
  ["drift","The Split Floe",87,148,117,29,"ice",["brute","spindle","brute"]],
  ["flint","Sootfall Crag",12,16,77,20,"ember",["ram","brute"]]
];
export const wildIslands=roosts.map(([id,name,x,z,y,radius,biome,pack],index)=>{
  const rim=Array.from({length:48},(_,i)=>{
    const a=i*tau/48;
    return radius*(.81+.17*Math.sin(a*2+index)+.135*Math.cos(a*3+2*index)+
      .082*Math.sin(a*5-index*.78)+.043*Math.sin(a*9+index));
  });
  return {id,name,x,z,y,radius,biome,pack,rim,guards:[],xp:pack.length*12,crowns:0};
});

export function rimRadius(plan,x,z) {
  if (!plan.rim) return plan.radius;
  const n=plan.rim.length, step=tau/n;
  const theta=(Math.atan2(x-plan.x,z-plan.z)+tau)%tau;
  const i=Math.floor(theta/step), delta=theta-i*step;
  const r=plan.rim[i%n], s=plan.rim[(i+1)%n];
  return r*s*Math.sin(step)/(s*Math.sin(step-delta)+r*Math.sin(delta));
}
export function keepOnDeck(body,plan,padding=2) {
  const x=body.x-plan.x, z=body.z-plan.z, d=Math.hypot(x,z);
  const limit=rimRadius(plan,body.x,body.z)-padding;
  if (d<=limit) return false;
  body.x=plan.x+x*limit/d;
  body.z=plan.z+z*limit/d;
  return true;
}

const animals={
  ram:{name:"Cinderhorn",hp:118,speed:6.5,reach:13,power:15},
  spindle:{name:"Silkspike",hp:93,speed:5.8,reach:16,power:12},
  brute:{name:"Rimeback",hp:175,speed:4.6,reach:11,power:20}
};
// The warning covers the entire attack, including travel. A committed
// attack never follows a dodge. Recovery is also the weapon punish window.
const moves={
  charge:{name:"Horn rush",windup:.64,radius:1.75,rest:.96,reset:1.39},
  spit:{name:"Venom",windup:.48,radius:3.1,rest:.36,reset:1.53},
  vault:{name:"Pounce",windup:.43,radius:2.9,rest:.9,reset:1.44},
  stomp:{name:"Frost stomp",windup:.8,radius:4.85,rest:.92,reset:1.34},
  slam:{name:"Icefall",windup:.57,radius:4.24,rest:.99,reset:1.35}
};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));

export function hatch(plan) {
  return plan.pack.map((type,i)=>{
    const phase=tau*i/plan.pack.length, spec=animals[type];
    return {...spec,type,phase,x:plan.x+Math.sin(phase)*7,z:plan.z+Math.cos(phase)*7,
      y:plan.y,health:spec.hp,heading:phase,stride:phase,flash:0,wait:.68+i*.64,mode:"patrol",timer:0,
      side:i%2 ? -1 : 1,motion:0,forward:0,lateral:0,lift:0,airtime:0};
  });
}

function chase(b,site,air,dt,hunting) {
  const {clock,plan}=site;
  // Orbit the central spring before landing. On foot, rams wheel out for
  // another run, spiders circle at bow range, and brutes shoulder in.
  const spider=b.type==="spindle",ram=b.type==="ram";
  const a=b.phase+clock*(ram?.48:spider?.56:.34);
  const r=plan.radius*(.31+.11*Math.cos(clock*.62+b.phase));
  const target=hunting ? air : {x:plan.x+Math.sin(a)*r,z:plan.z+Math.cos(a)*r};
  const d=dist(b,target),bearing=Math.atan2(target.x-b.x,target.z-b.z);
  const turn=bearing-b.heading;
  b.heading+=clamp(Math.atan2(Math.sin(turn),Math.cos(turn)),-dt*7,dt*7);
  // Give the next attacker a clear line. Pack mates hold their flanks
  // rather than all running to the same point at the hero's feet.
  const flank=site.foes.some(other=>other!==b && other.hp && attacking(other));
  // After a spit, close for a pounce so a sword user can retaliate.
  const range=spider && b.lastMove!=="spit";
  const desired=(ram?6.6:range?8.1:2.65)+(flank?1.65:0);
  const toward=hunting ? clamp((d-desired)*.58,-.45,1) : Math.min(1,d*.83);
  const pace=spider ? .83+.17*Math.sin(5*clock+b.phase) : ram ? .73 : .55;
  const side=hunting ? b.side*pace*clamp(1.5-d/b.reach,.2,1) : 0;
  const sin=Math.sin(bearing),cos=Math.cos(bearing);
  let vx=toward*sin+side*cos,vz=toward*cos-side*sin;
  // Steer around each other and away from sharp inlets before clamping.
  for (const other of site.foes) {
    if (other===b || !other.hp) continue;
    const space=dist(b,other);
    if (space>=4.5) continue;
    const force=(4.5-space)/Math.max(.3,space)*.49;
    vx+=(b.x-other.x)*force;
    vz+=(b.z-other.z)*force;
  }
  const margin=rimRadius(plan,b.x,b.z)-dist(plan,b);
  if (margin<5) {
    const inward=(5-margin)/Math.max(1,dist(plan,b))*.54;
    vx+=(plan.x-b.x)*inward;
    vz+=(plan.z-b.z)*inward;
  }
  // Close on a retreating archer, then slow down within striking distance
  // so the hero can face the threat, step inside or interrupt the windup.
  const pursuit=clamp((d-b.reach)/5,0,1);
  const paceLimit=2.65+Math.max(0,d-3)*.7;
  const speed=hunting ? Math.min(paceLimit,b.speed+1.2*pursuit) : 3.2;
  const step=speed*dt*(b.slow?.58:1)/Math.max(1,Math.hypot(vx,vz));
  b.x+=vx*step;
  b.z+=vz*step;
  if (keepOnDeck(b,plan,2.5) && hunting && clock>(b.turnedUntil || 0)) {
    b.side*=-1;
    b.turnedUntil=clock+.55;
  }
}

export function attacking(b) {
  return b.mode==="windup" || b.mode==="rush" || b.mode==="leap" || b.mode==="spit";
}

// Stop at the first cliff, even when the far end of the attack would
// happen to lie on solid ground across a narrow inlet.
function runway(b,plan,length) {
  const x=Math.sin(b.heading),z=Math.cos(b.heading);
  for(let d=.25;d<=length;d+=.25) {
    const p={x:b.x+d*x,z:b.z+d*z};
    if(dist(p,plan)>rimRadius(plan,p.x,p.z)-2.5) return d-.25;
  }
  return length;
}

function prepare(b,site,air,events) {
  const d=dist(b,air);
  if (d>b.reach || site.clock<(site.nextAttack || 0)) return false;
  if (b.type==="ram") b.move="charge";
  else if (b.type==="brute") b.move=d<4.35 && b.lastMove!=="stomp" ? "stomp" : "slam";
  else b.move=d<=11 && (b.lastMove==="spit" || d<4) ? "vault" : "spit";
  const def=moves[b.move];
  b.attack=def.name;
  b.radius=def.radius;
  b.mode="windup";
  // Preserve the full punish window after impact. Most of the increased
  // pressure comes from re-engaging sooner once the beast gets back up.
  const lone=!site.foes.some(other=>other!==b && other.hp);
  b.reset=def.reset*(.79-.32*site.growth)*(lone?.72:1);
  b.windup=b.timer=def.windup;
  b.stagger=false;
  b.lastMove=b.move;
  b.airtime=b.transport=0;
  b.startX=b.x;
  b.startZ=b.z;
  // A short lead can catch a runner, but a change of direction beats it.
  const charge=b.move==="charge";
  // A ram cuts across a predictable circle. Rotate the lead by half
  // the runner's expected turn and lock the lane before the warning.
  const anticipation=charge ? (.69+d/23)*(.8+.2*site.growth) : .49+.26*site.growth;
  const lead=Math.min(anticipation,(charge?7:5.3)/Math.max(1,Math.hypot(site.vx,site.vz)));
  const arc=charge ? site.turn*lead*.5 : 0;
  const aim={x:air.x+lead*(site.vx*Math.cos(arc)-site.vz*Math.sin(arc)),
    z:air.z+lead*(site.vz*Math.cos(arc)+site.vx*Math.sin(arc))};
  keepOnDeck(aim,site.plan,2);
  if (dist(b,aim)>.01) b.heading=Math.atan2(aim.x-b.x,aim.z-b.z);
  if (b.move==="spit") {
    b.aim=aim;
    b.transport=.28+dist(b,aim)/34;
  } else {
    const reach=dist(b,aim);
    const travel=charge ? Math.min(15,reach+2.2) : b.move==="stomp" ? 0 : Math.max(0,reach-1.15);
    b.length=runway(b,site.plan,travel);
    b.aim={x:b.x+Math.sin(b.heading)*b.length,z:b.z+Math.cos(b.heading)*b.length};
    if (charge) b.transport=Math.max(.12,b.length/23);
    else if (b.move!=="stomp") b.transport=b.move==="slam" ? .58 : .39;
  }
  // Stagger the pack even after waiting above a roost for every cooldown.
  site.nextAttack=site.clock+Math.max(.95,b.windup+b.transport+.1);
  events.warn?.(b);
  return true;
}

export function recover(b,stun=0) {
  const def=moves[b.move];
  b.mode="rest";
  b.stagger=stun>0;
  b.recovery=b.timer=stun || def.rest;
  b.wait=b.timer+(stun?.74:b.reset);
  b.airtime=b.lift=0;
  b.side*=-1;
}

function impact(b,air,events) {
  const hit=dist(air,b.move==="charge" ? b : b.aim)<b.radius;
  events.strike?.(b);
  recover(b);
  if (!hit || air.evade || air.grace) return;
  air.grace=.52;
  // Preserve the incoming direction when a pounce lands under a shield.
  return events.hurt({power:b.power,vx:air.x-b.startX,vz:air.z-b.startZ});
}

function stalk(b,site,air,dt,events,landed) {
  b.flash=Math.max(0,b.flash-dt);
  b.wait=Math.max(0,b.wait-dt);
  b.timer-=dt;
  if (!landed) {
    b.mode="patrol";
    b.wait=Math.max(b.wait,.45);
    b.airtime=b.lift=0;
    chase(b,site,air,dt,false);
    return;
  }
  if (b.mode==="rest" && b.timer>0) return;
  if (!attacking(b)) {
    b.mode="hunt";
    if (!b.wait && prepare(b,site,air,events)) return;
    chase(b,site,air,dt,true);
    return;
  }
  if (b.mode==="windup") {
    if (b.timer>0) return;
    if (b.move==="stomp") return impact(b,air,events);
    b.mode=b.move==="charge" ? "rush" : b.move==="spit" ? "spit" : "leap";
    b.timer+=b.transport;
    events.launch?.(b);
  }
  const u=b.airtime=clamp(1-b.timer/b.transport,0,1);
  if (b.mode!=="spit") {
    const rush=b.mode==="rush",x=b.x,z=b.z;
    b.x=b.startX+(b.aim.x-b.startX)*u;
    b.z=b.startZ+(b.aim.z-b.startZ)*u;
    b.lift=rush ? 0 : 4*u*(1-u)*(b.move==="slam"?2.8:1.68);
    const edge=keepOnDeck(b,site.plan,2.5);
    if (rush) {
      // Sweep the whole step at low frame rates so a dash cannot tunnel.
      const dx=b.x-x,dz=b.z-z;
      const t=clamp(((air.x-x)*dx+(air.z-z)*dz)/Math.max(.00001,dx*dx+dz*dz),0,1);
      if (Math.hypot(air.x-x-dx*t,air.z-z-dz*t)<b.radius && !air.evade) {
        b.x=x+dx*t;
        b.z=z+dz*t;
        return impact(b,air,events);
      }
    }
    if (edge) return impact(b,air,events);
  }
  if (u>=1) return impact(b,air,events);
}

// Keep the nearest beast marked on the compass. Weapon contacts are resolved
// separately, at the same animation beat as on the valley floor.
export function hunt(site,air,dt,events) {
  const landed=air.deck===site.plan && air.foot;
  let nearest=null, best=Infinity;
  if (landed) {
    const track=site.tracking && dt>0;
    const x=track ? clamp((air.x-site.lastX)/dt,-9,9) : 0;
    const z=track ? clamp((air.z-site.lastZ)/dt,-9,9) : 0;
    const dot=site.vx*x+site.vz*z;
    site.turn=track && dot>4 ? clamp(Math.atan2(site.vx*z-site.vz*x,dot)/dt,-1,1) : 0;
    site.vx=x;
    site.vz=z;
    site.lastX=air.x;
    site.lastZ=air.z;
  }
  site.tracking=landed;
  for (const b of site.foes) {
    if (!b.hp) continue;
    const x=b.x,z=b.z;
    if (stalk(b,site,air,dt,events,landed)) return;
    const dx=b.x-x,dz=b.z-z,length=Math.hypot(dx,dz);
    b.motion=dt ? length/(dt*b.speed) : 0;
    b.stride+=length*(b.type==="brute"?1.49:2.12);
    b.forward=length ? (dx*Math.sin(b.heading)+dz*Math.cos(b.heading))/length : 0;
    b.lateral=length ? (dx*Math.cos(b.heading)-dz*Math.sin(b.heading))/length : 0;
    if (!landed) continue;
    const d=dist(b,air);
    if (d<best) { best=d; nearest=b; }
  }
  if (landed) air.target=nearest;
}
