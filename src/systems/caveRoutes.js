// A route point marks an encounter, not necessarily a room. Short gaps
// let neighbouring spaces flow together. Long gaps can carry several turns.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function ease(t) {
  t=clamp(t,0,1);
  return t*t*(3-2*t);
}

const reaches={entry:24, vault:21, gallery:38, rift:31, basin:28, split:32, terrace:23, grotto:26, court:36};
const alternatives={
  vault:["terrace","basin"], basin:["vault","grotto"], terrace:["basin","vault"],
  grotto:["gallery","terrace"], rift:["gallery","rift"], gallery:["rift","gallery"]
};

function traceRoute(plan,escort) {
  const {variant,index,size,route,packs}=plan;
  let extraRun=0;
  const points=route.map(([d,x,kind,climb],i)=>{
    if (variant===1) {
      x=Math.round(-x*.74);
      d+=4*(i+1);
    } else if (variant===2) {
      x=(i%2 ? -1 : 1)*(13+Math.round(Math.abs(x)*.36));
      if (i && d-route[i-1][0]<46) extraRun+=46-(d-route[i-1][0]);
      d+=extraRun+6;
    }
    // Keep both ritual circles in generously sized spaces.
    if (variant && alternatives[kind]) {
      kind=kind==="grotto" && (i===0 || i===route.length-2) ? "vault" : alternatives[kind][variant-1];
    }
    return {x,d,kind,climb};
  });
  points.unshift({x:0,d:0,kind:"entry"});
  // Extra players open new stretches of cave and their own encounters.
  for (let i=0;i<Math.min(3,size-1);i++) {
    const j=Math.min(2+2*i,points.length-2), before=points[j-1], after=points[j];
    const gap=[46,66,52][(index+variant+i)%3];
    const kind=["rift","gallery","split"][(i+variant)%3];
    for (let k=j;k<points.length;k++) points[k].d+=gap;
    const x=Math.round((before.x+after.x)/2)+(i%2 ? 10 : -10);
    points.splice(j,0,{x,d:before.d+gap,kind,climb:gap>60 ? 28 : 0});
    packs.splice(j-1,0,[escort[i%escort.length],escort[(i+1)%escort.length]]);
  }
  return points.map((p,i)=>({...p,reach:reaches[p.kind],side:(i+variant+index)%2 ? -1 : 1}));
}

// Footprints are asymmetric. Carve the banks separately so a grotto can
// branch sideways, a terrace opens on a bend and a rift stays tall and thin.
function carve(room,d,widen,motif) {
  const t=(d-room.d)/room.reach;
  const round=ease(1-t*t), flat=ease((1-Math.abs(t))/.48);
  let width, offset=0, height;
  switch (room.kind) {
    case "entry": width=12*flat; height=15*flat; break;
    case "rift": width=6*round; height=31*flat; break;
    case "gallery": width=(10+2*Math.sin(t*5))*flat; height=14*flat; break;
    case "vault": width=19*flat; height=27*round; break;
    case "basin": width=25*round; height=17*round; offset=5*t*round; break;
    case "terrace":
      width=17*flat; height=20*flat; offset=8*flat*ease(1+t*2); break;
    case "grotto": {
      const alcove=ease(1-((t+.2)*1.6)**2);
      width=13*flat+8*alcove; height=20*round; offset=9*alcove-6*ease((t-.1)*3)*flat;
      break;
    }
    case "split": width=15*flat; height=19*round; break;
    case "court": {
      // Leave the full trial circle level and unobstructed. The Mint has
      // square corners, the ship a tapering hull and the Spire a star apse.
      const mouth=ease((1-Math.abs(t))/.48);
      height=28*round;
      width=22*mouth;
      if (motif==="coin") width=23*ease((1-Math.abs(t))/.32);
      if (motif==="bloom") {
        width=(24+3*Math.cos(t*10))*mouth;
        offset=5*Math.sin(t*7)*mouth;
      }
      if (motif==="kiln") width=28*ease(1-t*t*1.45);
      if (motif==="tide") width=(21-9*t)*mouth;
      if (motif==="star") width=(21+6*Math.abs(Math.cos(8*t)))*mouth;
      break;
    }
  }
  width+=widen*flat;
  return {width,height,offset:offset*room.side};
}

