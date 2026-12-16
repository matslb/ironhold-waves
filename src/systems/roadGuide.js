import { bridges } from "./watershed.js";
import { settlement } from "./settlementScale.js";

const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const local = (world,p) => ({ x:p.x-world.origin.x, z:p.z-world.origin.z });
const nearest = (nodes,p) => nodes.reduce((a,b)=>distance(a,p)<distance(b,p)?a:b);

// Share one shortest-path tree across the destinations on a board. Subdivide
// long segments so a mid-road sign joins the path close to its actual post.
export function roadGuide(world, from) {
  const point = local(world,from);
  const graph = new Map();
  function node(x,z) {
    const key = Math.round(x*1000)+","+Math.round(z*1000);
    if (!graph.has(key)) graph.set(key,{x,z,links:[],d:Infinity});
    return graph.get(key);
  }
  for (const {fromX,fromZ,toX,toZ} of world.roads) {
    const dx=toX-fromX, dz=toZ-fromZ;
    const count = Math.ceil(Math.hypot(dx,dz)/6);
    let a=node(fromX,fromZ);
    for (let i=1;i<=count;i++) {
      // Use the original endpoint. Recomputing it can round a half-mm
      // coordinate the other way and disconnect the next ribbon.
      const b=i===count ? node(toX,toZ) : node(fromX+dx*i/count,fromZ+dz*i/count);
      a.links.push(b);
      b.links.push(a);
      a=b;
    }
  }
  const start = nearest([...graph.values()],point);
  start.d=0;
  const queue = new Set([start]), reachable=[];
  while (queue.size) {
    let here;
    for (const n of queue) if (!here || n.d < here.d) here=n;
    queue.delete(here);
    reachable.push(here);
    for (const n of here.links) {
      const d = here.d+distance(here,n);
      if (d >= n.d) continue;
      n.d=d;
      n.prev=here;
      queue.add(n);
    }
  }
  return dest => {
    const end = dest.roadAnchor || local(world,dest.point || dest);
    const points = [end];
    // Lead all the way through the portal, never to the foot of a side wall.
    if (dest.roadAnchor) {
      const plan = settlement[dest.id];
      points.unshift(plan.entrance==="west" ? {x:dest.localX-plan.halfX+4,z:end.z}
        : {x:end.x,z:dest.localZ-plan.halfZ+4});
    }
    for (let n=nearest(reachable,end);n;n=n.prev) points.push({x:n.x,z:n.z});
    points.push(point);
    return points.reverse().filter((p,i,a)=>!i || distance(a[i-1],p)>.01);
  };
}

export function directions(world,from) {
  const plan = roadGuide(world,from);
  const home = {id:"home",name:"Homestead",point:world.spawn};
  const options = [world.city,world.arenaCity,home,...world.villages.slice(0,6),...world.lookouts];
  const routes = options.map(dest=>{
    const points = plan(dest);
    const span = points.map(p=>bridges.find(b=>distance(b,p)<4)).find(Boolean);
    const road = points.map(p=>({x:p.x+world.origin.x,z:p.z+world.origin.z}));
    const length=points.reduce((sum,p,i)=>i ? sum+distance(points[i-1],p) : 0,0);
    return { label:dest.name, id:dest.id, point:road.at(-1), road, length, via:span?.name };
  });
  const nearby=routes.slice(2).filter(r=>r.length>8).sort((a,b)=>a.length-b.length);
  return [...routes.slice(0,2),...nearby.slice(0,3)];
}

// Rejoin the closest part of a trail after a detour. Aim a few metres
// beyond the projection to avoid a backwards turn at each ribbon joint.
export function trailAhead(road,player) {
  let best=Infinity, index=0, foot=road[0];
  for (let i=1;i<road.length;i++) {
    const a=road[i-1], b=road[i], dx=b.x-a.x, dz=b.z-a.z;
    const t=Math.max(0,Math.min(1,((player.x-a.x)*dx+(player.z-a.z)*dz)/(dx*dx+dz*dz || 1)));
    const p={x:a.x+dx*t,z:a.z+dz*t};
    const d=distance(p,player);
    if (d<best) { best=d; index=i; foot=p; }
  }
  let aim=foot, remaining=distance(foot,player), ahead=remaining>6 ? 0 : 5;
  for (let i=index;i<road.length;i++) {
    const a=i===index?foot:road[i-1], b=road[i], d=distance(a,b);
    remaining+=d;
    if (ahead>0 && d>0) {
      const t=Math.min(1,ahead/d);
      aim={x:a.x+t*(b.x-a.x),z:a.z+t*(b.z-a.z)};
      ahead-=d;
    }
  }
  return { aim, index, foot, remaining };
}
