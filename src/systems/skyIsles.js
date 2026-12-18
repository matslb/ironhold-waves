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

// The cloud column beneath an island is a thermal. Follow it through the
// cloud bank to the surface instead of trapping a rider under solid rock.
export function fly(air, mount, dt, axis, ground, safe) {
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
  // Hold a safe clearance over roofs, water and cliffs until there is room to land.
  const clearance = safe ? .12 : 11;
  if (y<=ground+clearance && axis<0 && safe && !rising) return true;
  if (axis>=0 && y<ground+2.5) y=Math.min(ground+2.5,air.y+mount.climb*dt);
  if (!safe && y<=ground+clearance) air.blocked=true;
  air.y=clamp(y,ground+clearance,ceiling);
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
  kite:{name:"Sun Kite", health:138, power:12, period:2.6, speed:20, radius:14, lift:7},
  ray:{name:"Gale Ray", health:182, power:15, period:3.25, speed:17, radius:19, lift:12},
  eye:{name:"Tempest Eye", health:405, power:22, period:2.2, speed:23, radius:7, lift:16}
};

export function islandWatch(plan) {
  const foes=plan.pack ? hatch(plan) : plan.guards.map((type,i)=>({
    type, ...wardens[type], hp:wardens[type].health, phase:i*TAU/plan.guards.length,
    wait:1.27+i*.64, flash:0, x:plan.x, y:plan.y+10, z:plan.z
  }));
  return {plan,foes,trial:plan.pack ? null : newTrial(plan),harvested:false,clear:false,active:false,clock:0,shots:[],reset:0};
}

function guardPath(foe, plan, t) {
  const kite=foe.type==="kite", eye=foe.type==="eye";
  const angle=foe.phase+t*(eye ? .32 : kite ? .83 : -.48);
  const wing=foe.radius + Math.sin(t*1.43+foe.phase)*3;
  foe.x=plan.x+Math.sin(angle)*wing;
  foe.z=plan.z+Math.cos(angle)*wing;
  foe.y=plan.y+foe.lift+Math.sin(t*1.7+foe.phase)*(kite ? 3.4 : 2.4);
}

function volley(foe,air,shots) {
  const dx=air.x-foe.x, dz=air.z-foe.z, dy=air.y+2-foe.y;
  const speed=foe.speed/Math.max(1,Math.hypot(dx,dy,dz));
  foe.volley=(foe.volley||0)+1;
  const vertical=foe.type==="eye" && foe.volley%2===0;
  const spread=foe.type==="kite" ? [0] : foe.type==="ray" ? [0,-.26,.26] : [0,-.19,.19,-.38,.38];
  for (const a of spread) {
    const side=vertical?0:a, tilt=vertical?a:0;
    const horizontal=Math.max(.001,Math.hypot(dx,dz));
    const ratio=(Math.cos(tilt)-dy/horizontal*Math.sin(tilt))*speed;
    shots.push({type:foe.type,x:foe.x,y:foe.y,z:foe.z,life:3.3,power:foe.power,
      vx:(dx*Math.cos(side)-dz*Math.sin(side))*ratio,
      vy:(dy*Math.cos(tilt)+horizontal*Math.sin(tilt))*speed,
      vz:(dz*Math.cos(side)+dx*Math.sin(side))*ratio});
  }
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

export function fight(site,air,dt,yaw,fire,whale,events) {
  const {plan,foes,shots}=site;
  const present=air && !air.rising && air.y>=cloudLine && range(air,plan)<(plan.pack?56:66);
  if (!present) {
    if (site.active) {
      shots.length=0;
      site.active=false;
      site.reset=60;
    }
    if (site.reset>0 && (site.reset-=dt)<=0) Object.assign(site,islandWatch(plan));
    return;
  }
  site.active=true;
  site.reset=0;
  // Never reset an occupied island. A dismounted explorer needs a safe way back.
  if (site.clear) return;
  site.clock+=dt;
  if (plan.pack) {
    hunt(site,air,dt,fire,events);
    return;
  }
  for (const foe of foes) {
    if (!foe.hp) continue;
    guardPath(foe,plan,site.clock);
    foe.flash=Math.max(0,foe.flash-dt);
    if (foe.wait>.8 && foe.wait-dt<=.8) events.warn?.(foe);
    if ((foe.wait-=dt)<=0) {
      volley(foe,air,shots);
      events.volley?.(foe);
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
