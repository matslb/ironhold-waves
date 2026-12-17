import {
  BELLWATER_DUNGEON_ID, BELLWATER_DUNGEON_NAME, BELLWATER_DUNGEON_CLEAR_XP,
  SILTWELL_DUNGEON_ID, SILTWELL_DUNGEON_NAME, SILTWELL_DUNGEON_CLEAR_XP
} from "../config/gameplay.js";

// Each plan faces north. Stand in its arch looking in, and the negative X
// side is on your left (east). Coordinates below are metres from that arch.
function hall(site, draw) {
  const walls = [], arches = [];
  const { width, depth } = site, edge = width / 2;
  function wall(acrossX, fixed, start, end, gaps) {
    const solid = stop => {
      if (stop > start) walls.push(acrossX
        ? { x:(stop+start)/2, z:fixed, w:stop-start, d:1 }
        : { z:(stop+start)/2, x:fixed, d:stop-start, w:1 });
    };
    for (const [centre, width=5, sealed=false] of gaps) {
      solid(centre - width/2);
      if (!sealed) arches.push({x:acrossX ? centre : fixed, z:acrossX ? fixed : centre, width, acrossX});
      start = centre + width/2;
    }
    solid(end);
  }
  const cross = (z, start, end, ...gaps) => wall(true,z,start,end,gaps);
  const along = (x, start, end, ...gaps) => wall(false,x,start,end,gaps);
  cross(0,-edge-.5,edge+.5,[0,6]);
  cross(-depth,-edge-.5,edge+.5);
  for (const side of [-edge,edge]) along(side,-depth+.5,-.5);
  draw(cross,along);
  return {...site,walls,arches};
}

export const delves = [
  hall({
    id:BELLWATER_DUNGEON_ID, name:BELLWATER_DUNGEON_NAME, shortName:"Underworks", theme:"tide", tier:1,
    biome:"city", x:81, z:143, width:36, depth:38, keeper:"Bellwater Scout",
    clearXp:BELLWATER_DUNGEON_CLEAR_XP, firstClearBoon:{health:3,guard:3,mana:3},
    approach:[[95,120],[83,128]], hint:"Turn both sluice wheels to drain the vault.",
    runes:[{x:-14,z:-14,name:"East sluice"},{x:14,z:-6,name:"West sluice"}],
    gate:{x:0,z:-29,w:5,d:1}, chest:{x:0,z:-34}, altar:{x:0,z:-25},
    enemies:[["barbarian",1,-8],["bogLurker",-12,-7],["barbarian",12,-14],
      ["bellDiver",-3,-22],["barbarian",1,-22]],
    reinforcements:[["banditArcher",4,-26],["bogLurker",14,-17],["barbarian",-14,-10]]
  }, (cross,along)=>{
    // Twin bypass channels rejoin under the bell.
    for (const side of [-7,7]) along(side,-19,-.5,[-6]);
    cross(-19,-6.5,6.5,[0,6]);
    cross(-29,-17.5,17.5,[0,5,true]);
  }),
  hall({
    id:SILTWELL_DUNGEON_ID, name:SILTWELL_DUNGEON_NAME, shortName:"Siltwell", theme:"sun", tier:2,
    biome:"desert", x:-193, z:-110, width:42, depth:40, keeper:"Ilyas",
    clearXp:SILTWELL_DUNGEON_CLEAR_XP, firstClearBoon:{health:4,guard:2,mana:2},
    approach:[[-166,-129],[-185,-125]], hint:"Follow the sun. Light dawn before dusk.",
    runes:[{x:-16,z:-34,name:"Dawn"},{x:17,z:-20,name:"Dusk"}],
    gate:{x:15,z:-12,w:5,d:1}, chest:{x:15,z:-6}, altar:{x:1,z:-36},
    enemies:[["spider",-10,-5],["sunScorpion",2,-19],["spider",-14,-25],
      ["sandViper",12,-18],["spider",11,-34],["sunScorpion",-3,-32]],
    reinforcements:[["sandViper",-6,-36],["barbarian",5,-20],["spider",15,-16]]
  }, (cross,along)=>{
    // A sunken side treasury by the door. The long way around leads back to it.
    along(9,-12,-.5);
    cross(-12,-20.5,20.5,[-14],[0],[15,5,true]);
    along(-8,-29,-12.5,[-21]);
    cross(-27,-7.5,20.5,[13,6]);
  }),
  hall({
    id:"rimehornSanctum", name:"Rimehorn Sanctum", shortName:"Rimehorn", theme:"frost", tier:3,
    biome:"mountain", x:274, z:211, width:44, depth:44,
    clearXp:115, firstClearBoon:{health:4,guard:4,mana:4},
    approach:[[260,171],[276,189],[274,201]], hint:"Light both braziers within 18 seconds.",
    runes:[{x:-17,z:-7,name:"East brazier"},{x:17,z:-29,name:"West brazier"}],
    gate:{x:0,z:-35,w:6,d:1}, chest:{x:0,z:-40}, altar:{x:-12,z:-30},
    enemies:[["bonewarden",7,-6],["wisp",-15,-14],["frostHart",0,-18],
      ["bonewarden",16,-15],["frostHart",-10,-25],["wisp",6,-30]],
    reinforcements:[["bonewarden",2,-15],["wisp",-15,-26],["barbarian",17,-19]]
  }, (cross,along)=>{
    // The two ice galleries are linked by a diagonal sprint through the nave.
    along(-10,-22,-.5,[-16]);
    along(10,-35,-11,[-17]);
    cross(-11,-9.5,21.5,[-3],[16]);
    cross(-23,-21.5,9.5,[-14],[3]);
    cross(-35,-21.5,21.5,[0,6,true]);
  })
];

