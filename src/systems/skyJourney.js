import * as T from "../vendor/three-0.160.0.module.min.js";
import { workshop } from "./moonArt.js";
import { distance } from "./skyIsles.js";
const {sin,cos}=Math, tau=2*Math.PI;
const mint=0x95fff6, ice=0xa4d9ff, cream=0xfff6bc;

// Distant, folded glaciers rise behind the cloud sea. Two layers move at
// different speeds so the peaks don't turn with the camera or pass through a rider.
function range(seed,count,radius) {
  const w=workshop();
  const random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  for(let i=0;i<count;i++){
    const a=i*tau/count,r=radius+random()*28,x=r*sin(a),z=r*cos(a);
    const h=46+random()*104+sin(a*5)*36, wide=32+random()*33;
    const peak=[x+random()*26-13,h,z+random()*31-15];
    const n=9, ridge=[];
    for(let j=0;j<n;j++) {
      const angle=j*tau/n, span=wide*(.67+random()*.65);
      const base=[x+span*sin(angle),-20,z+span*cos(angle)];
      const f=random()*.28+.38;
      const cap=peak.map((v,k)=>v+(base[k]-v)*f);
      ridge.push({base,cap});
    }
    for(let j=0;j<n;j++){
      const p=ridge[j],q=ridge[(j+1)%n];
      const shade=cos(j*tau/n+.45);
      const snow=shade>.42?0xfff0cd:shade>-.5?0xd7e4ff:0x808cc9;
      const rock=shade>.42?0x907092:shade>-.5?0x465486:0x212950;
      w.face(peak,p.cap,q.cap,[0xfff7d8,snow,snow]);
      w.quad(p.cap,q.cap,q.base,p.base,rock);
      w.face(p.cap,q.cap,p.cap.map((v,k)=>v*.7+q.base[k]*.3),snow);
    }
  }
  return w.mesh(true);
}

function gateArt() {
  const w=workshop();
  for(let i=0;i<12;i++) {
    const angle=i*tau/12;
    const p=(a,r)=>[sin(a)*r,cos(a)*r,0];
    w.rod(p(angle,5.8),p(angle+.44,5.8),.144,0x57ffd7);
    w.rod(p(angle,5.58),p(angle+.44,5.58),.066,0x146880);
    if (i%3===1) {
      const tip=p(angle,6.18);
      for (const side of [-1,1]) {
        w.face(tip,p(angle+.052,6.56),[tip[0]*1.12,tip[1]*1.12,side*5.3],[0xe7fff0,0x72ffca,0x4098ed]);
      }
    }
    w.rod(p(angle+.04,6.25),p(angle+.31,6.25),.045,cream);
    w.stone(p(angle,5.77),.22,.32,.24,i%3?ice:cream);
    if(i%3===0){
      w.face(p(angle-.06,5.86),p(angle+.06,5.86),p(angle,4.9),cream);
      w.stone(p(angle,6.6),.34,.63,.4,mint);
    }
  }
  return w.mesh(true);
}

export function highCountry(root,gates) {
  const near=range(867,31,299), far=range(231,42,377);
  root.add(near,far);
  const arch=gateArt();
  const hoops=gates.map((g,i)=>{
    const ring=i?arch.clone():arch;
    ring.position.set(g.x,g.y,g.z);
    ring.rotation.order="YXZ";
    ring.rotation.y=g.angle;
    root.add(ring);
    return ring;
  });
  // A migrating flock of luminous ribbonwings banks over the passes.
  const wings=workshop();
  for(const s of [-1,1]) {
    wings.face([0,0,2],[s*3.7,.56,-1],[s*.58,0,-.8],[cream,mint,0x6272bd]);
    wings.face([s*.58,0,-.8],[s*.74,-.63,-4.6],[0,0,2],[0x607dda,mint,cream]);
  }
  const flock=wings.mesh(true);
  const birds=Array.from({length:9},(_,i)=>{
    const bird=i?flock.clone():flock;
    root.add(bird);return bird;
  });
  const streaks=workshop();
  for(let i=0;i<21;i++){
    const a=i*2.4,r=5+i%4;
    const x=sin(a)*r,y=cos(a)*r;
    streaks.face([x,y,0],[x+.064,y+.044,-.25],[x,y,-2-i%5],[mint,ice,0x5b82b1]);
  }
  const gust=streaks.mesh(true);
  root.add(gust);
  const before=new T.Vector3(),forward=new T.Vector3();
  function animate(air,t,quiet) {
    near.position.set(air.x*.87,31,air.z*.87);
    far.position.set(air.x*.95,68,air.z*.95);
    gates.forEach((gate,i)=>{
      const hoop=hoops[i];
      hoop.visible=gate.wait<=0 && distance(air,gate)<185;
      if (hoop.visible && !quiet) hoop.rotation.z=t*.33+i;
    });
    for(let i=0;i<birds.length;i++){
      const a=t*.077+i*.041, b=t*.097-i*.033;
      const bird=birds[i];
      bird.position.set(174*sin(a),133+sin(b*4)*6+i,191*cos(b)+i*5);
      bird.rotation.y=Math.atan2(13.4*cos(a),-18.5*sin(b));
      bird.rotation.z=.32*sin(b*4);
      bird.scale.y=quiet?1:1+.8*sin(t*3+i);
    }
    gust.visible=!quiet && air.boost>0;
    forward.set(air.x,air.y+2,air.z);
    if (gust.visible) {
      gust.position.copy(forward);
      if (forward.distanceToSquared(before)>.005) gust.lookAt(before);
      gust.translateZ((t*30)%9-4);
      gust.scale.setScalar(Math.min(1,air.boost*3));
    }
    before.copy(forward);
  }
  return animate;
}

