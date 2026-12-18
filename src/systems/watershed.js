import { townSite } from "./townSites.js";
import { valleyRadius } from "./windTrails.js";
// All coordinates are in valley space. Each channel runs east to west,
// with short straight reaches where the roads meet the bridge abutments.
export const rivers = [
  { name:"Kingswater", bends:[
    [-490,24],[-437,56],[-380,34],[-315,58],[-253,26],[-207,46],[-181,43],[-160,43],[-134,34],
    [-97,58],[-75,58],[-49,64],[-25,48],[-10,56],[10,56],[38,43],[68,61],
    [83,56],[106,56],[145,96],[176,94],[194,94],[211,94],[226,94],[265,106],[300,97],[318,76],[380,42],[424,65],[490,30]
  ] },
  { name:"Reedwater", bends:[
    [-490,-62],[-418,-99],[-380,-78],[-307,-52],[-256,-61],[-212,-28],[-188,-23],[-168,-38],[-144,-38],
    [-105,-25],[-70,-35],[-46,-43],[-31,-40],[-11,-40],[5,-52],[19,-41],[37,-41],
    [46,-22],[60,-22],[89,-12],[117,-31],[151,-16],[173,-12],[189,-27],[209,-27],
    [241,-54],[279,-26],[315,-37],[380,-20],[435,-60],[490,-36]
  ] }
];
export const bridges = [
  [-170,43,"Fen crossing"],[-86,58,"Heather bridge"],[0,56,"King’s bridge","Crownford"],
  [94,56,"Pennant bridge","Crownring"],[201,94,"Glacier span"],
  [-155,-38,"Salt road"],[-21,-40,"Dune bridge"],[28,-41,"Meadow bridge"],
  [52,-22,"Mill crossing"],[199,-27,"Thorn bridge"]
].map(([x,z,name,city])=>({x,z,name,city}));

const ease = (a,b,t) => {
  t = Math.max(0,Math.min(1,(t-a)/(b-a)));
  return t*t*(3-2*t);
};
export function channel(river,x) {
  const bends=river.bends;
  for (let i=1;i<bends.length;i++) {
    const [end,z]=bends[i];
    if (x>end) continue;
    const [start,prev]=bends[i-1];
    return prev + (z-prev)*ease(start,end,x);
  }
  return bends.at(-1)[1];
}
export const waterline = x => x*.009 - 1.65;
export const bankDistance = (x,z) => Math.min(Math.abs(channel(rivers[0],x)-z),Math.abs(channel(rivers[1],x)-z));
export const bridgeAt = (x,z,pad=0) => bridges.find(b=>Math.abs(x-b.x)<3.24+pad && Math.abs(z-b.z)<=11+pad);
export const deck = (span,z) => waterline(span.x)+1.77+.72*(1-((z-span.z)/11)**2);
export function crossingSpeed(x,z,hover) {
  if (hover || bridgeAt(x,z)) return 1;
  return .38+.62*ease(4,7,bankDistance(x,z));
}

// Ribbons below the bridges still follow the stream bed. Only actors and the
// shoulder camera sample the elevated deck in place of the bed.
export function walkingHeight(x,z,ground) {
  const span=bridgeAt(x,z);
  return span ? deck(span,z) : ground(x,z);
}

// A saddle behind the mill and two high shoulders across the home valley
// split the first vista from the two cities. Higher ridges frame the passes.
export const peaks = [
  [-41,20,35,26,19],[-77,1,31,31,33],[-96,7,29,32,21],
  [-120,112,24,19,15],[-86,177,33,26,34],[-61,203,38,32,47],
  [42,23,26,21,17],[62,14,31,31,33],[79,18,30,27,26],[108,7,33,31,29],
  [109,105,23,23,16],[137,118,20,19,22],[179,181,37,31,46],[201,202,29,34,67],
  [232,187,34,32,42],[273,132,28,42,52],[260,90,20,27,38],
  [78,-106,32,36,27],[47,-108,28,41,34],[14,-87,36,28,18],
  [-62,-144,31,28,26],[-22,-166,32,39,40],[-128,-191,42,31,37],
  [183,-153,32,41,40],[140,-206,46,34,55],[-260,17,41,67,35],
  [-278,144,32,46,39],[64,264,63,43,43],[-4,293,61,46,59],[53,136,29,34,22],[-14,106,24,32,17],[166,70,26,24,23],[-218,226,49,46,38],
  // Sandstone gorge, stargazers’ ridge, a hollow by the old tree and an ice pass.
  [-45,-230,45,57,42],[-113,-291,50,58,64],[-241,-255,44,54,38],[-239,-335,58,53,68],
  [58,-306,86,65,71],[146,-328,45,66,48],[278,-227,50,60,63],[267,-154,31,38,30],
  [-89,310,49,60,53],[-257,339,47,44,59],[-313,194,35,41,41],[-345,85,65,47,29],
  [45,338,64,53,72],[174,246,43,53,52],[249,275,51,48,66],[261,342,42,49,52],
  [-30,-394,57,80,78],[132,-419,78,74,85],[-78,439,86,64,102],[71,433,83,54,64],
  [383,134,59,63,51],[373,-123,53,64,53],[-374,-206,59,75,60],[-316,-142,66,70,49]
];

