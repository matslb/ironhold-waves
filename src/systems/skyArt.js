import * as T from "../vendor/three-0.160.0.module.min.js";
import { workshop, swimmer, disposeMoonArt } from "./moonArt.js";
import { dyes, designs } from "./mountFinery.js";
import { cloudLine, distance } from "./skyIsles.js";
import { roost, prowler } from "./skyWildArt.js";
import { sealArt } from "./skyTrialArt.js";
import { highCountry, wavePool, slipstream } from "./skyJourney.js";

const tau=2*Math.PI, {sin,cos}=Math;
const gold=0xffbf58, sun=0xfff5b1, ink=0x20264a, stone=0x504b78, mint=0x74fff0;
const radial=(angle,r,y)=>[sin(angle)*r,y,cos(angle)*r];
function random(seed) {
  return ()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
}

export function starwhaleMount() {
  const group=new T.Group(), whale=swimmer(2), body=whale.body;
  body.scale.setScalar(.77);
  body.position.z=.77;
  group.add(body);
  // The Moonwake animal has painted vertices. Keep the pale belly and the
  // luminous markings, and dye only the three bands along its back.
  const colors=body.geometry.attributes.color, base=colors.array.slice();
  const paint=new T.Color(), bands=[0x241b54,0x444094,0x678fe2];
  const rig=workshop();
  for(const side of [-1,1]) {
    const path=a=>[side*.99*sin(a),.81*cos(a),-.32];
    for(let i=0;i<10;i++) rig.rod(path(i*.21),path((i+1)*.21),.047,gold);
    rig.rod([0,.84,-.65],[side*.54,.74,-.3],.033,sun);
    rig.stone([side*.55,.73,-.29],.09,.14,.1,mint);
  }
  const harness=rig.mesh(true);
  group.add(harness);
  let coat="", armor="", plate;
  function dress(dye,id) {
    dye=Object.hasOwn(dyes,dye) ? dye : "";
    id=Object.hasOwn(designs,id) ? id : "";
    if (coat!==dye) {
      colors.array.set(base);
      if (dye) for (let i=0;i<colors.count;i++) {
        const n=bands.indexOf(paint.fromBufferAttribute(colors,i).getHex());
        if (n>=0) paint.setHex(dyes[dye][n]).toArray(colors.array,i*3);
      }
      colors.needsUpdate=true;
      coat=dye;
    }
    if (armor===id) return;
    if (plate) { disposeMoonArt(plate); plate=null; }
    armor=id;
    if (!id) return;
    const {metal,shine,jewel,shade,chest}=designs[id], shell=workshop();
    for (const side of [-1,1]) for(let i=0;i<chest;i++) {
      const a=(i+.5)*1.6/chest, x=side*.99*sin(a), y=.84*cos(a);
      shell.stone([x,y,-.65],.19,.15,.48,i%2 ? shine : metal);
      shell.stone([x,y,.53],.19,.13,.46,i%2 ? metal : shade);
    }
    shell.stone([0,.54,-1.35],.45,.28,.58,metal);
    shell.stone([0,.76,-1.38],.16,.14,.24,jewel);
    plate=shell.mesh(true);
    group.add(plate);
  }
  function swim(t) {
    whale.swim(t);
    harness.position.y=.068*sin(2.4*t+1.1);
    if (plate) plate.position.y=harness.position.y;
  }
  return {group,body,swim,dress,locomotion:"hover",hoverLift:1.48,seatHeight:.13,
    tackDetails:[],dispose:()=>disposeMoonArt(group)};
}

