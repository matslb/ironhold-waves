import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { seededRandom } from "../core/math.js";
import { caveSection } from "./caverns.js";
import { carveScenery } from "./cavernScenery.js";
import { carveDivides } from "./caveDivides.js";
import { carveEntrance } from "./caveEntrance.js";

// Batch the rock, glints and formations by material. All measurements are
// local to the cave mouth, including the sloped floor sampled by combat.
function stonework(random) {
  const root = new THREE.Group();
  const layers = [{points:[],colors:[]},{points:[],colors:[]}];
  function tri(a,b,c,hue,lit=false) {
    const layer = layers[+lit];
    const tint = new THREE.Color(hue).multiplyScalar(.74+random()*.45);
    layer.points.push(...a,...b,...c);
    for (let i=0;i<3;i++) layer.colors.push(tint.r,tint.g,tint.b);
  }
  function face(a,b,c,d,hue,lit) {
    tri(a,b,c,hue,lit);
    tri(a,c,d,hue,lit);
  }
  function spire(x,y,z,base,tip,h,hue,lit=false,lean=0,depth=1) {
    const ring = (r,top) => Array.from({length:7},(_,i)=>{
      const a=i*Math.PI*2/7;
      return [x+Math.cos(a)*r+lean*top,y+h*top,z+Math.sin(a)*r*depth];
    });
    const low=ring(base,0), high=ring(tip,1);
    for (let i=0;i<7;i++) {
      const j=(i+1)%7;
      face(low[i],low[j],high[j],high[i],hue,lit);
      if (tip) tri(high[i],high[j],[x+lean,y+h,z],hue,lit);
      if (base) tri(low[j],low[i],[x,y,z],hue,lit);
    }
  }
  function finish() {
    layers.forEach(({points,colors},i)=>{
      if (!points.length) return;
      const g = new THREE.BufferGeometry();
      g.setAttribute("position",new THREE.Float32BufferAttribute(points,3));
      g.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
      g.computeVertexNormals();
      const Paint = i ? THREE.MeshBasicMaterial : THREE.MeshStandardMaterial;
      const mesh = new THREE.Mesh(g,new Paint({vertexColors:true,side:THREE.DoubleSide}));
      root.add(mesh);
    });
    return root;
  }
  return {tri,face,spire,finish};
}

export function caveMouth(plan, ground=()=>0) {
  const random=seededRandom(plan.id);
  const art=stonework(random);
  carveEntrance(plan,ground,art,random);
  const root=art.finish();
  root.traverse(node=>{
    if (node.material?.isMeshStandardMaterial) {
      node.castShadow=true;
      node.receiveShadow=true;
    }
  });
  return root;
}

