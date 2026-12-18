import * as T from "../vendor/three-0.160.0.module.min.js";
import { observatory, stars } from "./moonwake.js";

const tau = Math.PI * 2, { sin, cos } = Math;
const gold = 0xe5a843, honey = 0xffdb82, brass = 0x955026, slate = 0x223456, ink = 0x101a39;
const aqua = 0x55ffea, pearl = 0xfff1bc, teal = 0x1e999e, violet = 0xbda0ff;
const polar = (a,r,h=0) => [r*sin(a),h,r*cos(a)];
const offset = (p,x,y,z) => [p[0]+x,p[1]+y,p[2]+z];
const mix = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*t);
function random(seed) {
  return () => (seed = Math.imul(1664525,seed) + 1013904223 >>> 0) / 4294967296;
}

// Bake each independently moving part once. Luminous inlays use the same
// coordinates as the cut stone without a separate light for each star.
export function workshop() {
  const xyz=[], rgb=[], dye=new T.Color();
  function face(a,b,c,color) {
    xyz.push(...a,...b,...c);
    for (const tint of Array.isArray(color) ? color : [color,color,color]) {
      dye.setHex(tint);
      rgb.push(dye.r,dye.g,dye.b);
    }
  }
  function quad(a,b,c,d,color) {
    face(a,b,c,color); face(a,c,d,color);
  }
  function stone(p,w,h,d,color,n=6) {
    const top=offset(p,0,h,0), low=offset(p,0,-h,0);
    let a=offset(p,0,0,d);
    for(let i=1;i<=n;i++){
      const b=offset(p,w*sin(tau*i/n),0,d*cos(tau*i/n));
      face(a,b,top,color); face(low,b,a,color); a=b;
    }
  }
  function post([x,y,z],r,s,h,color,n=8) {
    for (let i=0;i<n;i++) {
      const a=tau*i/n, b=tau*(i+1)/n;
      const v=(u,w,k)=>[x+sin(u)*w,y+k,z+cos(u)*w];
      const p=v(a,s,h),q=v(b,s,h);
      quad(v(a,r,0),v(b,r,0),q,p,color);
      if(s) face(p,q,[x,y+h,z],color);
    }
  }
  function rod(a,b,w,color,n=5) {
    const dir=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
    const u=new T.Vector3(0,1,0);
    if(Math.abs(dir.y)>.95) u.set(1,0,0);
    u.cross(dir).normalize();
    const v=new T.Vector3().crossVectors(dir,u);
    const edge=i=>u.clone().multiplyScalar(cos(i*tau/n)*w).addScaledVector(v,sin(i*tau/n)*w).toArray();
    for(let i=0;i<n;i++){
      const m=edge(i), k=edge(i+1);
      quad(offset(a,...m),offset(a,...k),offset(b,...k),offset(b,...m),color);
    }
  }
  function ring(r,w,y,color,n=64) {
    for(let i=0;i<n;i++){
      const a=tau*i/n,b=tau*(i+1)/n;
      quad(polar(a,r,y),polar(a,r+w,y),polar(b,r+w,y),polar(b,r,y),color);
    }
  }
  function mesh(lit=false) {
    const geo = new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute("color",new T.Float32BufferAttribute(rgb,3));
    geo.computeVertexNormals();
    const options={vertexColors:true, side:T.DoubleSide};
    const material=lit ? new T.MeshBasicMaterial({...options,toneMapped:false})
      : new T.MeshStandardMaterial({...options,flatShading:true,roughness:.78});
    return new T.Mesh(geo,material);
  }
  return {face,quad,post,rod,ring,stone,mesh};
}

export function disposeMoonArt(root) {
  const resources=new Set();
  root.traverse(node=>{
    if(node.geometry) resources.add(node.geometry);
    if(node.material) resources.add(node.material);
  });
  for(const item of resources) item.dispose();
  root.removeFromParent();
}

