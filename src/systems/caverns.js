import { deepGates } from "../content/raids.js";
// Each descent has a separate horizontal strip beyond the valley. This keeps
// sight, projectiles and co-op actors isolated without switching the room.
const plans = [
  {
    id:"glowroot", name:"Glowroot Hollow", level:5, tier:1, biome:"briar", x:162, z:-115,
    rock:0x394954, floor:0x537073, glow:0x76ffd5, accent:0xd097ff, mist:0x102d37,
    depth:42, stations:[0,46,114,158,222], bends:[0,12,-9,-20,6], relic:"Spore", boss:"Rootmother", guardian:"bogLurker",
    packs:[["spider","spider"],[],["wisp","spider"],["bogLurker"]],
    hint:"Step outside the Rootmother’s circular slam."
  },
  {
    id:"amber", name:"Amber Throat", level:11, tier:2, biome:"desert", x:-235, z:-175,
    rock:0x734034, floor:0x9b7050, glow:0xffb343, accent:0xff7452, mist:0x381f24,
    depth:61, stations:[0,64,108,174,236,290], bends:[0,-18,-3,22,10,-15], relic:"Sunstone", boss:"Amber Queen", guardian:"sunScorpion",
    packs:[["sandViper"],["spider","sandViper"],[],["spider","spider"],["sunScorpion","sandViper"]],
    hint:"Slip between the Queen’s five streams of venom."
  },
  {
    id:"undertow", name:"Drowned Choir", level:18, tier:2, biome:"swamp", x:-270, z:212,
    rock:0x304060, floor:0x485d7b, glow:0x6cddff, accent:0xfdd37f, mist:0x111c39,
    depth:79, stations:[0,54,122,172,228,304,354], bends:[0,16,-10,9,25,-4,-22], relic:"Chime", boss:"Tollkeeper", guardian:"bellDiver",
    packs:[["wisp","bogLurker"],[],["bonewarden","wisp"],["bogLurker"],["wisp","wisp"],["bellDiver","bonewarden"]],
    hint:"Stay close to the Tollkeeper when the outer ring fills."
  },
  {
    id:"blackice", name:"Blackice Chasm", level:25, tier:3, biome:"mountain", x:267, z:138,
    rock:0x36324f, floor:0x68678e, glow:0xaaa0ff, accent:0x8affff, mist:0x1e1837,
    depth:98, stations:[0,58,126,178,252,298,368,438], bends:[0,-21,-5,-22,6,27,3,-14], relic:"Star shard", boss:"Winter Crown", guardian:"frostHart",
    packs:[["bonewarden","wisp"],["briarBeast"],[],["bonewarden","bonewarden"],["wisp","briarBeast"],["wisp","wisp"],["frostHart","bonewarden","wisp"]],
    hint:"Leave the Crown’s ice circle before it bursts."
  }
];

const clamp = (x,a,b) => Math.min(b,Math.max(a,x));

const ease = t => t*t*(3-2*t);
function profile(plan, d) {
  const iNext = plan.stations.findIndex(next=>d<next);
  const n = iNext<0 ? plan.packs.length : iNext;
  const t = n-1 + Math.min(1,(d-plan.stations[n-1])/(plan.stations[n]-plan.stations[n-1]));
  const i = Math.min(plan.packs.length-1, Math.floor(t));
  const part = t-i;
  const x = plan.bends[i] + (plan.bends[i+1]-plan.bends[i])*ease(part);
  const room = ease(clamp(1-Math.min(part,1-part)*2.6,0,1));
  // Level chamber floors, steeper connecting ramps. The side galleries
  // alternate banks, with a column splitting each approach in two.
  const drop = (i + ease(clamp((part-.12)/.76,0,1))) / plan.packs.length;
  const width = 5.4 + (plan.widen || 0)*room + room*(10+Math.sin(Math.round(t)*1.8+plan.depth)*2.2) + Math.sin(d*.41)*.6;
  const pocket = (Math.round(t)%2 ? 1 : -1) * room * 3;
  return {x:x+pocket, width, y:-12-plan.depth*drop, height:10+room*8+Math.sin(d*.24)};
}

export const layouts = ["Galleries","Causeway","Switchbacks"];
const routes = [...plans, ...deepGates.map((plan,i)=>({
  ...plan, raid:true, tier:3, xp:360+90*i, crowns:88+22*i
}))];

