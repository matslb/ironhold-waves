import * as T from "../vendor/three-0.160.0.module.min.js";
import { seededRandom } from "../core/math.js";
import { workshop } from "./moonArt.js";
import { crags, shard } from "./skyStrata.js";
import { landmark, distantRim } from "./skyLandmarks.js";

const tau=Math.PI*2,{sin,cos}=Math;
const colours={
  bell:  [0x94cd69,0x46796b,0x867363,0x37334c,0xff8aa2,"grass"],
  tide:  [0xa4ddbe,0x319899,0x407591,0x313d64,0x6ef9ee,"stone"],
  crown: [0x8e86ba,0x4c4e88,0x58558a,0x302846,0xbfa0ff,"stone"],
  fern:  [0x95c63e,0x277968,0x48735c,0x292e48,0xffbd7b,"grass"],
  ice:   [0xf3f8ff,0x84c0ef,0x5680bf,0x393d70,0x97f5ff,"snow"],
  ember: [0xb55c43,0x53344a,0x6c3d3d,0x34243a,0xff872b,"stone"]
};

// Fissures follow the final frozen (or molten) river out over the rim.
function crack(w,light,a,length,kind,random) {
  const ice=kind==="ice";
  const point=(r,dx,h)=>[r*sin(a)+dx*cos(a),h,r*cos(a)-dx*sin(a)];
  let edge=0;
  for(let j=0;j<7;j++) {
    const next=(random()-.5)*2.7;
    const from=3.6+(length-6.6)*j/7, to=from+(length-6.6)/7;
    const draw=(batch,r,y,color)=>{
      const h=j===0 ? 0 : r;
      batch.quad(point(from,edge-h,y),point(to,next-r,y),point(to,next+r,y),point(from,edge+h,y),color);
    };
    draw(w,.32,.017,ice ? 0x387294 : 0x3c2332);
    draw(light,.115,.026,ice ? 0x94eeff : j%3 ? 0xff8526 : 0xffce65);
    if(j%2) light.face(point(from,edge,.031),point(from+.56,edge+.12,.031),point(to,next+2,.031),ice ? 0x83dfee : 0xff6735);
    edge=next;
  }
}

function flowerPatch(w,x,z,r,kind,random) {
  const bloom=kind==="bell" ? 0xffb7cc : 0xffbc52;
  for(let k=0;k<7;k++) {
    const a=k*2.4, b=a+.76, h=(.19+random()*.66)*r, s=.11*r;
    const p=[x+cos(a)*h*.75,h,z+sin(a)*h*.75];
    w.face([x-s*cos(b),0,z-s*sin(b)],[x+s*cos(b),0,z+s*sin(b)],p,
      [0x255847,0x548533,k%2?0xbccd4a:0x9ed753]);
    if(k===3 && random()<.74) {
      for (let i=0;i<5;i++) {
        const petal=t=>[p[0]+.19*r*sin(t),p[1]+.1*r,p[2]+.19*r*cos(t)];
        w.face(p,petal(i*tau/5),petal((i+.86)*tau/5),bloom);
      }
      w.face([p[0]-.048,p[1]+.033,p[2]],[p[0]+.048,p[1]+.033,p[2]],[p[0],p[1]+.033,p[2]-.058],0xffcf55);
    }
  }
}

function undergrowth(plan,kind,palette,rim,random) {
  const root=new T.Group(),w=workshop(), light=workshop();
  const {high,stone,shade,accent}=palette;
  const meadow=kind==="bell" || kind==="fern";
  // Keep taller clusters in the apron beyond the walkable boundary.
  for(let i=0;i<rim.length;i++) {
    const r=rim[i],a=i*tau/rim.length;
    if (meadow) {
      const bunch=1+Math.floor(6*random());
      for (let j=0;j<bunch;j++) {
        const d=r*(.52+.44*random()),b=a+.1*random();
        flowerPatch(w,d*sin(b),d*cos(b),.42+random()*d/r,kind,random);
      }
    } else if (kind==="ice" || kind==="ember") {
      if(i%9===2 && r>15) crack(w,light,a,r,kind,random);
      if (i%2===0) {
        const h=.46+random()*1.6;
        shard(w,(r-.6)*sin(a),-.2,(r-.6)*cos(a),.49,h,.54*sin(a),shade,accent);
      }
    } else if (i%4===0) {
      const x=(r-2)*sin(a),z=(r-2)*cos(a);
      w.post([x,0,z],.68,.54,.85,stone,6);
      w.post([x,.85,z],.65,.66,.19,0xdfab5f,6);
      light.stone([x,1.35,z],.29,.55,.29,accent,6);
    }
    // Broken scree instead of a uniform border of stones.
    if (random()<.62) for(let j=0;j<3;j++) {
      const k=.31+random()*.82,d=r-random()*1.35,b=a+j*.027;
      const x=d*sin(b),z=d*cos(b);
      shard(w,x,-.31,z,k,k*(j===0?1.38:.97),.15*sin(a),shade,j?stone:high,5);
    }
    const spot=(u,r,h)=>[sin(u)*r,h,cos(u)*r];
    // Leaf litter or rubble, including small details at the player's feet.
    for (let j=0;j<5;j++) {
      const b=a+random()*.13, d=3+random()*(r-5);
      const u=spot(b,d,.024);
      const s=.05+.13*random();
      w.face(u,[u[0]+s,.028,u[2]+s],[u[0]-s*.51,.028,u[2]+s*1.6],meadow && j===0?accent:j%3?high:shade);
    }
  }
  root.add(w.mesh());
  if (!meadow) root.add(light.mesh(true));
  return root;
}


