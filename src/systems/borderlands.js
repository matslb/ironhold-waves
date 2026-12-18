import { seededRandom } from "../core/math.js";
import { WILDS_HOME_SPACING, WILDS_AREA_RADIUS, WILDS_AREA_CAP } from "../config/gameplay.js";

// Valley coordinates. Each destination is the open court in front of its
// landmark. Navigation, the survey and personal treasure share that point.
export const borderBiomes = [
  { id:"copper", name:"Copperbreak", x:408, z:3, rx:152, rz:161, soil:0xc16c45, ink:"#985136",
    foliage:[0x983627,0xeb752d], grass:[0xe9ac52,0x9e492e], guards:["sunScorpion","banditArcher"] },
  { id:"glass", name:"Glasswater", x:-408, z:-8, rx:140, rz:178, soil:0x3e9795, ink:"#267b83",
    foliage:[0x184e67,0x48c8bc], grass:[0x80dad1,0x286d89], guards:["bellDiver","wisp"] },
  { id:"heath", name:"Moonveil Heath", x:5, z:-405, rx:128, rz:123, soil:0x756691, ink:"#625384",
    foliage:[0x423f72,0xb296d6], grass:[0xc690dd,0x625183], guards:["frostHart","bonewarden"] },
  { id:"rowan", name:"Rowan Downs", x:-15, z:407, rx:151, rz:121, soil:0xb79a40, ink:"#967632",
    foliage:[0xac3824,0xffac29], grass:[0xf3ce63,0x947030], guards:["briarBeast","barbarian"] }
];

function site(region, id, name, relic, x, z, form, guards = region.guards) {
  return { id, name, relic, x, z, form, guards, region:region.name, set:region.id };
}
const [east,west,north,south] = borderBiomes;
const passes = {id:"passes",name:"High passes"};
export const landmarks = [
  site(east,"derrick","Redrock Lift","Copper pulley",316,6,"crane"),
  site(east,"smelter","Cinderhall","Smith’s seal",407,3,"forge"),
  site(east,"sundial","Brass Meridian","Gnomon",421,-89,"dial"),
  site(east,"oreyard","Oxide Yard","Crown ingot",396,78,"cart"),
  site(west,"hollow","Glasswater Arch","River glass",-324,-2,"arch"),
  site(west,"tidewheel","Pearl Wheel","Pearl spindle",-412,-8,"wheel"),
  site(west,"sounder","Sounding Bell","Sapphire clapper",-409,-140,"bell"),
  site(west,"drift","Driftglass Pit","Cut amethyst",-421,95,"crane"),
  site(north,"orrery","Nightwatch","Star lens",-23,-310,"dial"),
  site(north,"moonbow","Moonbow","Moonstone",-82,-390,"arch"),
  site(north,"vespers","Vesper Chimes","Silver tongue",86,-374,"bell"),
  site(south,"honey","Queen’s Apiary","Amber queen",-81,381,"hives"),
  site(south,"windrose","Harvest Mill","Gilded sickle",0,404,"mill"),
  site(south,"gathering","Cider Green","Rowan cup",109,380,"cart"),
  site(passes,"amberArch","Sunfall Gate","Sun glass",-346,-262,"arch",["sandViper","sunScorpion"]),
  site(passes,"thornbell","Blackthorn Belfry","Thorn crown",191,-386,"bell",["spider","briarBeast"]),
  site(passes,"reedmill","Reedwind Mill","Reed whistle",-205,352,"mill",["bogLurker","wisp"]),
  site(passes,"frostforge","Rime Kiln","Tempered scale",368,184,"forge",["bonewarden","frostHart"])
];

export const landmarkTreasures = landmarks.map(court =>
  ({id:court.id, name:court.relic, set:court.set, value:8, court}));

export function reservedCourt(x,z) {
  if (Math.abs(x)<280 && Math.abs(z)<270) return false;
  return landmarks.some(p=>{
    const dx=p.x-x, dz=p.z-z;
    if (Math.abs(dx)>27 || Math.abs(dz)>27) return false;
    if (dx*dx+dz*dz<11**2) return true;
    const r=Math.hypot(p.x,p.z), along=(dx*p.x+dz*p.z)/r;
    return along>0 && along<26 && Math.abs(dx*p.z-dz*p.x)<r*3.6;
  });
}

// Scuff two winding tracks into the river terraces. Keep the centre of each
// clear so the next silhouette is visible across the valley floor.
export function trackDistance(x,z) {
  const s = Math.abs(x);
  if (s<268 || s>424 || Math.abs(z)>26) return Infinity;
  const bend = x>0 ? 6 + 6*Math.sin((s-316)*.059) : -5 + 4*Math.cos((s-324)*.036);
  return Math.hypot(z-bend,Math.max(0,283-s,s-414));
}

// Two sentries cover the wide river courts. On the high passes one
// complements each nearby quest patrol. Alternate the single sentries
// so a seed cannot give the whole region just one enemy type.
export function borderPatrols({seed,origin,radius,wilds},clear,ground) {
  const random=seededRandom(seed+":borderlands");
  const homes=wilds.seedPoints.map(p=>({x:p.x-origin.x,z:p.z-origin.z}));
  const patrols=[], next=new Map();
  for (const site of landmarks) {
    const pair=site.set==="glass" || site.set==="copper";
    const phase=Math.atan2(-site.z,-site.x);
    const first=next.get(site.set) ?? (random()<.5 ? 0 : 1);
    next.set(site.set,1-first);
    for (let i=0;i<(pair?2:1);i++) {
      let best, score=Infinity;
      for (let j=0;j<120;j++) {
        const a=phase+(i?-1:1)*(.7+1.65*Math.sin(j*2.4));
        const r=13+j*.105, x=site.x+Math.cos(a)*r, z=site.z+Math.sin(a)*r;
        if (Math.hypot(x,z)>radius-10 || !clear(x,z)) continue;
        let nearby=0;
        if (homes.some(p=>{
          const d2=(x-p.x)**2+(z-p.z)**2;
          return d2<WILDS_HOME_SPACING**2 || (d2<WILDS_AREA_RADIUS**2 && ++nearby>=WILDS_AREA_CAP);
        })) continue;
        const slope=Math.hypot(ground(x+1,z)-ground(x-1,z),ground(x,z+1)-ground(x,z-1));
        const cost=Math.max(0,slope-.85)+j*.005;
        if (cost<score) {
          best={x,z,type:site.guards[(first+i)%2]};
          score=cost;
        }
        if (slope<.85) break;
      }
      if (best) {
        homes.push(best);
        patrols.push(best);
      }
    }
  }
  return patrols;
}