// Build from the authored route each time. Only a few integers cross the
// wire. The first 12 metres always match while the party assembles.
export function caveLayout(index, size=1, variant=0) {
  const base=routes[index];
  const extra=size-1;
  const stations=[...base.stations], bends=[...base.bends], packs=base.packs.map(p=>p.slice());
  const escort=base.escort || [...new Set(packs.flat().filter(type=>type!==base.guardian))];
  // More players open intermediate halls. Alternate guard and ranged waves.
  for (let i=0;i<Math.min(3,extra);i++) {
    const j=2+2*i;
    const gap=variant===1 ? 46 : 58;
    for (let k=j;k<stations.length;k++) stations[k]+=gap;
    stations.splice(j,0,stations[j-1]+gap);
    bends.splice(j,0,Math.round((bends[j-1]+bends[j])/2));
    packs.splice(j-1,0,[escort[i%escort.length],escort[(i+1)%escort.length]]);
  }
  for (let i=1;i<stations.length;i++) {
    if (variant===1) {
      bends[i]=Math.round(10*Math.sin(i*1.55));
      stations[i]+=i*4;
    } else if (variant===2) {
      bends[i]=(i%2 ? -1 : 1)*(10+(i%3)*2);
      stations[i]+=i%2 ? 4 : 0;
    }
  }
  const plan={...base,stations,bends,packs,variant,size,widen:extra*1.2+(variant===1 ? 3 : 0)};
  const end=stations.at(-1), length=end+16;
  const sections=Array.from({length:length/2+1}, (_,i)=>{
    const section=profile(plan,i*2);
    if (i>=12 || (!variant && size===1)) return section;
    const entry=profile(base,i*2), blend=ease(clamp((i-6)/6,0,1));
    for (const key of Object.keys(section)) section[key]=entry[key]+(section[key]-entry[key])*blend;
    return section;
  });
  const at=(d,dx=0)=>({x:sections[d/2].x+dx,d});
  const columns=packs.slice(0,-1).flatMap((_,i)=>{
    const d=stations[i+1];
    if (variant===1) return [-1,1].map(side=>({...at(d,side*5.5),r:1.85}));
    if (variant===2 && i%2) return [];
    return [{...at(d),r:2.4+((i+index)%3)*.46}];
  });
  const bank=variant===2 ? -1 : 1;
  const relics=[at(stations[1],-10*bank),at(stations.at(-2),10*bank)];
  const ropes=[at(6,-3),at(stations[Math.floor(packs.length/2)],variant===1 ? 0 : -9),at(end+10)];
  const spawns=packs.flatMap((pack,i)=>{
    const wave=pack.slice();
    if (i<packs.length-1 && (i+index)%3<Math.min(extra,3)) wave.push(escort[i%escort.length]);
    if (i<packs.length-1 && extra>=4 && i%4<=extra-4) wave.push(escort[(i+1)%escort.length]);
    return wave.map((type,j)=>{
      const side=(j%2 ? -1 : 1)*(i%2 ? -1 : 1);
      const dx=type===base.guardian ? 0 : side*(variant===1 ? 10 : 7);
      return {...at(stations[i+1]+(j>=2 ? 6 : 0),dx),type,room:i+1};
    });
  });
  return {...plan,index,offset:800+index*160,sections,end,length,columns,relics,ropes,spawns,
    xp:base.xp ?? 90+index*45, crowns:base.crowns ?? 24+index*12};
}

export const raidSites=routes.map((_,index)=>caveLayout(index));
export const caverns=raidSites.filter(plan=>!plan.raid);

// Search the same spiral on every client without advancing the world seed.
// Prefer an opening facing the valley and a clear, gently sloping approach.
export function caveLanding(plan, ground, blocked, clear) {
  const facing = Math.atan2(-plan.x,-plan.z);
  let best, lowest = Infinity;
  for (let i=0;i<3000 || (!best && i<6000);i++) {
    const radius = Math.sqrt(i)*.86;
    const x=plan.x+Math.cos(i*2.39996)*radius;
    const z=plan.z+Math.sin(i*2.39996)*radius;
    if (blocked(x,z) || !clear(x,z,i<3000 ? 5.4 : 4)) continue;
    const y=ground(x,z);
    for (const turn of [0,.65,-.65,1.3,-1.3,Math.PI]) {
      const yaw=facing+turn, fx=Math.sin(yaw), fz=Math.cos(yaw);
      const at=(side,forward)=>({x:x+side*fz+forward*fx,z:z-side*fx+forward*fz});
      const front=at(0,5.2);
      if (!clear(front.x,front.z,i<3000 ? 2.6 : 1.4)) continue;
      const rise=(side,forward)=>{
        const p=at(side,forward);
        return ground(p.x,p.z)-y;
      };
      const slope=Math.max(Math.abs(rise(-4,0)),Math.abs(rise(4,0)),Math.abs(rise(0,2.5))*2,
        Math.abs(rise(0,5.2)),Math.abs(rise(0,-3)),Math.abs(rise(-2,3)),Math.abs(rise(2,3)));
      // Include the view from the shoulder camera, beyond the flagstones.
      const view=at(0,10.5);
      const sightline=Math.max(0,Math.abs(rise(0,8))-1.25,rise(0,12)-1.6,rise(0,16)-2.5);
      const score=slope+sightline+Math.abs(turn)*.24+radius*.028+(clear(view.x,view.z,3.1) ? 0 : 2.5);
      if (score>=lowest) continue;
      best={x,z,y,yaw,at,rise,entry:at(0,2.5)};
      lowest=score;
    }
    if (lowest<=.9+radius*.028) break;
  }
  return best;
}

