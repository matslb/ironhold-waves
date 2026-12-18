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
  ram:{name:"Cinderhorn",hp:118,speed:4.4,reach:10,windup:.86,power:15,radius:1.8},
  spindle:{name:"Silkspike",hp:93,speed:3.4,reach:16,windup:1.14,power:12,radius:3.3},
  brute:{name:"Rimeback",hp:175,speed:2.7,reach:5,windup:1.28,power:20,radius:5.8}
};
export function hatch(plan) {
  return plan.pack.map((type,i)=>{
    const phase=tau*i/plan.pack.length, spec=animals[type];
    return {...spec,type,phase,x:plan.x+Math.sin(phase)*7,z:plan.z+Math.cos(phase)*7,
      y:plan.y,health:spec.hp,heading:phase,stride:phase,flash:0,wait:1+i*.6,mode:"patrol",timer:0};
  });
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function walk(beast,plan,speed,dt) {
  const length=speed*dt;
  beast.x+=Math.sin(beast.heading)*length;
  beast.z+=Math.cos(beast.heading)*length;
  beast.stride+=length*2.2;
  return keepOnDeck(beast,plan,2.5);
}

function stalk(b,site,air,dt,events) {
  const {plan,clock}=site;
  b.flash=Math.max(0,b.flash-dt);
  b.wait=Math.max(0,b.wait-dt);
  b.timer-=dt;
  const hunting=air.deck===plan && air.foot;
  if (!hunting || b.mode==="patrol" || b.mode==="hunt") {
    const a=b.phase+clock*(b.type==="ram" ? .38 : .26);
    const r=plan.radius*(.31+.11*Math.cos(clock*.62+b.phase));
    const target=hunting ? air : {x:plan.x+Math.sin(a)*r,z:plan.z+Math.cos(a)*r};
    b.heading=Math.atan2(target.x-b.x,target.z-b.z);
    b.mode=hunting?"hunt":"patrol";
    if (hunting && !b.wait && dist(air,b)<=b.reach) {
      b.mode="windup";
      b.timer=b.windup;
      b.aim=b.type==="brute" ? {x:b.x,z:b.z} : {x:air.x,z:air.z};
      events.warn?.(b);
    } else if (dist(target,b)>(hunting?b.reach*.55:.3)) walk(b,plan,hunting?b.speed:2.15,dt);
    return;
  }
  if (b.mode==="rest") {
    if (b.timer<=0) b.mode="hunt";
    return;
  }
  if (b.mode==="windup") {
    if (b.timer>0) return;
    if (b.type==="ram") {
      b.mode="rush"; b.timer=.67;
    } else events.strike?.(b);
  }
  let hit;
  if (b.mode==="rush") {
    const edge=walk(b,plan,21,dt);
    hit=dist(b,air)<b.radius;
    if (!edge && !hit && b.timer>0) return;
    events.strike?.(b);
  } else hit=dist(air,b.aim)<b.radius;
  b.mode="rest"; b.wait=b.type==="spindle"?2.5:1.7; b.timer=.87;
  if (hit && !air.evade && !air.grace) {
    air.grace=.52;
    return events.hurt({power:b.power,vx:air.x-b.x,vz:air.z-b.z});
  }
}

// A short-range, mount-powered pulse is available on foot. Mounted players
// can't farm ground creatures from outside the reach of their attacks.
export function hunt(site,air,dt,fire,events) {
  const landed=air.deck===site.plan && air.foot;
  let nearest=null, best=10.5;
  for (const b of site.foes) {
    if (!b.hp) continue;
    if (stalk(b,site,air,dt,events)) return;
    // Separate walking bodies without nudging a committed attack off its tell.
    if (b.mode==="patrol" || b.mode==="hunt") {
      for (const other of site.foes) {
        if (other===b || !other.hp) continue;
        const d=dist(b,other);
        if (d>=3.2) continue;
        const dir=Math.atan2(b.x-other.x,b.z-other.z);
        const step=Math.min(dt*6,3.2-d);
        b.x+=Math.sin(dir)*step;
        b.z+=Math.cos(dir)*step;
      }
      keepOnDeck(b,site.plan,2.5);
    }
    if (!landed) continue;
    const d=dist(b,air);
    if (d<best) { best=d; nearest=b; }
  }
  if (!landed) return;
  air.target=nearest;
  if (!nearest || !fire || air.cooldown>0) return;
  air.cooldown=.38;
  const power=nearest.mode==="rest"?36:19;
  nearest.hp=Math.max(0,nearest.hp-power);
  nearest.flash=.13;
  events.shot(nearest,true,false,power);
  if (!site.foes.some(b=>b.hp)) {
    site.clear=true;
    air.target=null;
    events.clear(site.plan);
  }
}
