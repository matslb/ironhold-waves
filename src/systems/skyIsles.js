import { setSkyHealth } from "./difficulty.js";
import { newTrial } from "./skyTrials.js";
import { wildIslands, hatch, hunt, rimRadius, keepOnDeck } from "./skyWilds.js";

// Heights are absolute valley metres. The horizon stays level over changing terrain.
export const cloudLine = 56;
export const ceiling = 150;
export const islands = [
  { id:"bell", name:"Bellflower Aerie", x:64, z:-142, y:82, radius:23, tint:0xffadba,
    relic:"Rose Chime", crowns:26, xp:80, guards:["kite","kite"] },
  { id:"tide", name:"Hanging Tides", x:-236, z:74, y:103, radius:26, tint:0x51f8db,
    relic:"Rain Chime", crowns:36, xp:115, guards:["ray","kite","ray"] },
  { id:"crown", name:"The Storm Crown", x:252, z:175, y:124, radius:29, tint:0xcab1ff,
    relic:"Thunder Chime", crowns:55, xp:165, guards:["kite","ray","eye"] }
];

export const summits=[...islands,...wildIslands];

// Broken trails connect the observatory, the three sanctuaries and wild roosts.
// Riders can enter either side of a gate. Each gate needs time to recharge.
export function windways() {
  const paths=[[{x:21,y:64,z:-398},3,0],[0,4,1],[1,6,7,2],[2,5,0],[8,4],[8,5]];
  return paths.flatMap(path=>path.slice(1).flatMap((id,j)=>{
    const a=summits[path[j]] || path[j], b=summits[id];
    const dx=b.x-a.x,dz=b.z-a.z;
    return [.38,.62].map(u=>({
      x:a.x+dx*u, z:a.z+dz*u, y:a.y+(b.y-a.y)*u+9,
      angle:Math.atan2(dx,dz), wait:0
    }));
  }));
}
export function catchWind(air,gates,dt,events) {
  air.boost=Math.max(0,air.boost-dt);
  if (air.foot || air.deck || air.y<cloudLine) air.boost=0;
  for (const gate of gates) {
    gate.wait=Math.max(0,gate.wait-dt);
    if (gate.wait || air.foot || air.rising || air.y<cloudLine) continue;
    const dx=air.x-gate.x,dz=air.z-gate.z;
    if (Math.abs(dx*Math.sin(gate.angle)+dz*Math.cos(gate.angle))>1.7) continue;
    if (Math.hypot(dx*Math.cos(gate.angle)-dz*Math.sin(gate.angle),air.y+1-gate.y)>5.7) continue;
    gate.wait=12;
    air.boost=2.35;
    events.gust?.(gate);
  }
}

export function readChimes(ids) {
  return islands.map(s=>s.id).filter(id=>Array.isArray(ids) && ids.includes(id));
}

export const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const range = (a,b) => Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y);
const clamp = (x,l,h) => Math.max(l,Math.min(h,x));
const TAU = Math.PI*2;

export function takeOff(x,y,z) {
  return {x,y,z, vy:0, floor:y, deck:null, foot:false, blocked:false, rising:false,
    cooldown:0, target:null, boost:0, evade:0, grace:0, dodge:0, buffer:0, lastAxis:0,
    press:0, tap:0, combo:0, chainTime:0};
}

// Check the landing footprint separately from the narrower flying body.
// Slide along tall obstacles at the current altitude instead of lifting
// the rider to the roof. The previous position is in valley coordinates.
export function valleyClearance(air, position, origin, radius, safe, obstacleTop) {
  function sample(x,z) {
    const canLand=safe(x,z,radius);
    return {canLand, top:canLand ? -Infinity : obstacleTop(x,z,radius*.55)};
  }
  const {x,z}=position;
  const next=sample(x,z);
  if (next.top<=air.y) return next;
  const oldX=origin.x+air.x, oldZ=origin.z+air.z;
  const alongX=sample(x,oldZ);
  if (alongX.top<=air.y) {
    position.z=oldZ;
    return alongX;
  }
  const alongZ=sample(oldX,z);
  position.x=oldX;
  if (alongZ.top<=air.y) return alongZ;
  position.z=oldZ;
  return sample(oldX,oldZ);
}