export function caveSection(plan, d) {
  const t = clamp(d,0,plan.length)/2;
  const i = Math.min(plan.sections.length-2,Math.floor(t));
  const a = plan.sections[i], b = plan.sections[i+1];
  const mix = k => a[k]+(b[k]-a[k])*(t-i);
  return {x:mix("x"),width:mix("width"),y:mix("y"),height:mix("height")};
}

export function caveAt(world, point) {
  if (!world.caves?.length || point.x < world.origin.x+700) return null;
  return world.caves.find(site => Math.abs(point.x-site.x)<75) || null;
}

export function cavePoint(site, point) {
  return {x:site.x+point.x, z:site.z-point.d};
}

export function insideCave(site, p, margin=0) {
  const x = p.x-site.x, d = site.z-p.z;
  if (d < margin || d > site.plan.length-margin) return false;
  const section = caveSection(site.plan,d);
  return Math.abs(x-section.x) < section.width-margin &&
    !site.plan.columns.some(c => (x-c.x)**2+(d-c.d)**2 < (c.r+margin)**2);
}

export function caveObstructed(site, a, b) {
  const dx = b.x-a.x, dz = b.z-a.z;
  const steps = Math.ceil(Math.hypot(dx,dz)/.6);
  for (let i=1; i<=steps; i++) {
    if (!insideCave(site,{x:a.x+dx*i/steps,z:a.z+dz*i/steps})) return true;
  }
  return false;
}

export function constrainCave(site, point, radius) {
  const {plan} = site;
  let d = clamp(site.z-point.z,radius,plan.length-radius);
  let x = point.x-site.x;
  for (const c of plan.columns) {
    const dx=x-c.x, dz=d-c.d, size=c.r+radius;
    const dist=Math.hypot(dx,dz);
    if (dist>=size) continue;
    x = c.x + (dist ? dx/dist : 1)*size;
    d = c.d + (dist ? dz/dist : 0)*size;
  }
  const section = caveSection(plan,d);
  point.x = site.x + clamp(x,section.x-section.width+radius,section.x+section.width-radius);
  point.z = site.z-d;
}

// Project a short step along the correct bank instead of aiming through a
// blind bend or through the stone in the middle of a divided chamber.
export function caveObjective(site, player, guardian) {
  const {plan, mask} = site;
  const index = plan.relics.findIndex((_,i)=>!(mask & (1<<i)));
  const goal = index>=0 ? cavePoint(site,plan.relics[index]) : guardian?.position || cavePoint(site,plan.ropes[2]);
  const label = index>=0 ? plan.relic : guardian ? plan.boss : "Ascent";
  if (!caveObstructed(site,player,goal)) return {goal,label};
  const d = site.z-player.z;
  // If the player walked past a fragment on the opposite bank, lead
  // around the column's nearest tip before crossing back to the relic.
  const crossing = plan.columns.find(c=>Math.abs(d-c.d)<c.r+2 &&
    (goal.x-site.x-c.x)*(player.x-site.x-c.x)<0 && Math.abs(site.z-goal.z-c.d)<1);
  if (crossing) {
    const side=player.x-site.x<crossing.x ? -1 : 1;
    const tip=crossing.d+(d<crossing.d ? -1 : 1)*(crossing.r+3);
    return {goal:cavePoint(site,{x:crossing.x+side*4,d:tip}),label};
  }
  const ahead = d+clamp(player.z-goal.z,-10,10);
  const col = plan.columns.find(c=>Math.abs(c.d-ahead)<10);
  const bank = col ? (goal.x<site.x+col.x ? -1 : 1)*6 : 0;
  return {goal:cavePoint(site,{x:caveSection(plan,ahead).x+bank,d:ahead}),label};
}

export function drawCaveMap(ctx,site,project,scale,enemies) {
  const at = point => project(cavePoint(site,point));
  ctx.beginPath();
  const sections = site.plan.sections;
  for (const side of [-1,1]) {
    for (let n=0;n<sections.length;n++) {
      const i = side===-1 ? n : sections.length-1-n;
      const {x,width}=sections[i], p=at({x:x+side*width,d:i*2});
      ctx.lineTo(p.x,p.y);
    }
  }
  ctx.closePath();
  ctx.fillStyle="#455764"; ctx.fill();
  ctx.strokeStyle="#94abaf"; ctx.lineWidth=1.5; ctx.stroke();
  function dot(p,r,color) {
    ctx.beginPath(); ctx.arc(p.x,p.y,r,0,Math.PI*2); ctx.fillStyle=color; ctx.fill();
  }
  for (const c of site.plan.columns) dot(at(c),c.r*scale,"#102231");
  for (const p of site.plan.ropes) dot(at(p),3.5,"#8affbd");
  site.plan.relics.forEach((p,i)=>{ if (!(site.mask & (1<<i))) dot(at(p),4,"#ffdb70"); });
  for (const enemy of enemies) if (!enemy.dead && enemy.delveId===site.plan.id) {
    dot(project(enemy.position),enemy.type===site.plan.guardian ? 4.5 : 2.7,"#ff756a");
  }
}
