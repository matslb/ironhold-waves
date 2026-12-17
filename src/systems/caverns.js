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
  const width = 5.4 + room*(10+Math.sin(Math.round(t)*1.8+plan.depth)*2.2) + Math.sin(d*.41)*.6;
  const pocket = (Math.round(t)%2 ? 1 : -1) * room * 3;
  return {x:x+pocket, width, y:-12-plan.depth*drop, height:10+room*8+Math.sin(d*.24)};
}

export const caverns = plans.map((plan,index) => {
  const {stations} = plan;
  const end = stations.at(-1);
  const length = end + 16;
  const sections = Array.from({length:length/2+1}, (_,i)=>profile(plan, i*2));
  const at = (d,dx=0) => ({x:sections[d/2].x+dx,d});
  const columns = plan.packs.slice(0,-1).map((_,i)=>({...at(stations[i+1]),r:2.4+((i+index)%3)*.46}));
  const relics = [at(stations[1],-10),at(stations.at(-2),10)];
  const ropes = [at(6,-3),at(stations[Math.floor(plan.packs.length/2)],-9),at(end+10)];
  const spawns = plan.packs.flatMap((pack,i) => pack.map((type,j) => ({
    ...at(stations[i+1], type===plan.guardian ? 0 : (j%2 ? -7 : 7) * (i%2 ? -1 : 1)), type
  })));
  return {...plan, index, offset:800+index*160, sections, end, length, columns, relics, ropes, spawns,
    xp:90+index*45, crowns:24+index*12};
});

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