// The cloud column beneath an island is a thermal. Follow it through the
// cloud bank to the surface instead of trapping a rider under solid rock.
export function fly(air, mount, dt, axis, ground, safe, obstacleTop=-Infinity) {
  const deck = summits.find(s=>distance(s,air)<rimRadius(s,air.x,air.z)+1);
  air.blocked=false;
  if (air.foot || !mount?.airSpeed) return false;
  const rising=deck && air.y>=cloudLine-1 && air.y<deck.y;
  air.rising=!!rising;
  air.vy=axis*mount.climb*(air.evade>0 ? 2.45 : 1);
  if (rising) air.vy=22;
  let y=air.y+air.vy*dt;
  if (rising) y=Math.min(y,deck.y);
  air.floor=ground;
  air.deck=null;
  if (deck && air.y>=deck.y) {
    y=Math.max(deck.y,y);
    air.floor=deck.y;
    if (y===deck.y && distance(deck,air)<rimRadius(deck,air.x,air.z)-2) air.deck=deck;
  }
  const hover=ground+2.5;
  if (y<=ground+.12 && axis<0 && safe && !rising) return true;
  if (axis>=0 && y<hover) y=Math.min(hover,air.y+mount.climb*dt);
  // A blocked descent stops at hover height or the actual roof. Crossing
  // a landing boundary below that height must never kick the rider up.
  const limit=Math.max(hover,obstacleTop);
  if (!safe && axis<0 && y<=limit) {
    air.blocked=true;
    air.vy=0;
    y=Math.min(air.y,limit);
  }
  air.y=clamp(y,ground+.12,ceiling);
  return false;
}

export function walkDeck(air) {
  keepOnDeck(air,air.deck);
}

export function recoverChime(air, site, chimes) {
  if (!air.foot || air.deck!==site.plan || !site.clear || !site.trial?.solved || distance(air,site.plan)>3 || chimes.includes(site.plan.id)) return false;
  chimes.push(site.plan.id);
  return true;
}

export const wardens = {
  kite:{name:"Sun Kite", health:396, power:13, period:2.3, speed:23, radius:14, lift:7},
  ray:{name:"Gale Ray", health:518, power:16, period:2.85, speed:20, radius:19, lift:12},
  eye:{name:"Tempest Eye", health:1122, power:22, period:2, speed:23, radius:7, lift:16}
};

const attacks={
  kite:[
    {name:"Sun dive",cross:7,lift:4,lanes:[0]},
    {name:"Crosswind",cross:18,lift:10,lanes:[0],curve:true}
  ],
  ray:[
    {name:"Gale fan",cross:16,lift:15,lanes:[0,-1,1]},
    {name:"Split current",cross:16,lift:7,lanes:[-1,1]}
  ],
  eye:[
    {name:"Storm fan",cross:10,lift:8,lanes:[0,-1,1,-2,2]},
    {name:"Storm column",cross:10,lift:23,lanes:[0,-1,1,-2,2],vertical:true}
  ]
};
const nextAttack=f=>attacks[f.type][f.volley%2];

export function islandWatch(plan) {
  const foes=plan.pack ? hatch(plan) : plan.guards.map((type,i)=>{
    const spec=wardens[type], phase=i*TAU/plan.guards.length;
    return {type,...spec,hp:spec.health,phase,
      wait:1.1+i*.64,flash:0,volley:0,attack:attacks[type][0].name,
      x:plan.x+spec.radius*Math.sin(phase),z:plan.z+spec.radius*Math.cos(phase),
      y:plan.y+spec.lift,vx:0,vy:0,vz:0,bank:0,dive:0};
  });
  return {plan,foes,trial:plan.pack ? null : newTrial(plan),harvested:false,clear:false,
    active:false,clock:0,nextAttack:0,tracking:false,growth:null,shots:[],reset:0};
}