// A ring of stepped cliffs, gilded paths and suspended basalt needles.
// Each summit has its own silhouette and palette, readable from flight height.
function summit(plan) {
  const root=new T.Group(), w=workshop(), glow=workshop(), rng=random(plan.y);
  const {radius:r,tint}=plan;
  const bell=plan.id==="bell", tide=plan.id==="tide";
  root.position.set(plan.x,plan.y,plan.z);
  const landmarks=[];
  const turf=bell ? 0x4a9c85 : tide ? 0x19798a : 0x45397b;
  const rim=bell ? 0x91d796 : tide ? 0x76cde1 : 0x9f89dd;
  for(let i=0;i<48;i++) {
    const a=i*tau/48,b=(i+1)*tau/48;
    const p=radial(a,r,0),q=radial(b,r,0);
    const bottom=radial(a+.05,r*(.75+rng()*.3),-3-rng()*6);
    w.face([0,0,0],q,p,[turf,rim,turf]);
    w.face(p,q,bottom,[rim,turf,stone]);
    w.stone(bottom,2+rng()*3,Math.min(-bottom[1]-.6,rng()*6+1),4,i%2 ? stone : ink);
    w.face(p,q,[0,-27,0],[stone,ink,0x111430]);
    const tip=radial(a,r*.6,-16-rng()*4);
    w.stone(tip,4,8+rng()*8,3.6,i%3 ? stone : 0x666995);
    glow.rod(tip,[tip[0],tip[1]-15,tip[2]],.06,tint);
    if (!(i%3)) glow.stone([tip[0],tip[1]-16,tip[2]],.26,1,.26,sun);
    for(let j=0;j<7;j++) {
      const pos=radial(a+rng()*.1,r*(.73+.26*rng()),.1);
      w.stone(pos,.35,rng()*.68,.43,j%2 ? rim : tint,4);
    }
  }
  w.post([0,-.85,0],r*.92,r,.8,turf,48);
  w.post([0,0,0],r*.52,r*.52,.07,ink,48);
  for(const k of [.17,.23,.46,.5,.85,.87]) glow.ring(r*k,.12,.092,k>.45 ? gold : tint);
  for(let i=0;i<12;i++) {
    const a=tau*i/12;
    glow.face(radial(a-.085,r*.23,.087),radial(a+.085,r*.23,.087),radial(a,r*.45,.087),i%2 ? gold : tint);
    const [x,,z]=radial(a,r*.89,0);
    if (i%3===0) {
      glow.stone([x,1.3,z],.55,1.4,.55,tint);
      w.post([x,0,z],.95,.72,.69,ink);
      continue;
    }
    const h=5+rng()*6;
    const landmark=workshop(), light=workshop();
    if (bell) {
      const crown=[x*.94,h,z*.94];
      landmark.rod([x,0,z],crown,.51,0x51304c);
      for(let j=0;j<8;j++) {
        const bud=[crown[0]+rng()*8-4,h+rng()*4-1,crown[2]+rng()*8-4];
        landmark.rod([x,h*.46,z],bud,.19,0x622d4b);
        landmark.stone(bud,3.5,2.6,3.15,[0xf67496,0xffb8b0,0xfccfd0][j%3]);
        light.rod(bud,[bud[0],bud[1]-3.4,bud[2]],.022,gold);
        light.stone([bud[0],bud[1]-3.5,bud[2]],.19,.45,.19,sun);
      }
    } else if (tide) {
      landmark.post([x,0,z],1.4,.96,10,0xa1dbdb);
      for(let k=0;k<=10;k+=5) landmark.post([x,k,z],1.62,1.62,.46,gold);
      const angle=a+(i%3===1 ? 1 : -1)*tau/12;
      const end=radial(angle,r*.89,10.3);
      landmark.rod([x,10.3,z],end,.75,0xeac792);
      for(let k=0;k<7;k++) {
        const sx=x*1.22+rng()*3-1.5,sz=z*1.22+rng()*3-1.5;
        light.rod([x,1,z],[sx,0,sz],.31,mint);
        light.rod([sx,0,sz],[sx,-21-rng()*13,sz],.27,k%2 ? 0x34bde1 : mint);
      }
    } else {
      landmark.post([x,0,z],2.3,1.4,h,ink,6);
      landmark.post([x,h,z],1.89,1.68,.54,gold,6);
      light.stone([x,h+4,z],1.21,4,1.21,tint);
      landmark.rod([x,h,z],[x*1.14,h+10,z*1.14],.24,gold);
      light.rod([x,h,z],[x,0,z],.23,tint);
      if(i%3===1) {
        const [u,,v]=radial(a+tau/12,r*.89,0);
        landmark.rod([x,h,z],[u,8,v],.09,gold);
        for(let j=1;j<8;j++) {
          const c=[x+(u-x)*j/8,h+(8-h)*j/8,z+(v-z)*j/8];
          light.stone(c,.23,1.28,.23,j%2 ? gold : tint);
        }
      }
    }
    const piece=new T.Group();
    piece.add(landmark.mesh(),light.mesh(true));
    landmarks.push({piece,x:x+plan.x,z:z+plan.z});
    root.add(piece);
  }
  w.post([0,.08,0],2.76,2.5,.22,stone,16);
  glow.ring(2.17,.22,.31,tint);
  const relic=workshop();
  relic.stone([0,0,0],.77,1.54,.77,sun);
  for (let i=0;i<8;i++){
    const [x,,z]=radial(i*tau/8,1.18,0);
    relic.rod([x,.84,z],[x,-.81,z],.065,gold);
    relic.stone([x,-.82,z],.15,.51,.15,tint);
  }
  const chime=relic.mesh(true);
  const halo=new T.Mesh(new T.TorusGeometry(5,.18,6,64),new T.MeshBasicMaterial({color:tint}));
  halo.position.y=23;
  const beam=new T.Mesh(new T.CylinderGeometry(.31,.64,43,8),new T.MeshBasicMaterial({
    transparent:true,opacity:.35,depthWrite:false,color:tint,blending:T.AdditiveBlending}));
  beam.position.y=21.5;
  const terrain=w.mesh();
  terrain.receiveShadow=true;
  root.add(terrain,glow.mesh(true),chime,halo,beam);
  const seal=sealArt(plan);
  root.add(seal.root);
  function animate(site,air,cam,t,claimed) {
    chime.visible=!claimed;
    chime.position.y=2.5+.3*sin(t*2);
    chime.rotation.y=t;
    halo.rotation.y=t*.44;
    halo.rotation.x=.32*sin(t);
    halo.material.color.setHex(claimed?mint:plan.tint);
    beam.visible=!claimed && !site.active;
    seal.animate(site,air,cam,t,claimed);
  }
  return {root,landmarks,animate};
}