// Longitudinal sections run nose to tail. Each vertex keeps a rest position,
// so the flexible spine, wing tips and markings move as one animal.
export function swimmer(kind) {
  const w=workshop(), whale=kind===2, ray=kind===1;
  const colors=whale ? [0x241b54,0x444094,0x678fe2,0xa4dbf5,0xfff4db]
    : ray ? [0x123962,0x18798f,0x34c0c4,0x95f8ec,0xdfffe3]
    : [0x8e3347,0xdf5337,0xff9540,0xffd264,0xffebaa];
  const sections=whale ? [
    [-3.4,.12,.12,.16],[-3.16,.76,.42,.15],[-2.52,1.16,.83,.07],[-1.45,1.3,1,0],
    [-.18,1.18,.97,.02],[1,.88,.72,.05],[2,.6,.51,.08],[3.25,.29,.29,.22],[4.12,.16,.12,.38]
  ] : [[-2,.1,.1,0],[-1.6,.62,.49,0],[-.72,.93,.89,0],[.3,.84,.92,0],[1.32,.42,.49,0],[1.9,.12,.17,0]];
  const pt=([z,r,h,y],a)=>[r*sin(a),y+h*cos(a)*(ray ? .39 : 1),z];
  for(let j=1;j<sections.length;j++){
    const prev=sections[j-1], next=sections[j];
    for(let i=0;i<16;i++){
      const a=tau*i/16,b=tau*(i+1)/16;
      const level=Math.min(i,15-i);
      const c=colors[[0,1,1,2,2,3,4,4][level]];
      const p=pt(prev,a), q=pt(prev,b), r=pt(next,b), s=pt(next,a);
      w.face(p,q,r,[c,c,colors[Math.min(4,Math.floor(level/2))]]);
      w.face(r,s,p,c);
      if(j===1) w.face(p,q,[0,.1,prev[0]-.04],colors[2]);
      if(level===3 || level===5) w.rod(p,s,level===3 ? .032 : .019,level===3?honey:pearl,4);
      if(level===1 && j<sections.length-1) w.stone(mix(p,r,.5),.056,.06,.095,pearl);
    }
  }
  function fin(sign,base,points) {
    const mirrored=([x,y,z])=>[x*sign,y,z];
    const mid=mirrored(base);
    for(let i=1;i<points.length;i++){
      const a=mirrored(points[i-1]),b=mirrored(points[i]);
      w.face(a,b,mid,[colors[1],colors[2],colors[3]]);
      w.rod(a,b,.032,i===1?pearl:gold);
      w.face(mix(a,mid,.28),mix(b,mid,.22),mid,[colors[2],colors[1],colors[0]]);
    }
  }
  for(const s of [-1,1]){
    if(whale){
      fin(s,[1.96,-.46,.58],[[.82,-.12,-1.57],[2,-.38,-.54],[3.46,-.63,1.26],[2.81,-.65,1.28],[1,-.45,.68]]);
      fin(s,[.92,.35,4.22],[[0,.3,3.62],[1.22,.45,3.96],[2.02,.64,4.62],[.96,.35,4.54],[0,.32,4.2]]);
      w.stone([s*1.17,.09,-2.45],.12,.13,.195,ink);
      w.stone([s*1.26,.11,-2.49],.067,.076,.104,honey);
      for(let i=0;i<4;i++) w.rod([s*(.18+i*.14),-.36,-2.94],[s*(.22+i*.16),-.99+i*.06,-1.27],.021,0x58709f,4);
    } else if(ray){
      fin(s,[1.7,.24,-.15],[[.4,.04,-1.83],[2.4,.1,-1],[4.36,.38,.46],[2.21,.12,.57],[.25,.02,1.48]]);
      w.rod([s*.45,0,-1.43],[s*.74,.22,-2.55],.115,colors[2]);
      w.rod([0,0,1.66],[0,.28,4.18],.074,honey);
    } else {
      fin(s,[1.22,-.06,.54],[[.62,0,-.53],[1.88,-.22,1.15],[.56,-.14,.74]]);
      w.face([0,0,1.62],[0,s*1.24,3.3],[0,0,2.78],[colors[0],gold,colors[1]]);
      w.rod([0,0,1.62],[0,s*1.24,3.3],.036,honey);
    }
    if(!whale) w.stone([s*.68,ray ? .14 : .23,-1.36],.12,.12,.11,honey);
  }
  if(!ray) w.face([0,.6,.28],[0,1.56,1.42],[0,.35,1.65],[colors[1],honey,colors[0]]);
  const body=w.mesh(true), pos=body.geometry.attributes.position;
  const rest=pos.array.slice();
  body.frustumCulled=false;
  function swim(t) {
    for(let i=0;i<rest.length;i+=3) {
      const x=rest[i],y=rest[i+1],z=rest[i+2];
      const tail=Math.max(0,z)/4, tip=Math.max(0,Math.abs(x)-(ray ? .6 : 1.28));
      const wave=sin(t*2.4-z*.77);
      if(!whale && !ray) pos.array[i]=x+tail*tail*wave*1.44;
      pos.array[i+1]=y+wave*(.09+tail*tail*.63)+tip*(ray ? .44 : .19)*sin(t*2.4-Math.abs(x)*.68);
    }
    pos.needsUpdate=true;
  }
  return {body,swim};
}