// A perfect Moonwake flight can unlock the Starwhale early. Scale once
// when the watch wakes, using the same tapered levels as hero vitality.
// Mounted shots have fixed power, while ground heroes also gain kit damage.
function trainWatch(site,level,healthRate) {
  const ranks=clamp((Number.isFinite(level) ? level : 1)-1,0,49);
  const growth=(ranks+Math.min(ranks,6))/55;
  site.growth=growth;
  for(const f of site.foes) {
    f.level=ranks+1;
    const full=f.hp===f.health;
    f.health=Math.round(f.health*(1+growth*(site.plan.pack ? .82 : .18)));
    if(full) f.hp=f.health;
    setSkyHealth(f,healthRate);
    f.power=Math.round(f.power*(1.06+1.96*growth));
    if (!site.plan.pack) {
      f.speed*=1.06+.22*growth;
      f.period*=.93-.13*growth;
    }
  }
}

// Commit to a passing lane when the warning starts. The rider can break
// away from this run, or fly inside it to interrupt with close Drake fire.
function attackRun(f,plan,air) {
  const kite=f.type==="kite", eye=f.type==="eye", alternate=f.volley%2;
  const bearing=Math.atan2(air.x-f.x,air.z-f.z);
  const dx=Math.sin(bearing), dz=Math.cos(bearing);
  const side=(alternate ? -1 : 1)*(f.phase<Math.PI ? 1 : -1);
  const standOff=kite ? 9 : eye ? 16 : 13;
  const approach=clamp(distance(air,f)-standOff,-8,kite ? 17 : eye ? 7 : 11);
  const move=nextAttack(f);
  const cross=side*move.cross;
  return {x:f.x+dx*approach+dz*cross, z:f.z+dz*approach-dx*cross, y:plan.y+move.lift};
}

function guardPath(f,plan,air,t,dt) {
  const kite=f.type==="kite", eye=f.type==="eye";
  const angle=f.phase+t*(eye ? .86 : kite ? .92 : -.65);
  const radius=f.radius+2.5*Math.sin(t*1.6+f.phase);
  if (f.wait<=.8) f.run ??= attackRun(f,plan,air);
  else f.run=null;
  // Resume orbit gradually so the guardian carries momentum past the rider.
  const dx=(f.run?.x ?? plan.x+radius*Math.sin(angle))-f.x;
  const dz=(f.run?.z ?? plan.z+radius*Math.cos(angle))-f.z;
  const high=kite ? f.volley%2 ? 9 : 17 : f.lift;
  const dy=(f.run?.y ?? plan.y+high+2.5*Math.sin(t*2+f.phase))-f.y;
  const speed=kite ? 26 : eye ? 18 : 22;
  const steer=Math.min(f.run ? 3.4 : 2.5,speed/Math.max(.1,Math.hypot(dx,dy,dz)));
  const blend=1-Math.exp(-7*dt);
  f.vx+=(dx*steer-f.vx)*blend;
  f.vy+=(dy*steer-f.vy)*blend;
  f.vz+=(dz*steer-f.vz)*blend;
  f.x+=f.vx*dt;
  f.z+=f.vz*dt;
  f.y=clamp(f.y+f.vy*dt,plan.y+3.8,ceiling-2);

  const bearing=Math.atan2(air.x-f.x,air.z-f.z);
  const face=eye || f.wait<=.62;
  const heading=face ? bearing : Math.atan2(f.vx,f.vz);
  f.heading ??= heading;
  const turn=Math.atan2(Math.sin(heading-f.heading),Math.cos(heading-f.heading));
  f.heading+=turn*blend;
  f.bank+=(clamp(-turn*.72,-.68,.68)-f.bank)*blend;
  const pitch=eye ? Math.atan2(f.y-air.y-2,distance(air,f))
    : Math.atan2(-f.vy,Math.max(7,Math.hypot(f.vx,f.vz)));
  f.dive+=(clamp(pitch,-.88,.88)-f.dive)*blend;
}