// Wings hinge independently. The eye instead turns two copper gyroscopes.
function sentinel(type) {
  const body=workshop(), root=new T.Group(), wings=[];
  const eye=type==="eye", ray=type==="ray", tint=eye ? 0xff4580 : ray ? 0x46eafa : 0xff863a;
  if (eye) {
    body.stone([0,0,0],3.15,3.15,3.15,0x321648,12);
    body.stone([0,0,2.65],1.89,1.88,.85,tint,12);
    body.stone([0,0,3.36],.65,1.37,.34,ink);
    for(let i=0;i<2;i++) {
      const hoop=new T.Mesh(new T.TorusGeometry(4+i,.18,6,48),new T.MeshBasicMaterial({color:i ? gold : tint}));
      root.add(hoop); wings.push(hoop);
    }
    for(let i=0;i<10;i++) {
      const a=i*tau/10;
      body.stone([3.6*sin(a),3.6*cos(a),0],.45,.91,.55,gold);
    }
  } else {
    body.stone([0,0,0],1.08,.93,2.2,ray ? 0x3c5281 : 0x711c3b);
    body.stone([0,.17,1.57],.64,.51,1.1,gold);
    for (const s of [-1,1]) {
      body.stone([s*.61,.35,1.18],.22,.24,.42,sun);
      body.rod([s*.52,.15,-.67],[s*1.14,.24,-3.86],.12,tint);
      const w=workshop();
      for(let i=0; i<6; i++) {
        const a=[s*.55,0,1.2-i*.46], b=[s*.55,0,.51-i*.46];
        const tip=[s*((ray?6.5:5)-i*.43),.49-.18*i,(ray?1.1:.1)-i*.74];
        w.face(a,b,tip,[ink,i%2 ? tint : 0x7f4774,tint]);
        w.rod(a,tip,.064,i%2 ? gold : tint);
      }
      const wing=w.mesh(true);
      wings.push(wing); root.add(wing);
    }
  }
  const warning=new T.Mesh(new T.TorusGeometry(1,.067,5,36),new T.MeshBasicMaterial({color:0xff3636}));
  const bar=new T.Group();
  const hp=new T.Mesh(new T.PlaneGeometry(4,.28),new T.MeshBasicMaterial({color:0xff6984}));
  const bg=new T.Mesh(new T.PlaneGeometry(4.25,.51),new T.MeshBasicMaterial({color:ink}));
  hp.position.z=.04; bar.position.y=eye?6:2.8;
  bar.add(bg,hp);
  const core=body.mesh(true);
  const lock=workshop();
  for(let i=0;i<4;i++){
    const a=(i+.5)*tau/4,r=eye?5.6:3.5;
    const edge=(u,k)=>[sin(u)*k,cos(u)*k,0];
    lock.face(edge(a-.07,r),edge(a+.07,r),edge(a,r-.85),mint);
  }
  const sight=lock.mesh(true);
  root.add(core,warning,bar,sight);
  function animate(foe,t,air,cam) {
    root.visible=!!foe.hp;
    if (!root.visible) return;
    root.position.set(foe.x,foe.y,foe.z);
    root.rotation.y=Math.atan2(air.x-foe.x,air.z-foe.z);
    bar.quaternion.copy(root.quaternion).invert().multiply(cam.quaternion);
    hp.material.color.setHex(air.target===foe ? 0xffdd7c : 0xff6984);
    hp.scale.x=foe.hp/foe.health;
    hp.position.x=2*(hp.scale.x-1);
    sight.visible=air.target===foe;
    sight.quaternion.copy(bar.quaternion);
    sight.scale.setScalar(1+.05*sin(6*t));
    warning.quaternion.copy(bar.quaternion);
    warning.material.color.setHex(foe.wait<.26?0xffb458:0xff293b);
    warning.visible=foe.wait<.8;
    warning.scale.setScalar((eye?4:2)+foe.wait*3);
    core.material.color.setScalar(foe.flash>0 ? 3.4 : 1);
    for(let j=0;j<2;j++) {
      if(eye) wings[j].rotation.set(.65,t*(j?1:-1),t);
      else wings[j].rotation.z=(j?1:-1)*sin(t*(ray ? 3 : 6))*.51;
    }
  }
  return {root,animate};
}