export function wavePool(root) {
  const geo=new T.TorusGeometry(1,.045,4,28);
  const waves=Array.from({length:9},()=>{
    const ring=new T.Mesh(geo,new T.MeshBasicMaterial({transparent:true,depthWrite:false}));
    ring.visible=false;
    root.add(ring);
    return {ring,life:0};
  });
  let index=0;
  function burst(p,color,radius,flat=false) {
    const wave=waves[index++%waves.length];
    wave.life=.43;
    wave.radius=radius;
    wave.flat=flat;
    wave.ring.position.set(p.x,p.y+(flat ? .33 : 0),p.z);
    wave.ring.material.color.setHex(color);
    wave.ring.visible=true;
  }
  function animate(dt,cam,quiet) {
    for(const w of waves){
      const {ring}=w;
      if (!ring.visible) continue;
      w.life=Math.max(0,w.life-dt);
      ring.visible=w.life>0;
      const q=w.life/.43;
      ring.material.opacity=q*.9;
      if (w.flat) ring.rotation.set(Math.PI/2,0,0);
      else ring.quaternion.copy(cam.quaternion);
      ring.scale.setScalar(w.radius*(quiet ? .75 : 1-q*q*q));
    }
  }
  return {burst,animate};
}

// Record actual wing paths, including banks and changes in altitude. One
// dynamic mesh carries both tapered streamers through the cloud transition.
export function slipstream(parent) {
  const n=20, geo=new T.BufferGeometry(), positions=new T.BufferAttribute(new Float32Array(n*12),3);
  const indices=[];
  for (let i=0;i<n-1;i++) for(const k of [i*4,i*4+2]) {
    indices.push(k,k+1,k+4,k+1,k+5,k+4);
  }
  positions.setUsage(T.DynamicDrawUsage);
  geo.setAttribute("position",positions);
  geo.setIndex(indices);
  const trail=new T.Mesh(geo,new T.MeshBasicMaterial({
    transparent:true,opacity:.56,side:T.DoubleSide,depthWrite:false
  }));
  trail.visible=false;
  trail.frustumCulled=false;
  parent.add(trail);
  const samples=Array.from({length:n},()=>({x:0,y:0,z:0}));
  let count=0,elapsed=0;
  function update(air,horse,dt,quiet) {
    trail.visible=false;
    if (!air || air.foot || air.deck || quiet || !horse) {count=0;return;}
    const last=samples[0], whale=horse.mountId==="starwhale";
    const d=Math.hypot(last.x-air.x,last.y-air.y,last.z-air.z);
    if (d>7) count=0;
    elapsed+=dt;
    if (elapsed>=.022 || !count) {
      const sample=samples.pop();
      sample.x=air.x; sample.y=air.y; sample.z=air.z;
      sample.a=horse.yaw;
      samples.unshift(sample);
      count=Math.min(n,count+1);
      elapsed=0;
    }
    if (count<3 || Math.hypot(horse.velocity.length(),air.vy)<6) return;
    trail.visible=true;
    trail.material.color.setHex(air.evade>0 ? cream : whale ? mint : 0xffbe63);
    for(let i=0;i<count;i++){
      const s=samples[i], dx=cos(s.a),dz=-sin(s.a);
      const u=i/(count-1);
      for(let j=0;j<4;j++){
        const side=j<2?-1:1;
        const span=side*((whale?1.74:2.24)+u*.57);
        const half=(j%2?1:-1)*(air.evade || air.boost ? .19 : .085)*(1-u);
        positions.setXYZ(i*4+j,s.x+span*dx,s.y+1.44+half,s.z+span*dz);
      }
    }
    positions.needsUpdate=true;
    geo.setDrawRange(0,(count-1)*12);
  }
  return {trail,update};
}
