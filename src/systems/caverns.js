import { carveRoute } from "./caveRoutes.js";
import { deepGates } from "../content/raids.js";

// Each descent has a separate horizontal strip beyond the valley. This keeps
// sight, projectiles and co-op actors isolated without switching the room.
const plans = [
  {
    id:"glowroot", name:"Glowroot Hollow", level:5, tier:1, biome:"briar", x:162, z:-115,
    rock:0x394954, floor:0x537073, glow:0x76ffd5, accent:0xd097ff, mist:0x102d37,
    depth:42,
    route:[[48,16,"grotto"],[120,-13,"split",43],[154,-23,"terrace"],[228,6,"court",44]],
    relic:"Spore", boss:"Rootmother", guardian:"bogLurker",
    packs:[["spider","spider"],[],["wisp","spider"],["bogLurker"]],
    hint:"Step outside the Rootmother’s circular slam."
  },
  {
    id:"amber", name:"Amber Throat", level:11, tier:2, biome:"desert", x:-235, z:-175,
    rock:0x734034, floor:0x9b7050, glow:0xffb343, accent:0xff7452, mist:0x381f24,
    depth:61,
    route:[[68,-25,"vault",35],[104,-12,"rift"],[192,19,"gallery",24],[234,27,"basin"],
      [300,-5,"court"]],
    relic:"Sunstone", boss:"Amber Queen", guardian:"sunScorpion",
    packs:[["sandViper"],["spider","sandViper"],[],["spider","spider"],["sunScorpion","sandViper"]],
    hint:"Slip between the Queen’s five streams of venom."
  },
  {
    id:"undertow", name:"Drowned Choir", level:18, tier:2, biome:"swamp", x:-270, z:212,
    rock:0x304060, floor:0x485d7b, glow:0x6cddff, accent:0xfdd37f, mist:0x111c39,
    depth:79,
    route:[[54,13,"basin"],[146,-23,"split",10],[184,-8,"grotto"],[212,7,"gallery"],
      [302,25,"vault",55],[368,-1,"court",40]],
    relic:"Chime", boss:"Tollkeeper", guardian:"bellDiver",
    packs:[["wisp","bogLurker"],[],["bonewarden","wisp"],["bogLurker"],["wisp","wisp"],["bellDiver","bonewarden"]],
    hint:"Stay close to the Tollkeeper when the outer ring fills."
  },
  {
    id:"blackice", name:"Blackice Chasm", level:25, tier:3, biome:"mountain", x:267, z:138,
    rock:0x36324f, floor:0x68678e, glow:0xaaa0ff, accent:0x8affff, mist:0x1e1837,
    depth:98,
    route:[[78,-23,"terrace",44],[118,-6,"rift"],[186,-27,"split"],[278,13,"rift",40],
      [318,27,"gallery"],[390,-11,"basin",20],[456,-2,"court"]],
    relic:"Star shard", boss:"Winter Crown", guardian:"frostHart",
    packs:[["bonewarden","wisp"],["briarBeast"],[],["bonewarden","bonewarden"],["wisp","briarBeast"],["wisp","wisp"],["frostHart","bonewarden","wisp"]],
    hint:"Leave the Crown’s ice circle before it bursts."
  }
];

const clamp = (x,a,b) => Math.min(b,Math.max(a,x));

// Follow one lane through a fork or use the open floor on the chosen bank.
function lane(s,side) {
  if (s.leftRock==null) return s.x+side*Math.min(9,s.width*.52);
  return side<0 ? (s.x-s.width+s.leftRock)/2 : (s.x+s.width+s.rightRock)/2;
}

export const layouts = ["Galleries","Causeway","Switchbacks"];
const routes = [...plans, ...deepGates.map((plan,i)=>({
  ...plan, raid:true, tier:3, xp:360+90*i, crowns:88+22*i
}))];

// Only size and variant cross the wire. Every client rebuilds the same
// chambers, landmarks, ladder positions and encounters from the route.
export function caveLayout(index, size=1, variant=0) {
  const base=routes[index], extra=size-1;
  const packs=base.packs.map(p=>p.slice());
  const escort=base.escort || [...new Set(packs.flat().filter(type=>type!==base.guardian))];
  const plan={...base,index,size,variant,packs,offset:800+index*160,
    widen:extra*.74+(variant===1 ? 1.8 : 0),
    xp:base.xp ?? 90+index*45, crowns:base.crowns ?? 24+index*12};
  carveRoute(plan,escort);
  const {stations,sections,end}=plan;
  const at=(d,side)=>({x:side ? lane(sections[d/2],side) : sections[d/2].x,d});
  const bank=plan.rooms[1].side;
  plan.relics=[at(stations[1],bank),at(stations.at(-2),-bank)];
  plan.ropes=[{x:-3,d:6},at(stations[Math.floor(packs.length/2)],-bank),at(end+10)];
  plan.spawns=packs.flatMap((pack,i)=>{
    const wave=pack.slice();
    if (i<packs.length-1 && (i+index)%3<Math.min(extra,3)) wave.push(escort[i%escort.length]);
    if (i<packs.length-1 && extra>=4 && i%4<=extra-4) wave.push(escort[(i+1)%escort.length]);
    return wave.map((type,j)=>{
      const side=(j%2 ? -1 : 1)*(i%2 ? -1 : 1);
      const d=stations[i+1];
      // Leave both ritual circles and the centre ladder clear.
      const point=type===base.guardian ? at(d) : at(d+(j>=2 ? 6 : -6),side);
      return {...point,type,room:i+1};
    });
  });
  return plan;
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
  const s={x:mix("x"),width:mix("width"),y:mix("y"),height:mix("height")};
  if (a.leftRock!=null && (b.leftRock!=null || t===i)) {
    s.leftRock=t===i ? a.leftRock : mix("leftRock");
    s.rightRock=t===i ? a.rightRock : mix("rightRock");
  }
  return s;
}

