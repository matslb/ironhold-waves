import { landmarks } from "./borderlands.js";
import { rivers, channel, bridges, peaks } from "./watershed.js";
import { trails } from "./windTrails.js";
import { settlement } from "./settlementScale.js";
import { drawMerchantSign } from "./merchantMap.js";
import { trailAhead } from "./roadGuide.js";

// Logical pixels. Both views stay north-up and share the same playable rim.
const centre = 200, rim = 178, tau = 2 * Math.PI;
const ink = "#091b29", gold = "#ffce69", paper = "#fff0c5", mint = "#95f2db";
function view(world, player, nearby) {
  return { focus: nearby ? player : world.origin, scale: rim / (nearby ? 55 : world.radius) };
}

export function journalMapPin(u,v,world,player,nearby = true) {
  const { focus, scale } = view(world,player,nearby);
  const dx = (2*u - 1)*centre, dz = (2*v - 1)*centre;
  if (!(Math.hypot(dx,dz) <= rim)) return null;
  const x = focus.x + dx / scale, z = focus.z + dz / scale;
  return Math.hypot(x-world.origin.x,z-world.origin.z) <= world.radius ? { x,z } : null;
}

// Both the painted badge and the tap target use this projection. Nudge
// a very close shop clear of the hero's arrow and retain the live NPC target.
function shopPins(merchants, world, player, nearby) {
  const { focus, scale } = view(world, player, nearby);
  return merchants.flatMap(merchant => {
    const { point } = merchant;
    let x = (point.x - focus.x) * scale, y = (point.z - focus.z) * scale;
    if (Math.hypot(x, y) > rim) return [];
    const dx = (point.x - player.x) * scale, dy = (point.z - player.z) * scale;
    const distance = Math.hypot(dx, dy);
    if (distance < 29) {
      x += distance ? dx * (29 / distance - 1) : 0;
      y += distance ? dy * (29 / distance - 1) : -29;
    }
    const ratio = Math.min(1, (rim - 15) / Math.max(1, Math.hypot(x, y)));
    return [{ merchant, x:x * ratio, y:y * ratio }];
  });
}

export function journalMerchantAt(u, v, world, player, nearby, merchants) {
  const x = (2*u - 1)*centre, y = (2*v - 1)*centre;
  return shopPins(merchants, world, player, nearby).find(pin => Math.hypot(x - pin.x, y - pin.y) <= 17)?.merchant;
}