function orbit(r,w,color) {
  const m=new T.Mesh(new T.TorusGeometry(r,w,6,80),
    new T.MeshBasicMaterial({color,toneMapped:false}));
  return m;
}


// The sanctuary has no roof. Look through its central instrument and the
// animals cross the open rings. The three stones reflect personal progress.
export function moonGarden(parent, ground, collide) {
  const root=new T.Group(), {x,z}=observatory;
  root.name=observatory.name;
  root.position.set(x,ground(x,z),z);
  parent.add(root);
  const cut=workshop(), light=workshop(), rand=random(174);
  const wall=(u,v,r)=>collide(x+u,z+v,r,"stone");
  cut.post([0,-.4,0],12.5,12.2,.44,slate,48);
  cut.post([0,.04,0],10.66,10.64,.018,ink,48);
  for(const r of [2.1,2.32,5.25,8.4,10.4,10.6,12.05]) light.ring(r,.058,.067,r===8.4?aqua:gold,96);
  for(let i=0;i<72;i++){
    const a=i*tau/72;
    light.face(polar(a-.012,10.39,.069),polar(a+.012,10.39,.069),polar(a,i%6?10.06:8.48,.069),honey);
    if(i%3===0) light.quad(polar(a-.024,5.25,.07),polar(a,4.74,.07),polar(a+.024,5.25,.07),polar(a,6.04,.07),i%6?teal:gold);
    if(i%9===0){
      light.face(polar(a-.29,2.1,.071),polar(a+.29,2.1,.071),polar(a,4.7,.071),i%18?0x294578:teal);
      light.face(polar(a,2.1,.073),polar(a+.29,2.1,.073),polar(a,4.7,.073),i%18?teal:honey);
    }
  }
  // The starmap lectern and the northern horizon instrument.
  cut.post([0,.06,0],1.42,1.26,.23,brass,12);
  cut.post([0,.29,0],1.24,.56,.82,slate,12);
  cut.post([0,1.11,0],.65,1.18,.21,gold,12);
  cut.post([0,1.32,0],1.22,1.12,.09,teal,24);
  light.ring(.97,.06,1.42,honey,32);
  wall(0,0,1.23);
  for(const s of [-1,1]){
    // Tall paired spires frame the armillary. Suspended silk streamers
    // have a gold selvedge and a forked, star-stamped tail.
    for(let j=0;j<3;j++){
      const u=s*[6.6,10.24,9.45][j], v=[-8,-2.7,6.6][j], h=[11.2,7.8,5.4][j];
      wall(u,v,1.03);
      cut.post([u,0,v],1.28,.98,.65,ink);
      cut.post([u,.65,v],1.01,.8,.34,gold);
      cut.post([u,.99,v],.8,.42,h-.99,slate);
      for(const k of [1.3,h-.65,h]) cut.post([u,k,v],.8,.7,.24,brass);
      light.rod([u,1.52,v+.78],[u,h-.43,v+.46],.054,honey);
      cut.post([u,h+.24,v],.98,.65,.47,brass);
      light.stone([u,h+1.7,v],.55,1.22,.55,j===1?violet:aqua);
      for(const t of [-1,1]){
        cut.rod([u+t*.5,h+.28,v],[u+t*.98,h+1.76,v],.099,gold);
        cut.rod([u+t*.98,h+1.76,v],[u+t*.54,h+2.59,v],.068,brass);
        light.stone([u+t*.55,h+2.61,v],.15,.28,.15,honey);
      }
      cut.rod([u,h-.4,v],[u+2.7*s,h-.4,v],.08,gold);
      const flag=(i,b)=>[u+s*(.73+1.69*b+sin(i*.48)*.19),h-.42-i*h*.062,v+.36*sin(i*.85+b)];
      for(let k=0;k<9;k++){
        for(const [a,b,c] of [[0,.08,gold],[.08,.92,j===1?0x51328b:0x106f89],[.92,1,gold]])
          cut.quad(flag(k,a),flag(k,b),flag(k+1,b),flag(k+1,a),c);
      }
      for(const b of [0,1]) cut.face(flag(9,b),flag(9,.5),flag(11,b),teal);
      light.quad(offset(flag(5,.5),0,0,.12),offset(flag(6,.76),0,0,.12),
        offset(flag(8,.5),0,0,.12),offset(flag(6,.24),0,0,.12),honey);
    }
    for(let i=0;i<5;i++){
      const v=10+i*3.35, u=s*(3.7+i*.33), y=ground(x+u,z+v)-root.position.y;
      cut.post([u,y-.2,v],.64,.45,1.23,ink);
      cut.post([u,y+1,v],.55,.65,.16,gold);
      light.stone([u,y+1.45,v],.25,.53,.25,aqua);
      wall(u,v,.54);
    }
    for(let i=0;i<11;i++){
      const t=i/10,u=s*(6.6+3.65*t), v=-8+5.3*t, y=10-3*t-2*sin(Math.PI*t);
      const v0=t-.1;
      if(i) cut.rod([s*(6.6+3.65*v0),10-3*v0-2*sin(Math.PI*v0),-8+5.3*v0],[u,y,v],.045,gold);
      if(i%2) {
        cut.rod([u,y,v],[u,y-.74,v],.021,brass);
        light.stone([u,y-.98,v],.2,.36,.2,honey);
      }
    }
  }
  for(let i=0;i<185;i++){
    const a=rand()*5.25+.51,r=12.6+rand()*5.9;
    const [u,,v]=polar(a,r), h=.35+rand()**3*1.75;
    const y=ground(x+u,z+v)-root.position.y;
    cut.stone([u,y,v],.61,h,.49,rand()<.5?0x16434f:0x233570,4);
    light.stone([u,y+h,v],.09,.31,.09,[aqua,honey,violet][i%3],4);
    for(let j=0;j<3;j++){
      const b=rand()*tau;
      cut.face([u-.3,y,v],[u+.4,y,v+.32],[u+sin(b),y+rand()+.27,v+cos(b)],j%2?0x397ebb:teal);
    }
  }
  root.add(cut.mesh(),light.mesh(true));
  const rings=[];
  for(let i=0;i<3;i++){
    const ring=orbit(5.96-i*.65,i===0 ? .155 : .077,i===1?aqua:gold);
    ring.position.set(0,7.35,-7.1);
    const glyphs=workshop();
    for(let j=0;j<20;j++){
      const a=j*tau/20,r=5.96-i*.65;
      glyphs.stone([r*cos(a),r*sin(a),0],.17,j%5 ? .18 : .52,.16,j%5?honey:pearl);
    }
    ring.add(glyphs.mesh(true));
    rings.push(ring);
    root.add(ring);
  }
  const moon=new T.Mesh(new T.SphereGeometry(2.38,32,16),new T.MeshBasicMaterial({color:0xffe8b5,toneMapped:false}));
  moon.position.set(0,7.35,-7.1);
  root.add(moon);
  const lamps=[0xffac56,aqua,violet].map((color,i)=>{
    const stone=workshop();
    stone.stone([0,0,0],.34,.68,.34,color);
    const mesh=stone.mesh(true);
    root.add(mesh);
    return mesh;
  });
  const life=[0,1,2].map((kind)=>{
    const pet=swimmer(kind);
    root.add(pet.body);
    return pet;
  });
  const sparks=workshop();
  for(let i=0;i<84;i++) sparks.stone(polar(rand()*tau,1+rand()*14,.6+rand()*11),.036,.1,.036,i%3?honey:aqua,4);
  const dust=sparks.mesh(true);
  root.add(dust);
  function update(t, count, position) {
    root.visible=Math.hypot(position.x-parent.position.x-x,position.z-parent.position.z-z)<146;
    if(!root.visible) return;
    dust.rotation.y=t*.044;
    dust.position.y=sin(t*.74)*.38;
    for(let i=0;i<3;i++){
      const a=t*.41+i*tau/3;
      lamps[i].position.set(cos(a)*.86,2+.18*sin(t*1.44+i),sin(a)*.86);
      lamps[i].material.color.setScalar(i<count?1:.44);
      rings[i].rotation.set(i===0?0:sin(t*.24+i)*(i===2 ? .92 : .48),i===0?0:.44*i,t*(i%2?-.12:.08));
      const {body,swim}=life[i];
      body.visible=i<count;
      body.scale.setScalar([.69,1,1.65][i]);
      if(!body.visible) continue;
      const u=t*[.38,.25,.124][i]+i*2.23;
      body.position.set(14*cos(u),7+i*5+sin(2*u)*1.4,-3+11*sin(u));
      body.rotation.y=Math.atan2(14*sin(u),-11*cos(u));
      body.rotation.z=.22*sin(u);
      swim(t*(1.6-i*.43));
    }
  }
  const view=new T.PerspectiveCamera(54,1,.15,520);
  function reveal(index,time,aspect) {
    // Frame the creature crossing the open instrument above the real terrace.
    const animal=life[index], turn=Math.PI*.5 + time*.26;
    const cx=x+parent.position.x, cz=z+parent.position.z, y=root.position.y;
    animal.body.visible=true;
    animal.body.position.set(8*cos(turn),7.6+sin(time*1.2),2+sin(turn)*4);
    animal.body.rotation.set(0,Math.atan2(8*sin(turn),-4*cos(turn)),-.13);
    animal.body.scale.setScalar([1.14,1.22,1.65][index]);
    animal.swim(time*1.2);
    view.aspect=aspect;
    view.fov=aspect<1.25?66:54;
    view.updateProjectionMatrix();
    view.position.set(cx+1.6*sin(time*.22),y+5,cz+23);
    view.lookAt(cx,y+5.8,cz);
    return view;
  }
  return {root,update,reveal,dispose:()=>disposeMoonArt(root)};
}