export function caveAt(world, point) {
  if (!world.caves?.length || point.x < world.origin.x+700) return null;
  return world.caves.find(site => Math.abs(point.x-site.x)<75) || null;
}

export function cavePoint(site, point) {
  return {x:site.x+point.x, z:site.z-point.d};
}

export function insideCave(site, p, margin=0) {
  const x=p.x-site.x, d=site.z-p.z;
  if (d<margin || d>site.plan.length-margin) return false;
  const s=caveSection(site.plan,d);
  return Math.abs(x-s.x)<s.width-margin &&
    (s.leftRock==null || x<s.leftRock-margin || x>s.rightRock+margin);
}

// Between consecutive samples the walls are straight. Check those seams
// and the endpoints, including shots passing across a fork at constant d.
export function caveObstructed(site, a, b, margin=0) {
  const near=a.z>=b.z ? a : b;
  const far=near===a ? b : a;
  const from=site.z-near.z, to=site.z-far.z;
  const slope=to===from ? 0 : (far.x-near.x)/(to-from);
  let bank=0;
  function blocked(x,s) {
    if (Math.abs(x-s.x)>=s.width-margin) return true;
    if (s.leftRock==null) {
      bank=0;
      return false;
    }
    const side=x<s.leftRock-margin ? -1 : x>s.rightRock+margin ? 1 : 0;
    if (!side || (bank && side!==bank)) return true;
    bank=side;
    return false;
  }
  const {plan}=site;
  if (from<margin || to>plan.length-margin || blocked(near.x-site.x,caveSection(plan,from))) return true;
  for (let i=Math.floor(from/2)+1;i*2<to;i++) {
    if (blocked(near.x-site.x+slope*(i*2-from),plan.sections[i])) return true;
  }
  return blocked(far.x-site.x,caveSection(plan,to));
}

export function constrainCave(site, point, radius) {
  const {plan}=site;
  const d=clamp(site.z-point.z,radius,plan.length-radius);
  const s=caveSection(plan,d);
  let x=clamp(point.x-site.x,s.x-s.width+radius,s.x+s.width-radius);
  if (s.leftRock!=null && x>s.leftRock-radius && x<s.rightRock+radius) {
    x=x<(s.leftRock+s.rightRock)/2 ? s.leftRock-radius : s.rightRock+radius;
  }
  point.x=site.x+x;
  point.z=site.z-d;
}

// Look around blind bends in either direction. Keep the player's bank until
// the fork rejoins, so the guide doesn't switch sides behind a rock wall.
export function caveObjective(site, player, guardian) {
  const {plan,mask}=site;
  const index=plan.relics.findIndex((_,i)=>!(mask & (1<<i)));
  const goal=index>=0 ? cavePoint(site,plan.relics[index]) : guardian?.position || cavePoint(site,plan.ropes[2]);
  const label=index>=0 ? plan.relic : guardian ? plan.boss : "Ascent";
  if (!caveObstructed(site,player,goal,.86)) return {goal,label};

  const d=site.z-player.z, target=site.z-goal.z;
  const here=caveSection(plan,d);
  const bank=here.leftRock==null ? 0 : player.x-site.x<here.leftRock ? -1 : 1;
  let step;
  for (let range=12;range>=1.5;range/=2) {
    const ahead=d+clamp(target-d,-range,range);
    const s=caveSection(plan,ahead);
    const fork=plan.divides.find(r=>ahead>=r.start-4 && ahead<=r.end+4);
    const x=fork ? lane(s,bank || fork.side) : s.x;
    step=cavePoint(site,{x,d:ahead});
    if (!caveObstructed(site,player,step,.85)) break;
  }
  return {goal:step,label};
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
  for (const {start,end} of site.plan.divides) {
    ctx.beginPath();
    for (let d=start;d<=end;d+=2) {
      const p=at({x:sections[d/2].leftRock,d});
      ctx.lineTo(p.x,p.y);
    }
    for (let d=end;d>=start;d-=2) {
      const p=at({x:sections[d/2].rightRock,d});
      ctx.lineTo(p.x,p.y);
    }
    ctx.closePath();
    ctx.fillStyle="#102231"; ctx.fill(); ctx.stroke();
  }
  for (const p of site.plan.ropes) dot(at(p),3.5,"#8affbd");
  site.plan.relics.forEach((p,i)=>{ if (!(site.mask & (1<<i))) dot(at(p),4,"#ffdb70"); });
  for (const enemy of enemies) if (!enemy.dead && enemy.delveId===site.plan.id) {
    dot(project(enemy.position),enemy.type===site.plan.guardian ? 4.5 : 2.7,"#ff756a");
  }
}
