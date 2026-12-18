import * as T from "../vendor/three-0.160.0.module.min.js";
import { workshop } from "./moonArt.js";
import { distance } from "./skyIsles.js";
const {sin,cos}=Math, tau=2*Math.PI;
const mint=0x95fff6, ice=0xa4d9ff, cream=0xfff6bc;

// Distant, folded glaciers rise behind the cloud sea. Two layers move at
// different speeds so the peaks don't turn with the camera or pass through a rider.
function range(seed,count,radius,far) {
  const w=workshop();
  const random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  // Adjacent spurs share their saddle, with a broken snow line running
  // across both sunlit and shadowed faces. The lower slopes fade into mist.
  const n=count*9, runs=[];
  const crest=Array.from({length:count},()=>random()*60+53);
  for(let i=0;i<n;i++) {
    const a=(i+.36*random())*tau/n, peak=Math.floor(i/9), k=i%9;
    const cutline=far ? 11*sin(a*5) : 19*sin(a*4)+14*cos(a*7);
    const height=crest[peak]*(.92-Math.abs(k-4)*.119)+cutline+random()*13;
    const r=radius+random()*17, offset=18+random()*25;
    const cut=t=>[sin(a)*t,cos(a)*t];
    function point(depth,y,lean) {
      const [x,z]=cut(r-depth);
      return [x+cos(a)*lean,y,z-sin(a)*lean];
    }
    const h=height*(.71+.2*random());
    const sun=k<4 ? i%2===0 : i%3===1;
    runs.push({
      top:point(0,height,0), snow:point(offset*.43,h,1),
      spur:point(offset,height*.34,3), foot:point(offset+29,-35,4),
      light:far ? (sun?0xfff2d6:0xc1cced) : (sun?0xffebd7:0xa8bfe4),
      stone:far ? (sun?0xb8b1cb:0x939dc1) : (sun?0x9c96af:0x656f99)
    });
  }
  for(let i=0;i<n;i++){
    const p=runs[i], q=runs[(i+1)%n];
    const sun=p.top[1]>q.top[1], ice=sun?0xfff4df:0xcad4f1;
    w.face(p.top,q.top,p.snow,[ice,ice,p.light]);
    w.face(q.top,q.snow,p.snow,[ice,q.light,p.light]);
    w.face(p.snow,q.snow,p.spur,[p.stone,p.stone,q.stone]);
    w.face(p.spur,q.snow,q.spur,[p.stone,q.stone,q.stone]);
    w.face(p.spur,q.spur,p.foot,[p.stone,q.stone,0xc0c6e0]);
    w.face(p.foot,q.spur,q.foot,[0xc0c6e0,q.stone,0xc0c6e0]);
  }
  return w.mesh(true);
}

// Grade the air above the glaciers into the existing day/night sky.
// High streaks share this one translucent layer, behind the birds and sun.
function cirrus() {
  const xyz=[],rgba=[];
  function point(a,y,alpha) {
    xyz.push(425*sin(a),y,425*cos(a));
    rgba.push(.94,.97,1,alpha);
  }
  for(let i=0;i<80;i++) {
    const a=i*tau/80,b=a+tau/80;
    point(a,-64,.62); point(b,-64,.62); point(b,222,0);
    point(b,222,0); point(a,222,0); point(a,-64,.62);
  }
  for(let i=1;i<=31;i++){
    const a=i*2.4, y=77+sin(i*17)*37+sin(i*8)*57;
    const wide=.056+.16*sin(i*.91)**2;
    for(let j=0;j<3;j++){
      const b=a+j*.034,h=y-6*j;
      point(b-wide,h,0); point(b+wide,h+5,.07); point(b+.05,h+11-j*2,.56);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
  geometry.setAttribute("color",new T.Float32BufferAttribute(rgba,4));
  const mist=new T.Mesh(geometry,new T.MeshBasicMaterial({
    transparent:true,vertexColors:true,depthWrite:false,side:T.DoubleSide,fog:false,toneMapped:false
  }));
  mist.material.forceSinglePass=true;
  mist.renderOrder=-5;
  return mist;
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

export function highCountry(root,gates,daylight) {
  const near=range(867,31,299), far=range(231,42,377,true);
  const veil=cirrus();
  root.add(near,far,veil);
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
    if (daylight) {
      veil.material.color.copy(daylight);
      near.material.color.copy(daylight);
      far.material.color.copy(daylight);
    }
    veil.position.set(air.x,air.y,air.z);
    near.position.set(air.x*.87,22,air.z*.87);
    far.position.set(air.x*.95,52,air.z*.95);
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