// A separate sky for the flight. The outdoor hero, multiplayer transform,
// checkpoint and day clock never move into the flight's coordinate system.
export function skyVoyage() {
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(61,1,.1,320);
  scene.background=new T.Color(0x19234d);
  scene.fog=new T.FogExp2(0x645d9b,.003);
  const rand=random(98), sky=workshop();
  const stops=[[-165,0x101330],[-55,0x243761],[-20,0xe1788a],[-11,0xffc18a],[3,0xbd779c],
    [20,0x785896],[51,0x234781],[95,0x10294e],[210,0x080f30]];
  for(let i=1;i<stops.length;i++){
    const [a,c]=stops[i-1],[b,d]=stops[i];
    sky.face([-345,a,-160],[345,a,-160],[345,b,-160],[c,c,d]);
    sky.face([-345,a,-160],[345,b,-160],[-345,b,-160],[c,d,d]);
  }
  for (let i=0;i<670;i++){
    const x=(rand()-.5)*395,y=rand()*104-4,r=rand()**5*.34+.06;
    sky.stone([x,y,-149],r,r*1.6,r,i%3?pearl:0x92fffd,4);
  }
  const moon=[-35,20,-111];
  for(let i=0;i<128;i++){
    const p=(angle,r)=>offset(moon,r*cos(angle*tau/128),r*sin(angle*tau/128),0);
    sky.face(moon,p(i,17),p(i+1,17),0xfff4dc);
    for(const r of [18,21.5,22]) sky.quad(p(i,r),p(i+1,r),p(i+1,r+.16),p(i,r+.16),honey);
    if(i%4===0) sky.face(p(i-.36,19),p(i+.36,19),p(i,i%16?20:21.3),honey);
  }
  for(let layer=0;layer<3;layer++){
    for (let i=0;i<50;i++){
      const x=(i-25)*7, y=-22+layer*3, z=-102+layer*9;
      const h=3+rand()*17+sin(i*.57)*5;
      const tip=[x+4,y+h,z], l=[x-10,y-6,z], r=[x+15,y-6,z],mid=[x+2,y-7,z+2];
      sky.face(l,mid,tip,[0x885985,0x955590,0xf7abd3]);
      sky.face(mid,r,tip,[0x48406c,0x544380,0x745a92]);
    }
  }
  const field=sky.mesh(true); field.material.fog=false;
  field.position.y=-8;
  scene.add(field);
  // A rippling auroral curtain with a bright lower hem.
  const lights=[];
  for(let j=0;j<2;j++){
    const veil=workshop();
    for(let i=0;i<156;i++){
      const p=(n,h)=>[(n-78)*1.64,29+12*j+9*sin(n*.071+j*2)+h,-73+11*cos(n*.085+j)];
      const lo=j?0x9485fe:0x52ffe5,hi=0x172c58;
      const edge=rand()*8+16;
      veil.face(p(i,0),p(i+1,0),p(i,edge),[lo,lo,hi]);
      veil.face(p(i+1,0),p(i+1,edge),p(i,edge),[lo,hi,hi]);
      veil.quad(p(i,0),p(i+1,0),p(i+1,.29),p(i,.4),lo);
    }
    const cloth=veil.mesh(true);
    Object.assign(cloth.material,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.29,fog:false});
    scene.add(cloth); lights.push(cloth);
  }
  // Leapfrog two strips of drifting cloudbanks and crystal islands.
  const banks=[];
  for(let j=0;j<2;j++){
    const cloud=workshop();
    for(let i=0;i<180;i++){
      const x=rand()*166-83,z=-120*rand(),y=-13.8-rand()*7;
      const w=3+rand()*13,h=1+rand()*3;
      cloud.stone([x,y,z],w,h,w*.72,[0x564784,0x504788,0x8068a7,0x373975][i%4]);
      cloud.stone([x,y+h*.68,z],w*.63,h*.39,w*.6,[0xab87bf,0xc891be,0x8e7bb2][i%3]);
    }
    for(let i=0;i<12;i++){
      const s=i%2?1:-1,x=s*(18+rand()*26),z=-rand()*120,y=-8+rand()*19;
      cloud.stone([x,y,z],4,5,4,0x394275);
      cloud.post([x,y+2,z],3.3,2.6,1.3,teal);
      cloud.post([x,y+3.3,z],2.64,2.64,.18,honey);
      for(let k=0;k<6;k++) cloud.stone([x+rand()*4-2,y+4,z+rand()*3-1.5],.57,1.3+rand()*5,.54,k%2?aqua:violet,4);
      for (let k=0;k<4;k++) cloud.rod([x,y-3,z],[x+rand(),y-7-rand()*7,z+rand()],.044,0xa286ec);
    }
    for(let i=0;i<250;i++){
      cloud.stone([rand()*49-24,rand()*24-12,-rand()*120],.025,.025,rand()*.38+.05,i%3?pearl:aqua,4);
    }
    const strip=cloud.mesh(true);
    scene.add(strip); banks.push(strip);
  }
  const whale=swimmer(2);
  whale.body.scale.setScalar(.81);
  const seat=new T.Group();
  whale.body.add(seat);
  const rim=new T.DirectionalLight(0xffe6ac,2.3);
  rim.position.set(-6,4,-5);
  scene.add(whale.body,rim,new T.HemisphereLight(0xfff4ec,0xbdcaff,2.1));
  const company=[0,0,0,1,1].map((id,i)=>{
    const pet=swimmer(id);
    pet.body.scale.setScalar(id?1.14:.72);
    scene.add(pet.body); return pet;
  });
  function starGem(color) {
    const cut=workshop();
    for(let j=0;j<16;j++){
      const p=i=>[sin(tau*i/16)*(i%2 ? .32 : i%4 ? .62 : 1.03),cos(tau*i/16)*(i%2 ? .32 : i%4 ? .62 : 1.03),0];
      cut.face(p(j),p(j+1),[0,0,.39],j%2?[color,honey,pearl]:[pearl,color,0xffffff]);
    }
    return cut.mesh(true);
  }
  const gates=stars.map(star=>{
    const tint=star.tide?aqua:0xffc64b;
    const root=orbit(2.02,.077,tint), starMesh=starGem(tint);
    root.add(starMesh);
    if(star.tide) root.add(orbit(2.29,.054,aqua));
    root.position.set(star.x,star.y,0);
    scene.add(root);
    return {root,starMesh};
  });
  const target=orbit(1,.048,honey), wake=orbit(1,.04,aqua);
  scene.add(target,wake);
  const trail=[];
  for(const side of [-1,1]){
    const ribbon=new T.Mesh(new T.PlaneGeometry(1,1,1,23),
      new T.MeshBasicMaterial({color:aqua,side:T.DoubleSide,transparent:true,opacity:.67,depthWrite:false}));
    ribbon.frustumCulled=false;
    scene.add(ribbon); trail.push({side,ribbon});
  }
  function render(run,aspect,quiet,print) {
    const t=run.time, phase=quiet?0:t;
    camera.aspect=aspect;
    camera.fov=aspect<1.45?69:61;
    camera.updateProjectionMatrix();
    camera.position.set(run.x*.54,4.6+run.y*.48,13.2);
    camera.lookAt(run.x*.54,run.y*.48-1,-10);
    lights.forEach((curtain,i)=>{curtain.position.x=sin(phase*.19+i)*9;});
    banks.forEach((bank,i)=>{bank.position.z=138-(120*i+120-t*14%240+240)%240;});
    company.forEach(({body,swim},i)=>{
      const a=phase*.47+i;
      body.position.set((i<3?-1:1)*(11+sin(a)*3),sin(a*.85)*3+1,-8-4*i+cos(a)*5);
      body.rotation.y=sin(a)*.4;
      swim(phase*(i<3?2:.8)+i);
    });
    whale.body.position.set(run.x,run.y,0);
    whale.body.rotation.set(quiet?0:run.pitch,0,quiet?0:run.roll);
    whale.swim(phase*1.42);
    // Match the moving spine under the rider's hips.
    seat.position.set(0,.23+.09*sin(phase*1.42*2.4+.77),-1);
    seat.rotation.x=-.11;
    for(const {side,ribbon} of trail) {
      const pos=ribbon.geometry.attributes.position;
      for(let j=0;j<24;j++) {
        const u=j/23, x=run.x+side*(1.1+u*.85)+sin(u*7-phase*3)*.26*u;
        const y=run.y+.04-.68*u+sin(phase*2+u*6)*.12;
        for(let k=0;k<2;k++) pos.setXYZ(j*2+k,x+(k-.5)*.19*(1-u),y,2.35+7.4*u);
      }
      pos.needsUpdate=true;
      ribbon.material.color.setHex(run.tide?aqua:0xffd492);
    }
    for(let i=0;i<gates.length;i++){
      const gate=gates[i];
      gate.root.position.z=(t-stars[i].time)*14-2.1;
      gate.root.visible=i>=run.next && gate.root.position.z>-83;
      gate.starMesh.rotation.z=phase*.83;
    }
    // Place the guide on the catch plane. The approaching hoop converges
    // on it regardless of the camera aspect or the player's current bank.
    const next=stars[run.next];
    target.visible=!!next;
    if(next) {
      target.position.set(next.x,next.y,-2.1);
      target.scale.setScalar(run.tide?3.5:2.05);
      const aligned=Math.hypot(next.x-run.x,next.y-run.y)<=target.scale.x;
      target.material.color.setHex(aligned?aqua:0xffe587);
      target.material.transparent=true;
      target.material.opacity=aligned ? .84 : .5;
    }
    wake.visible=run.tide>0;
    wake.position.set(run.x,run.y,1.2); wake.scale.setScalar(2.55);
    print(scene,camera,seat);
  }
  return {render,dispose:()=>disposeMoonArt(scene)};
}