export function drawJournalMap(canvas, {
  world, player, yaw, waypoint, route, nearby = true, allies = [], contacts = [], merchants = [], stamps = []
}) {
  const c = canvas.getContext("2d");
  const { focus, scale } = view(world,player,nearby);
  const { origin, atlas, discovered } = world;
  const project = p => [(p.x-focus.x)*scale,(p.z-focus.z)*scale];
  const [ox,oy] = project(origin);
  const local = (x,z) => [ox + x*scale, oy + z*scale];
  const known = p => atlas.known(p.x-origin.x,p.z-origin.z);
  const inside = ([x,y], pad=0) => Math.hypot(x,y) < rim-pad;
  function paint(fill,stroke,width=1) {
    if (fill) { c.fillStyle=fill; c.fill(); }
    if (stroke) { c.lineWidth=width; c.strokeStyle=stroke; c.stroke(); }
  }
  function disk(x,y,r,...style) {
    c.beginPath(); c.arc(x,y,r,0,tau); paint(...style);
  }
  function line(points,stroke,width,fill) {
    c.beginPath();
    for (const [x,y] of points) c.lineTo(x,y);
    if (fill) c.closePath();
    paint(fill,stroke,width);
  }
  function at([x,y],draw) {
    c.save(); c.translate(x,y); draw(); c.restore();
  }

  c.save();
  c.setTransform(canvas.width/400,0,0,canvas.height/400,0,0);
  c.clearRect(0,0,400,400);
  c.translate(centre,centre);
  c.lineJoin = c.lineCap = "round";
  c.textAlign = "center"; c.textBaseline = "middle";
  disk(0,0,196,ink,"#8e7042",1.4);
  c.save();
  disk(0,0,rim,"#102537");
  c.clip();
  for (let i=-540;i<180;i+=6) line([[i,-180],[i+360,180]],"#264055",.7);
  for (let i=1;i<=3;i++) disk(0,0,i*rim/4,null,"#61889955");
  for (let i=0;i<16;i++) line([[0,0],[rim*Math.sin(i*tau/16),rim*Math.cos(i*tau/16)]],"#89abb938",.85);

  c.save();
  disk(ox,oy,world.radius*scale);
  c.clip();
  // Clip terrain, rivers and routes together. Use the atlas query rather
  // than inferring discovery from the player's current sight radius.
  c.beginPath();
  const span = Math.ceil((rim / scale + 5) / 10);
  const startX = -Math.round(ox / scale / 10), startY = -Math.round(oy / scale / 10);
  for (let j=startY-span;j<=startY+span;j++) {
    for (let i=startX-span;i<=startX+span;i++) if (atlas.known(i*10,j*10)) {
      const [x,y]=local(i*10,j*10), r=scale*8.6;
      c.moveTo(x+r,y); c.arc(x,y,r,0,tau);
    }
  }
  c.clip();
  c.fillStyle="#27655b"; c.fillRect(-rim,-rim,2*rim,2*rim);
  const colours = { desert:"#94643c", mountain:"#496780", swamp:"#1a5156", briar:"#395a44" };
  for (const b of world.biomes) {
    if (!b.ink && !colours[b.id]) continue;
    c.beginPath();
    c.ellipse(...local(b.x,b.z),b.rx*scale,b.rz*scale,b.rotation||0,0,tau);
    paint(b.ink || colours[b.id]);
  }
  if (nearby) {
    // Etched grass and tiny survey crosses sit underneath every road.
    for (let i=startX-span;i<=startX+span;i++) {
      for (let j=startY-span;j<=startY+span;j++) {
        const [x,y]=local(i*10,j*10);
        line([[x-2,y],[x+2,y]],"#a8e7bf6e",.8);
        line([[x,y-2],[x,y+2]],"#a8e7bf6e",.8);
        const u=x+16+8*Math.sin(i+j*3),v=y+16+7*Math.sin(j-i*2);
        line([[u-4,v-2],[u-1,v],[u-1,v-4]],"#7db88e85",1.2);
        line([[u+1,v],[u+4,v-3]],"#7db88e85",1.2);
      }
    }
  }
  // Surveyor's contours and paired crags at actual ridge summits.
  for (const [x,z,rx,rz,h] of peaks) {
    for (const t of [.36,.55,.74]) {
      c.beginPath(); c.ellipse(...local(x,z),rx*t*scale,rz*t*scale,0,0,tau);
      paint("#09293824","#acd8a852",.8);
    }
    if (h>20 || nearby) at(local(x,z),()=>{
      if (!nearby) c.scale(.48,.48);
      line([[-11,4],[-4,-7],[1,0],[5,-4],[12,4]],"#b2d9bd",1.2,ink);
      line([[-4,-7],[-4,1],[-11,4]],null,0,"#b2d9bd");
    });
  }
  for (const lake of world.lakes) {
    c.beginPath(); c.ellipse(...project(lake),lake.rx*scale,lake.rz*scale,0,0,tau);
    paint("#246087","#7fcac9",2);
  }
  for (const river of rivers) {
    const bends=[];
    for (let x=-world.radius;x<=world.radius;x+=2) bends.push(local(x,channel(river,x)));
    line(bends,"#87cfbd",11*scale);
    line(bends,"#2e8297",10*scale);
    line(bends,"#19577b",6*scale);
  }
  const paths=new Map();
  for (const road of world.roads) {
    const width=Math.max(1.2,(road.width || 2.6)*scale);
    if (!paths.has(width)) paths.set(width,new Path2D());
    const path=paths.get(width);
    path.moveTo(...local(road.fromX,road.fromZ));
    path.lineTo(...local(road.toX,road.toZ));
  }
  for (const [colour,extra] of [[ink,1.9],["#d6a46d",0],["#edc68d",-2.8]]) {
    for (const [width,path] of paths) {
      if (width+extra<=0) continue;
      c.lineWidth=width+extra; c.strokeStyle=colour; c.stroke(path);
    }
  }
  for (const b of bridges) at(local(b.x,b.z),()=>{
    const w = Math.max(2.4,3*scale), h = 10*scale;
    c.fillStyle="#ae7046"; c.fillRect(-w,-h,2*w,2*h);
    for (let i=-4;i<=4;i++) line([[-w,i*h/5],[w,i*h/5]],"#ffd887",1);
    for (const d of [-w,w]) line([[d,-h],[d,h]],ink,1.6);
  });
  const hero=project(player);
  if (waypoint) {
    if (route?.road?.length && !world.windRun) {
      const {index,foot}=trailAhead(route.road,player);
      const path=[hero,project(foot),...route.road.slice(index).map(project)];
      line(path,"#644121",5); line(path,gold,3.1);
    } else if (route?.label !== "Map marker") {
      c.setLineDash([4,4]); line([hero,project(waypoint)],gold,2.5); c.setLineDash([]);
    }
  }
  c.restore();

  // A hand-drawn bearing can cross blank paper without exposing a road.
  const shops = shopPins(merchants, world, player, nearby);
  const trackedShop = shops.find(pin => pin.merchant.name === route?.person);
  const manual=route?.label==="Map marker" || !!trackedShop;
  if (waypoint && manual) {
    c.setLineDash([3,5]); line([hero,project(waypoint)],gold,2.5); c.setLineDash([]);
  }
  const labels=[], occupied=[];
  function marker(p,name,draw) {
    if (!inside(p,4)) return;
    at(p,draw);
    occupied.push([...p,9]);
    if (name) labels.push([...p,name]);
  }
  function house(home,stamped) {
    c.scale(home ? 1.55 : 1,home ? 1.55 : 1);
    line([[-7,-1],[0,-7],[7,-1],[5,0],[5,5],[-5,5],[-5,0]],ink,1.7,home?gold:stamped?mint:paper);
    c.fillStyle=ink; c.fillRect(-1.6,.2,3.2,5);
  }
  for (const site of landmarks) {
    if (!atlas.known(site.x,site.z)) continue;
    marker(local(site.x,site.z),site.name,()=>{
      line([[0,-6],[5,0],[0,6],[-5,0],[0,-6]],ink,1.5,gold);
      disk(0,0,2,ink);
    });
  }
  const home=world.doors.find(d=>d.id==="home") || world.spawn;
  marker(project(home),"Homestead",()=>house(true,true));
  for (const town of world.villages) if (discovered.has(town.id)) {
    const wall = settlement[town.id]?.rim;
    if (nearby && wall) {
      const [cx,cz] = project(town);
      const stones = wall.map(([x,z])=>[cx+x*scale,cz+z*scale]);
      line(stones,ink,5);
      line(stones,paper,2.4);
      wall.forEach(([, ,rise],i)=>{
        if (rise != null) disk(...stones[i],4,ink,gold,1.5);
      });
    }
    marker(project(town),town.name,()=>{
      disk(0,0,7,ink,paper,1.6); disk(0,0,3.4,mint);
    });
  }
  for (const b of world.lookouts) if (discovered.has(b.id)) {
    marker(local(b.x,b.z),b.name,()=>line([[0,-9],[6,0],[0,9],[-6,0]],ink,2,mint));
  }
  for (const t of trails) if (discovered.has(t.id)) {
    marker(local(t.x,t.z),t.name,()=>{
      line([[-4,6],[-4,-7],[6,-4],[-4,0]],ink,2,gold);
    });
  }
  if (world.moonGarden) {
    const p=world.moonGarden.root.position;
    marker(local(p.x,p.z),"Moonwake",()=>{
      disk(0,0,8,ink);
      line([[0,-7],[2,-2],[7,0],[2,2],[0,7],[-2,2],[-7,0],[-2,-2],[0,-7]],gold,1.2,mint);
    });
  }
  for (const poi of world.dungeonPois) if (discovered.has(poi.id)) {
    marker(local(poi.localX,poi.localZ),poi.name,()=>{
      line([[-6,5],[-6,-2],[0,-7],[6,-2],[6,5]],ink,2,paper);
      disk(0,0,3,ink); c.fillStyle=ink; c.fillRect(-3,0,6,5);
    });
  }
  if (nearby) {
    for (const door of world.doors) {
      if (door===home || !known(door) || (door.id==="mill" && !discovered.has("mill"))) continue;
      const stamped=stamps.includes(door.id);
      marker(project(door),stamped && door.name,()=>house(false,stamped));
    }
    for (const sign of world.signs) if (known(sign)) marker(project(sign),null,()=>{
      line([[0,-6],[0,6]],ink,4); line([[0,-6],[0,6]],gold,1.9);
      line([[-6,-5],[4,-5],[7,-2],[4,1],[-6,1]],ink,1.6,gold);
    });
    for (const contact of contacts) if (known(contact.point)) marker(project(contact.point),contact.name,()=>{
      disk(0,0,6,ink,mint,1.3); disk(0,-1.7,2,paper);
      line([[-3.2,3],[0,.5],[3.2,3]],paper,1.8);
    });
  }
  for (const ally of allies) marker(project(ally),null,()=>disk(0,0,5,"#7edcff",ink,2));
  let closePin;
  for (const pin of shops) {
    drawMerchantSign(c, pin.x, pin.y, 13, pin === trackedShop);
    occupied.push([pin.x, pin.y, 13]);
    labels.unshift([pin.x, pin.y, pin.merchant.name.replace(/^Quartermaster /, ""), 15]);
  }
  if (waypoint && !manual && !route?.point && !known(waypoint)) {
    // Keep the heading of a tracked quest without revealing its hidden target.
    c.save();
    c.rotate(Math.atan2(waypoint.z-player.z,waypoint.x-player.x));
    line([[rim-19,-7],[rim-4,0],[rim-19,7]],ink,2,gold);
    c.restore();
  } else if (waypoint && !trackedShop) {
    const p=project(waypoint);
    if (Math.hypot(p[0]-hero[0],p[1]-hero[1])<=18) closePin=p;
    else if (inside(p,10)) marker(p,null,()=>{
      line([[0,-10],[9,0],[0,10],[-9,0]],ink,2,gold);
      disk(0,0,3,ink);
    });
    else {
      c.save(); c.rotate(Math.atan2(p[1],p[0]));
      line([[rim-16,-7],[rim-3,0],[rim-16,7]],ink,2,gold); c.restore();
    }
  }
  at(hero,()=>{
    c.rotate(-yaw);
    disk(0,0,11,"#091b29ee",gold,1.5);
    line([[0,-15],[7.4,7],[0,4],[-7.4,7]],ink,2.4,paper);
    line([[0,-10],[0,3],[-5,5]],null,0,gold);
  });
  if (closePin) at(closePin,()=>line([[0,-5],[4.5,0],[0,5],[-4.5,0]],ink,1.5,gold));
  occupied.push([...hero,17]);

  c.font="bold 12px Georgia,serif";
  for (const [x,y,name,pad=11] of labels) {
    const w=c.measureText(name).width/2+4;
    for (const [tx,ty] of [[x,y+pad+9],[x,y-pad-9],[x+w+pad,y],[x-w-pad,y],[x-w-15,y-13],[x+w+15,y+13]]) {
      if (Math.hypot(Math.abs(tx)+w,Math.abs(ty)+8)>rim-2 ||
        occupied.some(([a,b,r,h=r])=>Math.abs(tx-a)<w+r && Math.abs(ty-b)<9+h)) continue;
      occupied.push([tx,ty,w,9]);
      c.strokeStyle=ink; c.lineWidth=3.6; c.strokeText(name,tx,ty);
      c.fillStyle=paper; c.fillText(name,tx,ty);
      break;
    }
  }
  c.restore();
  disk(0,0,rim,null,"#dfb76e",1.8);
  disk(0,0,190,null,"#987444");
  for (let i=0;i<120;i++) {
    c.save(); c.rotate(i*tau/120);
    if (i%30===0) {
      disk(0,-187,11,ink,gold,1.3);
      c.fillStyle=paper; c.font="bold 14px Georgia,serif";
      c.translate(0,-187); c.rotate(-i*tau/120);
      c.fillText("NESW"[i/30],0,.6);
    } else if (i%15===0) line([[0,-194],[4,-185],[0,-175],[-4,-185]],ink,1.5,gold);
    else if (Math.min(i%30,30-i%30)>1) line([[0,-188],[0,i%5 ? -185 : -181]],"#d5b47b",1.2);
    c.restore();
  }
  c.restore();
}