function passage(plan,d,i) {
  const {rooms,variant,index,widen}=plan;
  const a=rooms[i], b=rooms[i+1];
  const from=a.d || 12, to=b.d-(b.kind==="court" ? 22 : 0);
  const span=to-from, t=clamp((d-from)/span,0,1);
  const phase=index*1.7+i*2.4+variant;
  const swing=Math.sin(t*Math.PI)**2;
  const twist=Math.sin(t*2*Math.PI+phase);
  const turn=variant===1 ? .08 : variant===2 ? .2 : .15;
  const axis=a.x+(b.x-a.x)*ease(t)+a.side*span*turn*swing*(.74+twist*.84);
  const broad=ease(.5+.58*Math.sin(d*.122+index*1.7+variant));
  let width=3.8+broad*(variant===1 ? 7 : 5)+widen*.22;
  let height=10.8+broad*3, left=width, right=width;
  // Union adjacent footprints with the tunnel instead of resetting the
  // passage to a standard neck between every two packs.
  for (const room of [a,b]) {
    const shape=carve(room,d,room.kind==="entry" ? 0 : widen,plan.motif);
    left=Math.max(left,shape.width-shape.offset);
    right=Math.max(right,shape.width+shape.offset);
    height=Math.max(height,shape.height);
  }
  width=(left+right)*.5;
  const x=axis+(right-left)*.5;
  return {x,width:width+.32*Math.sin(d*.44+index),height:height+.9*Math.cos(d*.21)};
}

// Carve two winding passages around a long seam of bedrock. The rock
// tapers to a point at each end so either bank can be used both ways.
function fork(plan,i) {
  const {rooms,sections,divides}=plan;
  const room=rooms[i], d=room.d;
  const start=d-2*Math.min(15,Math.floor((d-rooms[i-1].d)*.19));
  const end=d+2*Math.min(14,Math.floor((rooms[i+1].d-d)*.19));
  divides.push({start,end,side:room.side});
  for (let z=start-10;z<=end+10;z+=2) {
    const s=sections[z/2];
    const t=clamp((z-start)/(end-start),0,1);
    const ridge=z===end ? 0 : Math.sin(t*Math.PI);
    const offset=room.side*(1.8*Math.cos(t*Math.PI)+1.5*Math.sin(t*Math.PI*2));
    const half=ridge*(5+2*Math.sin(t*5+room.side));
    const apron=ease(1-Math.max(0,start-z,z-end)/10);
    s.width=Math.max(s.width,(10+half+Math.abs(offset)+plan.widen*.6)*apron);
    if (z<start || z>end) continue;
    s.leftRock=s.x+offset-half;
    s.rightRock=s.x+offset+half;
  }
}

// Integrate grades independently of encounter spacing. Only the downhill
// intervals are scaled to recover the site's exact drop after the climbs.
function grade(plan) {
  const {rooms,sections,end,depth}=plan;
  const climbs=rooms.filter(r=>r.climb).map(r=>r.d-r.climb);
  const slopes=[];
  let up=0, down=0;
  for (let i=1;i<sections.length;i++) {
    const d=i*2-1;
    const near=Math.min(...rooms.map(r=>Math.abs(r.d-d)));
    let rate=(.65+.35*ease((near-4)/11))*(1+.21*Math.sin(d*.15+plan.index));
    for (const c of climbs) {
      const blend=ease((13-Math.abs(d-c))/7);
      rate+=(-.43-rate)*blend;
    }
    if (d<12 || d>end-18 || Math.abs(d-rooms[1].d)<5 || Math.abs(d-rooms.at(-2).d)<5) rate=0;
    slopes.push(rate);
    if (rate<0) up-=rate;
    else down+=rate;
  }
  let y=sections[0].y=-12;
  slopes.forEach((rate,i)=>{
    y-=rate<0 ? rate*2 : rate*(depth+up*2)/down;
    sections[i+1].y=i*2>=end-18 ? -12-depth : y;
  });
}

export function carveRoute(plan,escort) {
  const rooms=traceRoute(plan,escort);
  plan.rooms=rooms;
  plan.stations=rooms.map(r=>r.d);
  plan.end=rooms.at(-1).d;
  plan.length=plan.end+20;
  plan.sections=[];
  plan.divides=[];
  let i=0;
  for (let d=0;d<=plan.length;d+=2) {
    while (i<rooms.length-2 && d>rooms[i+1].d) i++;
    // The first twelve metres belong to the lobby, before the party locks.
    plan.sections.push(d<=12 ? {x:0,width:12,height:15} : passage(plan,d,i));
  }
  // Ease sudden changes of bank across neighbouring samples, especially
  // where a wide side chamber meets a switchback.
  const raw=plan.sections;
  plan.sections=raw.map((s,i)=>{
    if (i<=6 || i>=raw.length-2) return s;
    const blend=k=>(raw[i-2][k]+4*raw[i-1][k]+6*s[k]+4*raw[i+1][k]+raw[i+2][k])/16;
    return {x:blend("x"),width:blend("width"),height:blend("height")};
  });
  for (const [i,r] of rooms.entries()) if (r.kind==="split") fork(plan,i);
  grade(plan);
  for (const r of rooms) r.x=plan.sections[r.d/2].x;
}
