import { groundHeight } from "./terrain.js";
import { bridgeAt, bankDistance, waterline } from "./watershed.js";

// Fit a continuous profile to the actual road network before building the
// valley. A shared node at a fork gives all the roads the same elevation.
export function gradeRoads(terrain, size, segments, roads) {
  const step=size/segments, stride=segments+1;
  const nodes=new Map();
  function station(x,z,width) {
    const id=Math.round(x*1000)+","+Math.round(z*1000);
    if (!nodes.has(id)) {
      const span=bridgeAt(x,z,3.7);
      const y=span ? waterline(span.x)+1.77 : groundHeight(terrain,size,segments,x,z);
      nodes.set(id,{x,z,y,fixed:!!span,links:[],width});
    }
    return nodes.get(id);
  }
  const lengths=[];
  for (const {points,width} of roads) {
    let a=station(points[0].x,points[0].z,width);
    for (let i=1;i<points.length;i++) {
      const p=points[i-1],q=points[i];
      const count=Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/1.6);
      for (let j=1;j<=count;j++) {
        const b=j===count ? station(q.x,q.z,width) : station(p.x+(q.x-p.x)*j/count,p.z+(q.z-p.z)*j/count,width);
        if (a===b) continue;
        const length=Math.hypot(b.x-a.x,b.z-a.z);
        lengths.push({a,b,rise:length*.192});
        a.links.push(b);
        b.links.push(a);
        a=b;
      }
    }
  }

  // Round crests and dips, then cut back steep climbs from both directions.
  // Bridge ends are fixed. Extend the run-up instead of lifting the deck.
  for (let pass=0;pass<18;pass++) {
    for (const n of nodes.values()) {
      let sum=0;
      for (const other of n.links) sum+=other.y;
      n.next=n.fixed || !n.links.length ? n.y : .45*n.y+.55*sum/n.links.length;
    }
    for (const n of nodes.values()) n.y=n.next;
  }
  // Propagate the lowest possible approach from each fixed deck first.
  // Without this floor the downhill pass can repeatedly lower the same
  // valley node that a higher bridge needs to lift on the reverse pass.
  for (const n of nodes.values()) n.floor=n.fixed?n.y:-Infinity;
  function lift({a,b,rise}) {
    if (!b.fixed && b.floor<a.floor-rise) { b.floor=a.floor-rise; return true; }
    if (!a.fixed && a.floor<b.floor-rise) { a.floor=b.floor-rise; return true; }
    return false;
  }
  for (let pass=0;pass<nodes.size;pass++) {
    let changed=false;
    for (const segment of lengths) changed=lift(segment)||changed;
    if (!changed) break;
    for (let i=lengths.length-1;i>=0;i--) lift(lengths[i]);
  }
  for (const n of nodes.values()) n.y=Math.max(n.y,n.floor);

  // Lower peaks relative to every connecting road. Never let the last
  // branch of a fork undo an earlier constraint at the same junction.
  function limitGrade({a,b,rise}) {
    const high=a.y>b.y?a:b, low=high===a?b:a;
    if (high.y-low.y<=rise+1e-6) return false;
    if (!high.fixed) high.y=low.y+rise;
    else if (!low.fixed) low.y=high.y-rise;
    else return false;
    return true;
  }
  for (let pass=0;pass<lengths.length;pass++) {
    let changed=false;
    for (const segment of lengths) changed=limitGrade(segment)||changed;
    if (!changed) break;
    for (let i=lengths.length-1;i>=0;i--) limitGrade(lengths[i]);
  }

  // Form a level bed across the width of the lane. Blend the earthworks
  // into the slopes with a soft shoulder. Overlapping paths share one cut.
  const weight=new Float32Array(terrain.count);
  const height=new Float32Array(terrain.count);
  const blend=new Float32Array(terrain.count);
  const reach=12;
  for (const n of nodes.values()) {
    const col=Math.round((n.x+size/2)/step),row=Math.round((n.z+size/2)/step);
    const r=Math.ceil(reach/step);
    for (let j=Math.max(0,row-r);j<=Math.min(segments,row+r);j++) {
      for (let i=Math.max(0,col-r);i<=Math.min(segments,col+r);i++) {
        const k=j*stride+i;
        const d2=(terrain.getX(k)-n.x)**2+(-terrain.getY(k)-n.z)**2;
        if (d2>=reach*reach) continue;
        const w=Math.exp(-d2/13);
        height[k]+=n.y*w;
        weight[k]+=w;
        const core=n.width/2+2.5;
        const t=Math.min(1,(reach-Math.sqrt(d2))/(reach-core));
        blend[k]=Math.max(blend[k],t*t*(3-2*t));
      }
    }
  }
  for (let k=0;k<terrain.count;k++) {
    if (!weight[k]) continue;
    const x=terrain.getX(k),z=-terrain.getY(k);
    const bank=bankDistance(x,z);
    if (bank<8.5) continue;
    const original=terrain.getZ(k), proposed=height[k]/weight[k];
    const span=bridgeAt(x,z,1);
    const y=span ? waterline(span.x)+1.77 : proposed;
    terrain.setZ(k,original+blend[k]*(y-original)*Math.min(1,(bank-8.5)/1.5));
  }
}

// Fillet isolated corners. Keep the exact endpoints and forks used by
// navigation, as well as the straight run onto every bridge.
export function roundBends(paths) {
  const key=p=>p.x+","+p.z;
  const visits=new Map();
  for (const {points} of paths) {
    for (const p of points) visits.set(key(p),(visits.get(key(p))||0)+1);
  }
  function inset(p,end) {
    const dx=end.x-p.x, dz=end.z-p.z;
    const t=Math.min(.33,5/Math.hypot(dx,dz));
    return {x:p.x+t*dx,z:p.z+t*dz};
  }
  for (const path of paths) {
    path.points=path.points.flatMap((p,i,points)=>{
      if (!i || i===points.length-1 || p.junction || visits.get(key(p))>1 || bridgeAt(p.x,p.z,2.2)) return p;
      const a=inset(p,points[i-1]), b=inset(p,points[i+1]);
      return [a,{x:(a.x+2*p.x+b.x)/4,z:(a.z+2*p.z+b.z)/4},b];
    });
  }
}