function cloudbank() {
  const rng=random(307), w=workshop();
  w.post([0,-5,0],445,445,.1,0xb3b7e4,64);
  for(let i=0;i<520;i++){
    const [x,,z]=radial(i*2.39996,Math.sqrt(i)*17,0);
    const r=rng()*19+16,h=rng()*7+3;
    w.stone([x,-3,z],r,h,.84*r,0xb5c0e1);
    w.stone([x+2,1,z],r*.78,h*.73,.66*r,i%3 ? 0xeddfed : 0xffefdc);
  }
  for(let i=0;i<215;i++){
    const [x,,z]=radial(i*2.4,Math.sqrt(i)*26,0);
    const h=5+rng()*14;
    for(let j=-1;j<2;j++) {
      const height=h*(1-.4*Math.abs(j));
      w.stone([x+j*9,5,z],14,height,14,j%2 ? 0xe7e6fb : 0xfff4ed,9);
    }
  }
  return w.mesh(true);
}

export function cloudArt(parent, sites, gates=[]) {
  const root=new T.Group(), sea=cloudbank();
  // The cloud deck occludes the valley. Keep sky scenery beside it so
  // the renderer can skip the entire valley subtree for this pass.
  if (parent.parent) {
    root.position.copy(parent.position);
    parent.parent.add(root);
  } else parent.add(root);
  const wake=slipstream(root.parent);
  wake.trail.position.copy(root.position);
  root.add(sea);
  root.visible=false;
  const country=highCountry(root,gates), waves=wavePool(root);
  const views=sites.map(site=>{
    const view=site.plan.pack ? roost(site.plan) : summit(site.plan);
    const guards=site.foes.map(f=>site.plan.pack ? prowler(f.type) : sentinel(f.type));
    root.add(view.root,...guards.map(g=>g.root));
    return {...view,guards};
  });
  const sparks=[],forward=new T.Vector3(0,0,1),velocity=new T.Vector3();
  const bolt=new T.Mesh(new T.OctahedronGeometry(.67),new T.MeshBasicMaterial({color:0xff4163}));
  const shell=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xff9658,wireframe:true}));
  const tail=new T.Mesh(new T.ConeGeometry(.39,2.8,5),new T.MeshBasicMaterial({color:0xff924e,transparent:true,opacity:.72,depthWrite:false}));
  tail.rotation.x=-Math.PI/2; tail.position.z=-1.6;
  bolt.add(shell,tail); bolt.visible=false; root.add(bolt);
  const beam=new T.Mesh(new T.CylinderGeometry(.049,.16,1,7),new T.MeshBasicMaterial({color:sun}));
  const up=new T.Vector3(0,1,0), v=new T.Vector3();
  beam.visible=false; root.add(beam);
  // The same three low-poly hoops carry the whale's note or break up
  // the edge of the drake's flame. They live for the whole flight.
  const ripple = new T.Mesh(new T.TorusGeometry(1,.065,4,10),new T.MeshBasicMaterial({color:mint}));
  const rings = [ripple,ripple.clone(),ripple.clone()];
  root.add(...rings);
  let flash=0, song=false, hot=false;
  function fire(air,target,whale,close,chain) {
    song=whale;
    hot=close && !whale;
    const h=air.foot?1.3:2;
    v.set(target.x-air.x,target.y-air.y-h+(air.foot?1.4:0),target.z-air.z);
    beam.position.set(air.x,air.y+h,air.z).addScaledVector(v,.5);
    beam.scale.y=v.length();
    beam.quaternion.setFromUnitVectors(up,v.normalize());
    beam.material.color.setHex(chain ? sun : whale ? mint : hot ? 0xffdd72 : 0xff912f);
    ripple.material.color.setHex(whale ? 0xbde9ff : 0xff752d);
    flash=whale ? .26 : .17;
  }
  function render(air,t,dt,cam,chimes,quiet=false,horse) {
    wake.update(air,horse,dt,quiet);
    root.visible=!!air && air.y>=cloudLine && !air.rising && parent.visible;
    if (!root.visible) { flash=0; return; }
    country(air,t,quiet);
    waves.animate(dt,cam,quiet);
    sea.position.set(air.x*.66,Math.min(cloudLine-5,air.y-26),air.z*.66);
    beam.visible=flash>0;
    const progress=1-flash/(song ? .26 : .17);
    beam.scale.x=beam.scale.z=Math.max(.1,1-progress)*(song ? .7 : hot ? 3.6 : 2);
    for (let i=0;i<rings.length;i++) {
      const ring=rings[i];
      ring.visible=flash>0;
      if (!ring.visible) continue;
      const u=(progress+i*.24)*.66;
      ring.position.copy(beam.position).addScaledVector(v,(u-.5)*beam.scale.y);
      ring.quaternion.copy(beam.quaternion);
      ring.rotateX(-Math.PI/2);
      ring.rotateZ(i+progress);
      ring.scale.setScalar((song ? .42+u : .14+u*(hot ? .88 : .49))*(1-progress*.55));
    }
    flash-=dt;
    let n=0;
    sites.forEach((site,i)=>{
      const view=views[i], here=distance(site.plan,air)<390, claimed=chimes.includes(site.plan.id);
      view.root.visible=here;
      // Cut away only the trees or spires between the lens and a low rider.
      if (here) for (const marker of view.landmarks) {
        const x=cam.position.x-parent.position.x-air.x, z=cam.position.z-parent.position.z-air.z;
        const dx=marker.x-air.x,dz=marker.z-air.z;
        const k=Math.max(0,Math.min(1,(x*dx+z*dz)/Math.max(.01,x*x+z*z)));
        marker.piece.visible=air.y>site.plan.y+19 || Math.hypot(dx-x*k,dz-z*k)>5;
      }
      if (here) view.animate(site,air,cam,t,claimed);
      view.guards.forEach((guard,j)=>{
        guard.root.visible=site.active && !site.clear;
        if (guard.root.visible) guard.animate(site.foes[j],t,air,cam);
      });
      for (const s of site.shots) {
        if (!sparks[n]) { sparks[n]=bolt.clone(); root.add(sparks[n]); }
        const spark=sparks[n++];
        spark.visible=true;
        spark.position.set(s.x,s.y,s.z);
        spark.quaternion.setFromUnitVectors(forward,velocity.set(s.vx,s.vy,s.vz).normalize());
        spark.children[0].rotation.set(t*2,t*5,t);
        spark.scale.setScalar(s.type==="eye"?1.25:1);
      }
    });
    for(;n<sparks.length;n++) sparks[n].visible=false;
  }
  function hide() {
    root.visible=wake.trail.visible=false;
    flash=0;
    wake.update(null);
  }
  return {root,render,fire,hide,burst:waves.burst,dispose(){
    disposeMoonArt(wake.trail);
    disposeMoonArt(root);
  }};
}
