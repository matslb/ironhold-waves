import * as T from "../vendor/three-0.160.0.module.min.js";
import { workshop, swimmer, disposeMoonArt } from "./moonArt.js";
import { dyes, designs } from "./mountFinery.js";
import { cloudLine, distance } from "./skyIsles.js";
import { mountain } from "./skyTerrain.js";
import { furnish } from "./skyWildArt.js";
import { prowler, sentinel } from "./skyCreatures.js";
import { highCountry, wavePool, slipstream } from "./skyJourney.js";

const tau=2*Math.PI, {sin,cos}=Math;
const gold=0xffbf58, sun=0xfff5b1, mint=0x74fff0;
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

// Overlapping, scalloped cloud tops. The gradient across each bank is
// baked once, then the clock tints the whole layer along with the horizon.
function cloudbank() {
  const rng=random(307), w=workshop();
  w.post([0,-6,0],515,515,.1,0x929ecc,64);
  function roll(x,y,z,r,h,n) {
    const ring=(i,k,v)=>{
      const a=tau*i/n;
      return [x+r*k*sin(a)+v*h*.27,y+v*h,z+r*k*cos(a)*.79];
    };
    const peak=ring(0,0,1);
    const shade=i=>sin(tau*i/n-.48)>.2?0xeae4f3:0xc7cfea;
    for(let i=0;i<n;i++) {
      const a=ring(i,1,0), b=ring(i+1,1,0);
      const c=ring(i,.72,.72), d=ring(i+1,.72,.72);
      const l=shade(i), m=shade(i+1);
      w.face(a,b,c,[0x929ecc,0x929ecc,l]);
      w.face(c,b,d,[l,0x929ecc,m]);
      w.face(c,d,peak,[l,m,0xfff4e2]);
    }
  }
  for(let i=0;i<300;i++) {
    const [x,,z]=radial(i*2.39996,Math.sqrt(i)*25,0);
    const r=32+rng()*17, h=9+rng()*10;
    roll(x,-6,z,r,h,10);
    // Overlapping banks of different lengths break up the spiral grid.
    if (i%3) {
      roll(x+10,0,z-6,r*.62,h*(.63+rng()*.47),9);
      roll(x-11,0,z+4,r*.46,h*.57,8);
    }
  }
  return w.mesh(true);
}

// A hot centre, spiral fins and a tapered streak all share a single mesh.
// A full Tempest Eye fan costs one draw per missile, even from head on.
function firebolt() {
  const w=workshop(), n=12;
  const point=(angle,r,z)=>[r*cos(angle),r*sin(angle),z];
  const red=0xe62b54, flame=0xff8036;
  for(let i=0;i<n;i++) {
    const a=i*tau/n, b=a+tau/n;
    const u=point(a,.6,0), v=point(b,.6,0);
    w.face([0,0,.77],u,v,[sun,flame,flame]);
    w.face(u,v,[0,0,-3.48],[flame,red,red]);
    const p=point(a,.87,0), q=point(b,.87,0);
    w.quad(p,q,point(b,.76,.025),point(a,.76,.025),red);
    if (i%3===0) {
      const tip=point(a+.42,1.02,-.84);
      w.face(u,tip,point(a,.23,.61),[flame,red,sun]);
      w.face(u,tip,point(a+.82,.32,-2.72),[sun,red,red]);
    }
  }
  return w.mesh(true);
}

export function cloudArt(parent, sites, gates=[], daylight) {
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
  const country=highCountry(root,gates,daylight), waves=wavePool(root);
  const views=sites.map(site=>{
    const view=furnish(mountain(site.plan),site.plan);
    const guards=site.foes.map(f=>site.plan.pack ? prowler(f.type) : sentinel(f.type));
    root.add(view.root,...guards.map(g=>g.root));
    return {...view,guards};
  });
  const sparks=[],forward=new T.Vector3(0,0,1),velocity=new T.Vector3();
  const bolt=firebolt();
  bolt.visible=false;
  root.add(bolt);
  const beam=new T.Mesh(new T.CylinderGeometry(.049,.16,1,7),new T.MeshBasicMaterial({color:sun}));
  const up=new T.Vector3(0,1,0), v=new T.Vector3();
  beam.visible=false; root.add(beam);
  // The same three low-poly hoops carry the whale's note or break up
  // the edge of the drake's flame. They live for the whole flight.
  const ripple = new T.Mesh(new T.TorusGeometry(1,.061,5,24),new T.MeshBasicMaterial({color:mint}));
  const rings = [ripple,ripple.clone(),ripple.clone()];
  root.add(...rings);
  let flash=0, song=false, hot=false;
  function fire(air,target,whale,close,chain) {
    song=whale;
    hot=close && !whale;
    const h=2;
    v.set(target.x-air.x,target.y-air.y-h,target.z-air.z);
    beam.position.set(air.x,air.y+h,air.z).addScaledVector(v,.5);
    beam.scale.y=v.length();
    beam.quaternion.setFromUnitVectors(up,v.normalize());
    beam.material.color.setHex(chain ? sun : whale ? mint : hot ? 0xffdd72 : 0xff912f);
    ripple.material.color.setHex(whale ? 0xbde9ff : 0xff752d);
    flash=whale ? .26 : .17;
  }
  function render(air,t,dt,cam,chimes,quiet=false,horse,heroLevel=1) {
    wake.update(air,horse,dt,quiet);
    root.visible=!!air && air.y>=cloudLine && !air.rising && parent.visible;
    if (!root.visible) { flash=0; return; }
    if (daylight) sea.material.color.copy(daylight);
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
      if (here) view.animate(site,air,cam,quiet ? 0 : t,claimed);
      view.guards.forEach((guard,j)=>{
        guard.root.visible=site.active && !site.clear;
        if (guard.root.visible) guard.animate(site.foes[j],t,air,cam,heroLevel);
      });
      for (const s of site.shots) {
        if (!sparks[n]) { sparks[n]=bolt.clone(); root.add(sparks[n]); }
        const spark=sparks[n++];
        spark.visible=true;
        spark.position.set(s.x,s.y,s.z);
        spark.quaternion.setFromUnitVectors(forward,velocity.set(s.vx,s.vy,s.vz).normalize());
        if (!quiet) spark.rotateZ(t*5);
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