// Bake soft contact shadows under the tallest rim features. The game can
// disable shadow maps on handheld screens without losing the tree line.
function shadeRim(mesh,landmarks) {
  const {position,color}=mesh.geometry.attributes;
  for(let i=0;i<position.count;i++) {
    const x=position.getX(i),z=position.getZ(i);
    let shade=1;
    for(const {piece} of landmarks) {
      const dx=x-.92*piece.position.x,dz=z-.92*piece.position.z;
      const width=5*piece.scale.x;
      const d=Math.min(1,(dx*dx+dz*dz)/(width*width));
      shade=Math.min(shade,.39+.61*d);
    }
    color.setXYZ(i,color.getX(i)*shade,color.getY(i)*shade,color.getZ(i)*(.18+.82*shade));
  }
}

// Motes move in the same local coordinate frame as the cliffs and arches.
function drifts(landmarks,kind,tint) {
  const falls=kind==="tide", down=kind==="ice" || kind==="bell";
  const count=falls ? 160 : 88;
  const geo=new T.BufferGeometry();
  const points=new T.BufferAttribute(new Float32Array(count*3),3);
  points.setUsage(T.DynamicDrawUsage);
  geo.setAttribute("position",points);
  const material=new T.PointsMaterial({color:falls || kind==="ice" ? 0xeaffff:tint,
    size:falls ? .34 : .14,transparent:true,opacity:.87,depthWrite:false});
  const spray=new T.Points(geo,material);
  spray.frustumCulled=false;
  function drift(t) {
    for(let i=0;i<count;i++) {
      const {piece}=landmarks[i%landmarks.length];
      const p=piece.position,a=piece.rotation.y;
      const u=(i*.618+t*(falls ? .53 : .14))%1;
      if (falls) {
        const x=sin(i*2.39+cos(i*2.3))*1.84,z=.66+5*u;
        points.setXYZ(i,p.x+x*cos(a)+z*sin(a),9.5-36*u*u,p.z-x*sin(a)+z*cos(a));
      } else {
        const y=.24+7*(down ? 1-u : u);
        const s=.84-.14*sin(i*5.1);
        points.setXYZ(i,p.x*s+1.23*sin(t+i),y,p.z*s+1.47*cos(i*27+t*.64));
      }
    }
    points.needsUpdate=true;
  }
  return {spray,drift};
}

export function mountain(plan) {
  const kind=plan.biome || plan.id;
  const [high,low,stone,shade,accent,grain]=colours[kind];
  const palette={high,low,stone,shade,accent,grain};
  const random=seededRandom("summit:"+plan.id);
  const rim=plan.rim || Array(48).fill(plan.radius);
  const {root,surface}=crags(plan,palette,rim,random);
  root.position.set(plan.x,plan.y,plan.z);
  const trim=undergrowth(plan,kind,palette,rim,random);
  root.add(trim);
  const landmarks=[],near=new T.Group();
  const count=kind==="tide" ? 5 : plan.pack ? 6 : 8;
  for(let i=0;i<count;i++) {
    const base=(Math.round(i*rim.length/count)+(kind==="bell" || plan.pack ? Math.round(random()*2-1) : 0)+rim.length)%rim.length;
    let j=base;
    if(plan.rim) {
      // Wild roosts keep their asymmetric inlets open for a landing run.
      for(const k of [-2,-1,1,2]) {
        const test=(base+k+rim.length)%rim.length;
        if(rim[test]>rim[j]) j=test;
      }
      if(rim[j]<plan.radius*.67) continue;
    }
    const a=j*tau/rim.length, r=rim[j]-.68;
    const x=r*sin(a), z=r*cos(a);
    const piece=landmark(plan,kind,random);
    piece.position.set(x,0,z);
    piece.rotation.y=kind==="tide" ? a : a+.19*random()-.095;
    piece.scale.setScalar(kind==="tide" ? 1 : .67+.47*random());
    landmarks.push({piece,x:x+plan.x,z:z+plan.z});
    near.add(piece);
  }
  shadeRim(surface,landmarks);
  const far=distantRim(landmarks);
  root.add(near,far);
  far.visible=false;
  const {spray,drift}=drifts(landmarks,kind,accent);
  trim.add(spray);
  function animate(site,air,cam,t) {
    const distance=Math.hypot(air.x-plan.x,air.z-plan.z);
    trim.visible=distance<106;
    near.visible=distance<112;
    far.visible=!near.visible;
    if (trim.visible) drift(t);
  }
  return {root,landmarks,animate};
}