function volley(foe,air,site) {
  const {vertical,curve,lanes}=nextAttack(foe);
  const {shots,growth,vx,vz}=site;
  let dx=air.x-foe.x, dz=air.z-foe.z;
  const dy=air.y+2-foe.y;
  // Aim along a sustained turn at release. A reversal or altitude change
  // still beats the shot, and Split current keeps its safe centre.
  if (!air.evade && lanes[0]===0) {
    const flight=Math.min(1.25,Math.hypot(dx,dy,dz)/foe.speed);
    const intercept=Math.hypot(dx+vx*flight,dy,dz+vz*flight)/foe.speed;
    const lead=clamp(intercept,1/1.9,1.25)*(.87+.09*growth);
    const angle=site.turn*lead*.5;
    const ahead=lead*Math.cos(angle), side=lead*Math.sin(angle);
    dx+=vx*ahead-vz*side;
    dz+=vz*ahead+vx*side;
  }
  const d=Math.hypot(dx,dy,dz), horizontal=Math.hypot(dx,dz);
  const yaw=Math.atan2(dx,dz), elevation=Math.atan2(dy,horizontal);
  // Fixed world spacing leaves a safe centre between the ray's split bolts.
  const spread=Math.atan2(foe.type==="eye" ? 4.2 : 5.4,Math.max(7,d));
  const speed=Math.min(foe.speed,Math.max(6,d*1.9));
  for (const lane of lanes) {
    // Rotate toward a perpendicular axis instead of changing yaw alone:
    // a level fan must retain its gaps above or below the rider as well.
    const turn=lane*spread, side=vertical ? 0 : Math.sin(turn);
    const pitch=elevation+(vertical ? turn : 0);
    const forward=vertical ? 1 : Math.cos(turn);
    const flat=forward*Math.cos(pitch);
    const shot={type:foe.type,x:foe.x,y:foe.y,z:foe.z,life:3.3,power:foe.power,
      vx:speed*(Math.sin(yaw)*flat+Math.cos(yaw)*side),
      vy:speed*forward*Math.sin(pitch),
      vz:speed*(Math.cos(yaw)*flat-Math.sin(yaw)*side)};
    // Crosswind bows to one side, returning to the original firing line
    // at the rider's release point. No shot tracks subsequent movement.
    if (curve && d>7) {
      const time=d/speed, drift=(foe.phase<Math.PI ? 1 : -1)*Math.min(10,18/time);
      const x=drift*Math.cos(yaw),z=-drift*Math.sin(yaw);
      shot.vx+=x;
      shot.vz+=z;
      shot.wind={time,ax:-2*x/time,az:-2*z/time};
    }
    shots.push(shot);
  }
  foe.volley++;
}

// Choose by bearing in the camera frame, with close-range assistance.
// Elevation is automatic so a thumb can steer and fire at the same time.
function aim(foes,air,yaw) {
  let best=null, cost=Infinity;
  for (const f of foes) {
    const d=range(f,air);
    if (!f.hp || d>51) continue;
    const forward=-(f.x-air.x)*Math.sin(yaw)-(f.z-air.z)*Math.cos(yaw);
    if (forward<.4*distance(f,air) && distance(f,air)>15) continue;
    const score=d-forward*.5+(d-forward)*.65-(air.lock===f?5:0);
    if (score<cost) { best=f; cost=score; }
  }
  return best;
}