// The host chooses the formation when a hall refills. Claiming an altar
// never changes a fight already in progress. Only cleared halls get harder.
export function rematchRank(plan, clears) {
  if (!clears[plan.id]) return 0;
  return Math.min(plan.reinforcements.length, delves.filter(d => clears[d.id]).length);
}

export function inTreasury(plan,position) {
  if (!position) return false;
  const x = plan.x-position.x, z = plan.z-position.z;
  if (Math.abs(x) >= plan.width/2 || z >= 0 || z <= -plan.depth) return false;
  return plan.theme === "sun" ? x > 9 && z > plan.gate.z : z < plan.gate.z;
}

export function reservedForDelve(x,z,pad=4) {
  return delves.some(s => Math.abs(x-s.x) < s.width/2+pad && z >= s.z-pad-4 && z <= s.z+s.depth+pad);
}

// Cut the foundations into the same triangles sampled for walking and
// roads. Keep a level apron and feather the banks into the natural slope.
export function gradeDelves(pos, size, segments) {
  const stride = segments+1;
  const index = m => Math.round((m/size+.5)*segments);
  for (const s of delves) {
    const y = pos.getZ(index(s.z)*stride+index(s.x));
    for (let j=index(s.z-21);j<=index(s.z+s.depth+21);j++) {
      for (let i=index(s.x-s.width/2-21);i<=index(s.x+s.width/2+21);i++) {
        const k = j*stride+i;
        const edge = Math.max(Math.abs(pos.getX(k)-s.x)-s.width/2,
          Math.abs(-pos.getY(k)-s.z-s.depth/2)-s.depth/2);
        if (edge >= 20) continue;
        const t = Math.max(0,(edge-4)/16);
        pos.setZ(k,y+(pos.getZ(k)-y)*t*t*(3-2*t));
      }
    }
  }
}

export function touchSeal(site,index) {
  const {plan} = site;
  if (site.mask & (1<<index)) return false;
  if (plan.theme === "sun" && index === 1 && !site.mask) return false;
  site.mask |= 1<<index;
  site.seconds = plan.theme === "frost" && site.mask !== 3 ? 18 : 0;
  return true;
}

export function tickSeal(site,dt) {
  if (site.seconds <= 0 || site.mask === 3) return;
  site.seconds = Math.max(0,site.seconds-dt);
  if (!site.seconds) site.mask = 0;
}

// World-space rectangular wall segments. Test the whole flight, not just
// endpoints, so arrows cannot slip through thin walls on a slow frame.
export function crossesWall(a,b,rect,pad=0) {
  const x = a.x - rect.x, z = a.z - rect.z;
  const halfX = rect.w/2+pad, halfZ = rect.d/2+pad;
  const dx = b.x-a.x, dz = b.z-a.z;
  if (Math.abs(x+dx*.5)>halfX+Math.abs(dx*.5) || Math.abs(z+dz*.5)>halfZ+Math.abs(dz*.5)) return false;
  return Math.abs(x*dz-z*dx) <= halfX*Math.abs(dz)+halfZ*Math.abs(dx);
}

export function delveObstructed(sites,a,b,pad=0) {
  for (const site of sites) {
    if (!crossesWall(a,b,site.bounds,pad)) continue;
    if (site.mask !== 3 && crossesWall(a,b,site.gate,pad)) return true;
    for (const wall of site.walls) if (crossesWall(a,b,wall,pad)) return true;
  }
  return false;
}

// Keep the floor plan north-up like the compass. The cache stays off the
// map until the party opens it. Reveal seals as the player finds them.
export function drawDelveMap(ctx,site,project,unit,enemies) {
  const b = site.bounds, centre = project(b);
  function rect(wall,colour) {
    const p = project(wall);
    ctx.fillStyle = colour;
    ctx.fillRect(p.x-unit*wall.w/2,p.y-unit*wall.d/2,unit*wall.w,unit*wall.d);
  }
  function icon(point,colour,r,sides) {
    const p = project(point);
    ctx.beginPath();
    for (let i=0; i<sides; i++) {
      const theta = i*Math.PI*2/sides;
      ctx.lineTo(p.x+r*Math.sin(theta),p.y-r*Math.cos(theta));
    }
    ctx.closePath();
    ctx.fillStyle = colour;
    ctx.strokeStyle = "#101827";
    ctx.lineWidth = 1.5;
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = "#17202d";
  ctx.fillRect(0,0,2*centre.x,2*centre.y);
  rect(b,site.plan.theme==="sun" ? "#654337" : site.plan.theme==="frost" ? "#35466a" : "#215057");
  for (const wall of site.walls) rect(wall,"#f1d9a5");
  if (site.mask !== 3) rect(site.gate,"#fdad54");
  else if (!site.claimed) icon(site.chest,"#ffd167",5,4);
  if (!site.paid) icon(site.altar,site.remaining ? "#a3a6ae" : "#ffd167",6,5);
  site.runes.forEach((point,i)=>{
    if (site.seen & (1<<i)) icon(point,site.mask & (1<<i) ? "#8cfff1" : "#ffb858",4,4);
  });
  for (const enemy of enemies) {
    if (enemy.delveId === site.plan.id && !enemy.dead) icon(enemy.position,"#ff7862",3.2,8);
  }
}