export function caveInterior(plan) {
  const random=seededRandom(plan.id+"stone");
  const art=stonework(random);
  const {face,spire,finish}=art;
  carveScenery(plan,art,random);
  carveDivides(plan,{face,spire},random);
  for (const {x,d} of plan.ropes) {
    const {y,height}=caveSection(plan,d);
    spire(x,y,-d,1.2,1.2,.09,0x654032);
    spire(x,y+.09,-d,1,.96,.06,0x80ffb2,true);
    for (const s of [-1,1]) spire(x+s*.48,y,-d,.06,.06,height+3,0xe6bf79);
    for (let n=1;n<height*2;n++) spire(x,y+n*.5,-d,.52,.52,.09,0xcb9959,false,0,.24);
  }
  const root=finish();
  const gems=plan.relics.map(({x,d})=>{
    const art=stonework(random);
    art.spire(0,0,0,.96,.62,1,plan.rock);
    art.spire(0,1,0,.7,.7,.14,0xffcf53,true);
    art.spire(0,1.34,0,0,.45,.7,0xffaf2d,true);
    art.spire(0,2.04,0,.45,0,.7,0xffef95,true);
    const gem=art.finish();
    gem.position.set(x,caveSection(plan,d).y,-d);
    root.add(gem);
    return gem;
  });
  const dust = new THREE.BufferGeometry();
  const motes=[];
  for (let n=0;n<plan.length*4;n++) {
    const d=random()*plan.length,s=caveSection(plan,d);
    motes.push(s.x+(random()-.5)*s.width*1.8,s.y+.45+random()*7,-d);
  }
  dust.setAttribute("position",new THREE.Float32BufferAttribute(motes,3));
  const flecks=new THREE.Points(dust,new THREE.PointsMaterial({color:plan.glow,size:.058,transparent:true,opacity:.72,depthWrite:false}));
  root.add(flecks);
  // Reuse the same floor-conforming ring buffers for each cast. No
  // per-frame mesh creation and no draw calls outside an active warning.
  const rings=[];
  function ring(i,point,radius,hue,opacity,site) {
    if (!rings[i]) {
      const g=new THREE.RingGeometry(.91,1,48);
      const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide}));
      mesh.frustumCulled=false;
      mesh.userData.unit=g.attributes.position.array.slice();
      root.add(mesh);
      rings.push(mesh);
    }
    const mesh=rings[i], unit=mesh.userData.unit, pos=mesh.geometry.attributes.position;
    mesh.visible=true;
    mesh.material.color.setHex(hue);
    mesh.material.opacity=opacity;
    for (let j=0;j<pos.count;j++) {
      const x=point.x-site.x+radius*unit[j*3], z=point.z-site.z+radius*unit[j*3+1];
      pos.setXYZ(j,x,caveSection(plan,-z).y+.14,z);
    }
    pos.needsUpdate=true;
  }
  const lantern = new THREE.PointLight(plan.glow,32,17,1.6);
  root.add(lantern);
  return {root,update(player,site,time) {
    const {cast,spring}=site.run || {};
    let n=0;
    if (plan.raid) plan.relics.forEach((stone,i)=>{
      if (site.mask & (1<<i) || Math.abs(site.z-player.z-stone.d)>28) return;
      const target={x:stone.x+site.x,z:site.z-stone.d};
      ring(n++,target,3.5,site.run?.guards?.[i] ? 0xff8e4c : 0xffd356,.9,site);
      const lock=site.run?.locks?.[i];
      if (lock) ring(n++,target,lock*3.5,0xffea94,.86,site);
    });
    if (spring) ring(n++,spring,6,0x5dff93,.85,site);
    if (cast) {
      const hue={scatter:0xff4033,refuge:0x54daff,haven:0xffc932,sunder:0xff90de}[cast.kind];
      for (const point of cast.marks) {
        ring(n++,point,cast.radius,hue,.95,site);
        const fill=1-cast.left/(cast.kind==="sunder" ? 4.5 : 3.5);
        ring(n++,point,cast.radius*Math.max(.02,fill),hue,.58,site);
      }
    }
    for (;n<rings.length;n++) rings[n].visible=false;
    flecks.position.y=Math.sin(time*.65)*.36;
    gems.forEach((gem,i)=>{gem.visible=!(site.mask & (1<<i));});
    lantern.position.set(player.x-site.x,caveSection(plan,site.z-player.z).y+3.8,player.z-site.z+1);
  }};
}

export function disposeCave(root) {
  root.traverse(node=>{
    if (!node.isMesh && !node.isPoints) return;
    node.geometry.dispose();
    node.material.dispose();
  });
  root.removeFromParent();
}

// The mantle follows the articulated torso on both the host and guests.
const mantles = new Map();
export function dressCaveEnemy(enemy,plan) {
  if (enemy.mantle) return;
  if (enemy.type!==plan.guardian) {
    // Lesser creatures grow their habitat’s minerals on their moving rig.
    const key=plan.id+"-brood";
    if (!mantles.has(key)) {
      const {spire,finish}=stonework(seededRandom(key));
      for (const side of [-1,1]) {
        spire(.26*side,.11,.08,.13,0,.49,plan.glow,true,.21*side);
        spire(.24*side,.09,.24,.09,0,.31,plan.accent,true,.29*side);
        if (plan.id==="glowroot") spire(.4*side,.45,.08,.25,.055,.15,plan.glow,true);
      }
      mantles.set(key,finish());
    }
    enemy.mantle=mantles.get(key).clone();
    (enemy.chest || enemy.floatRoot || enemy.neckPivot || enemy.body || enemy.group).add(enemy.mantle);
    return;
  }
  if (!mantles.has(plan.id)) {
    const {spire,finish}=stonework(seededRandom(plan.id));
    for (const side of [-1,1]) {
      for (let i=0;i<3;i++) {
        const x=side*(.3+i*.14), z=.28-i*.2;
        if (plan.biome==="briar") {
          spire(x,.1,z,.13,.08,.7-i*.13,0xf2ce9f);
          spire(x,.8-i*.13,z,.4-i*.07,.09,.2,plan.glow,true);
        } else if (plan.biome==="swamp") {
          spire(x*1.3,.56,z,.23,.085,1.25-i*.23,0x97623a);
          spire(x*1.3,1.81-i*.23,z,.12,.1,.13,plan.glow,true);
        } else {
          spire(x,.25,z,.155,0,1.06-i*.15,i===1 ? plan.accent : plan.glow,true,side*.56);
        }
      }
    }
    mantles.set(plan.id,finish());
  }
  enemy.mantle=mantles.get(plan.id).clone();
  (enemy.chest || enemy.group.children[0]).add(enemy.mantle);
}