export function fight(site,air,dt,yaw,fire,whale,events,level=1,healthRate=100) {
  const {plan,foes,shots}=site;
  const present=air && !air.rising && air.y>=cloudLine && range(air,plan)<(plan.pack?56:66);
  if (!present) {
    if (site.active) {
      shots.length=0;
      site.active=false;
      site.tracking=false;
      site.reset=60;
      // Leaving during a warning cancels that run. Re-entering always
      // gives the rider a fresh warning before the next volley.
      if (!plan.pack) for (const foe of foes) {
        foe.wait=Math.max(foe.wait,1);
        foe.run=null;
      }
    }
    if (site.reset>0 && (site.reset-=dt)<=0) Object.assign(site,islandWatch(plan));
    return;
  }
  if (site.growth===null) trainWatch(site,level,healthRate);
  site.active=true;
  site.reset=0;
  // Never reset an occupied island. A dismounted explorer needs a safe way back.
  if (site.clear) return;
  site.clock+=dt;
  if (plan.pack) {
    hunt(site,air,dt,events);
    return;
  }
  const track=site.tracking && dt>0;
  const vx=track ? clamp((air.x-site.lastX)/dt,-24,24) : 0;
  const vz=track ? clamp((air.z-site.lastZ)/dt,-24,24) : 0;
  // Smooth noisy steering and discard the old arc on stops and reversals.
  const dot=track ? site.vx*vx+site.vz*vz : 0;
  if (dot>16) {
    const turn=Math.atan2(site.vx*vz-site.vz*vx,dot)/dt;
    site.turn+=(clamp(turn,-1.6,1.6)-site.turn)*(1-Math.exp(-8*dt));
  } else site.turn=0;
  site.vx=vx;
  site.vz=vz;
  site.lastX=air.x;
  site.lastZ=air.z;
  site.tracking=true;
  for (const foe of foes) {
    if (!foe.hp) continue;
    guardPath(foe,plan,air,site.clock,dt);
    foe.flash=Math.max(0,foe.flash-dt);
    if (foe.wait>.8 && foe.wait-dt<=.8) {
      // The flight HUD can telegraph one incoming attack. Let the others
      // circle until that guardian fires, falls, or is interrupted.
      if (foes.some(other=>other!==foe && other.hp && other.wait<=.8)) continue;
      events.warn?.(foe);
    }
    if ((foe.wait-=dt)<=0) {
      volley(foe,air,site);
      events.volley?.(foe);
      foe.attack=nextAttack(foe).name;
      foe.wait=foe.period;
    }
  }
  const target=air.target=air.lock=aim(foes,air,yaw);
  if (target && fire && air.cooldown<=0) {
    // Fly through the guard's arc for a hotter breath, or time a song
    // as a volley arrives. Each note can turn aside just one incoming bolt.
    const close = range(air,target) <= 17;
    const chain=air.combo>=3;
    const power=(whale ? 26 : close ? 21 : 15)+(chain ? 14 : 0);
    air.combo=chain ? 0 : air.combo+1;
    air.chainTime=1.04;
    if (chain && close && !whale && target.wait<=.8) {
      target.wait=target.period;
      events.breakGuard?.(target);
    }
    if (whale) {
      let picked = -1, nearest = 6;
      for (let i=0; i<shots.length; i++) {
        const s = shots[i], x=air.x-s.x, y=air.y+2-s.y, z=air.z-s.z;
        const d = Math.hypot(x,y,z);
        if (d<nearest && x*s.vx + y*s.vy + z*s.vz > 0) {
          picked=i;
          nearest=d;
        }
      }
      if (picked>=0) {
        const [bolt] = shots.splice(picked,1);
        events.deflect?.(bolt);
      }
    }
    air.cooldown=whale ? .41 : .245;
    target.hp=Math.max(0,target.hp-power);
    target.flash=.14;
    events.shot(target,whale,close,power,chain);
    if (!foes.some(f=>f.hp)) {
      site.clear=true;
      shots.length=0;
      air.target=null;
      events.clear(plan);
      return;
    }
  }
  for (let i=shots.length-1;i>=0;i--) {
    const s=shots[i];
    s.x+=s.vx*dt; s.y+=s.vy*dt; s.z+=s.vz*dt;
    if (s.wind) {
      const h=Math.min(s.wind.time,dt), dx=s.wind.ax*h, dz=s.wind.az*h;
      s.x+=dx*(dt-h*.5); s.z+=dz*(dt-h*.5);
      s.vx+=dx; s.vz+=dz;
      if ((s.wind.time-=h)<=0) s.wind=null;
    }
    const hit=Math.hypot(air.x-s.x,air.z-s.z,air.y+2-s.y)<(air.evade>0 ? 4.2 : 1.85);
    if (hit || (s.life-=dt)<=0) shots.splice(i,1);
    if (hit && air.evade>0) {
      air.combo=3;
      air.chainTime=1.8;
      events.deflect?.(s);
    } else if (hit && !air.grace) {
      air.grace=.35;
      air.combo=0;
      if (events.hurt(s)) return;
    }
  }
}