// Break up the circular contour of each summit into a long spine with
// cross-cut shelves. Keep the original footprint and soften the join at
// the valley floor so the river and road grading passes still own the toes.
export function ridgeProfile(x,z,[px,pz,rx,rz,h]) {
  const dx=(x-px)/rx, dz=(z-pz)/rz;
  const r=Math.hypot(dx,dz);
  if (r>=1) return 0;
  const a=px*.37+pz*.51, c=Math.cos(a), s=Math.sin(a);
  const along=dx*c+dz*s, across=dz*c-dx*s;
  const fold=across+.16*along+.085*Math.sin(9*along)*r;
  const flank=Math.max(Math.abs(along)*.67,Math.abs(fold)*1.12);
  const crest=.34*r+.66*flank;
  const bed=1-ease(.045,.99,crest);
  const ledges=bed+.045*Math.sin(bed*6*Math.PI)*Math.sin(Math.PI*bed);
  const face=1-.14*Math.abs(Math.sin(7*along+3*fold))-.09*Math.abs(fold);
  return h*ledges*face*(1-ease(.56,1,r));
}

export function sculptValley(ground,world,villages,lakes,marks) {
  // Keep the generated lots, lake shores and sanctuary plazas level. This
  // pass runs once, before the elevation buffer is frozen for rendering.
  const pads = [...villages.map(v=>[v.x,v.z,25]), ...lakes.map(l=>[l.x,l.z,Math.max(l.rx,l.rz)+3]),
    ...marks.map(m=>[m.x,m.z,m.gates ? 17 : 7]),[0,0,15],[72,102,18],[-98,-115,17],[-223,189,15]];
  const ford=townSite("crownford",14,135), ring=townSite("crownring",161,51);
  const columns = new Map();
  for (let i=0;i<ground.count;i++) {
    const x=ground.getX(i), z=-ground.getY(i);
    let profile=columns.get(x);
    if (!profile) {
      profile={channels:rivers.map(r=>channel(r,x)), hills:peaks.filter(p=>Math.abs(p[0]-x)<p[2])};
      columns.set(x,profile);
    }
    const gap=Math.min(...profile.channels.map(y=>Math.abs(z-y)));
    let relief=0;
    for (const hill of profile.hills) relief=Math.max(relief,ridgeProfile(x,z,hill));
    // A walkable rise across the road, steepening on the far shoulders.
    const crest=9.8*(1-ease(6,42,Math.abs(x+1))) * (1-ease(0,22,Math.abs(z-33)));
    const rolling=2.55*Math.sin(x*.067+z*.036)*Math.cos(z*.074-x*.031);
    let mask=1;
    for (const [px,pz,r] of pads) {
      if (Math.abs(x-px)>r+12 || Math.abs(z-pz)>r+12) continue;
      mask=Math.min(mask,ease(r,r+12,Math.hypot(x-px,z-pz)));
    }
    mask*=ease(0,12,Math.max(Math.abs(x-ford.x)-42,Math.abs(z-ford.z)-42));
    mask*=ease(0,10,Math.max(Math.abs(x-ring.x)-34,Math.abs(z-ring.z)-32));
    const base=ground.getZ(i);
    let y=base + mask*(relief+crest+rolling*ease(25,58,Math.hypot(x,z)));
    if (gap<26) {
      const water=waterline(x);
      const bed=water-1.26+2.95*ease(2.4,8.8,gap);
      const reach=1-ease(11.5,26,gap);
      // Preserve town grades and beacon plazas beyond the river lip.
      y+=(bed-y)*reach*(1-ease(9,16,gap)*(1-mask));
    }
    ground.setZ(i,y);
  }
}

export function drawRivers(ctx,scale,project) {
  ctx.save();
  for (const river of rivers) {
    ctx.beginPath();
    for (let x=-valleyRadius;x<=valleyRadius;x+=3) {
      const p=project(x,channel(river,x));
      if (x===-valleyRadius) ctx.moveTo(p.x,p.y); else ctx.lineTo(p.x,p.y);
    }
    ctx.lineWidth=scale*12;
    ctx.strokeStyle="#52bdd1";
    ctx.stroke();
    ctx.lineWidth=scale*6;
    ctx.strokeStyle="#28658b";
    ctx.stroke();
  }
  for (const [x,z,,,h] of peaks) {
    if (h<21) continue;
    const p=project(x,z);
    ctx.lineWidth=.8;
    ctx.strokeStyle="#aecbbb";
    ctx.beginPath();
    ctx.moveTo(p.x-2.7,p.y+1.2);
    ctx.lineTo(p.x,p.y-2.6);
    ctx.lineTo(p.x+2.5,p.y+1.2);
    ctx.stroke();
  }
  ctx.restore();
}
