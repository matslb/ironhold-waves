import { smoothstep } from "../core/math.js";
import { groundHeight } from "./terrain.js";
import { bridgeAt } from "./watershed.js";

// South shoulder of the pass from Frostspire to the mountain village.
export const roost = { x:230, z:141, wander:1.8 };
export function gradeRoost(pos,size,segments) {
  // Match the road after its final grade. Flatten the whole conversation
  // area and feather the shelf back into the snow beyond the camp.
  const y=groundHeight(pos,size,segments,233,134);
  const step=size/segments;
  for (let j=Math.ceil((roost.z-14+size/2)/step);j<=(roost.z+14+size/2)/step;j++) {
    for (let i=Math.ceil((roost.x-14+size/2)/step);i<=(roost.x+14+size/2)/step;i++) {
      const k=j*(segments+1)+i;
      const dx=pos.getX(k)-roost.x, dz=-pos.getY(k)-roost.z;
      const weight=(1-smoothstep(5.5,14,Math.hypot(dx,dz)))*smoothstep(-7,-4.5,dz-dx*.43);
      pos.setZ(k,pos.getZ(k)+(y-pos.getZ(k))*weight);
    }
  }
}

export const walkingGrade=.48, huntingGrade=.78;

// Measure rise per horizontal metre on the same two triangle faces used
// by groundHeight. A short sideways step along a sheer wall is still unsafe.
export function hillside(pos,size,segments,origin) {
  const step=size/segments, stride=segments+1;
  function grade(x,z) {
    x-=origin.x;
    z-=origin.z;
    const u=(x+size/2)/step, v=(z+size/2)/step;
    const i=Math.floor(u), j=Math.floor(v);
    if (i<0 || j<0 || i>=segments || j>=segments) return Infinity;
    const k=i+j*stride;
    const y=pos.getZ(u-i+v-j<=1 ? k : k+stride+1);
    const slope=Math.hypot(pos.getZ(k+1)-y,pos.getZ(k+stride)-y)/step;
    return slope>walkingGrade && bridgeAt(x,z) ? 0 : slope;
  }
  function footing(x,z,limit) {
    return grade(x,z)<=limit && grade(x-.55,z)<=limit && grade(x+.55,z)<=limit
      && grade(x,z-.55)<=limit && grade(x,z+.55)<=limit;
  }
  function path(from,x,z,limit) {
    const dx=x-from.x,dz=z-from.z;
    const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.5));
    for (let i=1;i<=count;i++) {
      if (grade(from.x+dx*i/count,from.z+dz*i/count)>limit) return false;
    }
    return true;
  }
  return {grade,footing,path};
}

export function groundWalker(enemy) {
  return !enemy.delveId && !enemy.delveRoom && enemy.type!=="dragon" && enemy.type!=="wisp";
}

// Probe ahead of the feet so a pursuer can turn along a cliff before
// crossing it. A committed lunge stops at a ledge instead of bending.
const turns=[.52,-.52,1.04,-1.04,Math.PI/2,-Math.PI/2].map(a=>[Math.cos(a),Math.sin(a)]);
export function walkEnemy(enemy,dt,terrain,committed) {
  const p=enemy.position,v=enemy.velocity;
  const speed=Math.hypot(v.x,v.z);
  if (speed<.001) return;
  const look=Math.max(.68,speed*dt);
  let dx=v.x/speed,dz=v.z/speed;
  if (!terrain.path(p,p.x+dx*look,p.z+dz*look,huntingGrade)) {
    let found=false;
    if (!committed) {
      for (const [c,s] of turns) {
        const x=dx*c-dz*s,z=dz*c+dx*s;
        if (!terrain.path(p,p.x+x*look,p.z+z*look,huntingGrade)) continue;
        dx=x;
        dz=z;
        found=true;
        break;
      }
    }
    if (!found) {
      v.x=v.z=0;
      if (enemy.state==="patrol") enemy.patrolTarget.copy(p);
      return;
    }
    v.x=dx*speed;
    v.z=dz*speed;
  }
  p.addScaledVector(v,dt/Math.hypot(1,terrain.grade(p.x,p.z)));
}
