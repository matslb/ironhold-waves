import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { seededRandom } from "../core/math.js";
import { caveSection } from "./caverns.js";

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
  return {face,spire,finish};
}

export function caveMouth(plan) {
  const random = seededRandom(plan.id);
  const {face,spire,finish}=stonework(random);
  for (const side of [-1,1]) {
    for (let i=0;i<4;i++) spire(side*(2.35+i*.66),-2,-.5+random(),1.6,.5,7-i*.86,plan.rock,false,-side*.65);
    spire(side*1.55,0,1.1,.25,0,2,plan.glow,true,side*.34);
    spire(side*1.94,0,1.22,.19,0,1.23,plan.accent,true,side*.22);
  }
  spire(0,3,-.38,2.86,1,2.5,plan.rock,false,.32,.67);
  face([-2,-1,0],[2,-1,0],[2,3.7,0],[-2,3.7,0],0x080911,true);
  spire(0,3.4,1.15,.44,0,.95,plan.glow,true);
  return finish();
}

export function caveInterior(plan) {
  const random=seededRandom(plan.id+"stone");
  const {face,spire,finish}=stonework(random);
  let previous;
  for (const [i,s] of plan.sections.entries()) {
    const {x,y,width:w,height:h}=s, z=-i*2;
    const row=[[x-w,y,z],[x,y,z],[x+w,y,z]];
    for (const side of [1,-1]) {
      const high=[x+side*w*.53,y+h,z];
      const mid=[x+side*(w+random()*1.7),y+h*.48,z];
      if (side===1) row.push(mid,high,[x,y+h+random()*1.6,z]);
      else row.push(high,mid);
      const edge=x+side*(w-.2);
      spire(edge,y+h*.8,z,.9,0,-1-random()*4,plan.rock,false,-side*.7);
      spire(edge,y-.6,z,1.13,.36,1+random()*2,plan.rock,false,side*.26);
      if (random()<.44) continue;
      const size=.45+random()*1.1;
      const hue=random()<.7 ? plan.glow : plan.accent;
      if (plan.id==="glowroot") {
        for (let j=1;j<=3;j++) {
          const r=size*j*.2, xx=edge-side*j*.35;
          spire(xx,y-.2,z+j*.36,r*.41,r*.25,2*r,0xb8a4c1);
          spire(xx,y+2*r-.2,z+j*.36,r,.22*r,r*.67,hue,true);
        }
      } else if (plan.id==="amber") {
        for (let j=0;j<4;j++) spire(edge-side*.39*j,y-.52,z,.68,.61,size*(4-j),j===1?hue:plan.floor,j===1);
      } else if (plan.id==="undertow") {
        spire(edge-side*.85,y+.03,z,1.19,1.22,.034,0x196c96,true,0,1.36);
        for (let j=0;j<3;j++) spire(edge-side*j*.39,y+.03,z,.09,.06,size*(j+1),hue,true,side*.18);
      } else {
        for (let j=0;j<3;j++) spire(edge-side*j*.32,y-.2,z,.44,0,size*(4-j),hue,true,-side*size);
      }
    }
    if (previous) for (let j=0;j<row.length;j++) {
      const k=(j+1)%row.length;
      face(previous[j],previous[k],row[k],row[j],j<2 ? plan.floor : plan.rock);
    }
    if (!i || i===plan.sections.length-1) {
      for (let j=0;j<row.length;j++) face(row[j],row[(j+1)%row.length],[x,y+h*.5,z],[x,y+h*.5,z],plan.rock);
    }
    // Broken scree and a trail of flecks follow the dip of the rock.
    for (let j=0;j<5;j++) {
      const dx=(random()-.5)*w*1.8, size=.06+random()*.21;
      const dz=random()*2;
      spire(x+dx,caveSection(plan,-z+dz).y-.04,z-dz,size,size*.54,.05+size*.28,
        j===0 && i%3===0 ? plan.glow : plan.rock,j===0 && i%3===0);
    }
    previous=row;
  }
  for (const {x,d,r} of plan.columns) {
    const {y,height}=caveSection(plan,d);
    if (plan.id==="glowroot") {
      // A giant bracket fungus grows up the face of each column.
      spire(x,y-.5,-d,r+.4,r*.63,height+1,0x554157);
      for (let i=0;i<10;i++) {
        const a=i*2.4, xx=x+Math.sin(a)*r, zz=-d+Math.cos(a)*r;
        const size=1+random()*1.4;
        spire(xx,y+2.85+i*.84,zz,size,.67*size,.28,plan.glow,true);
        spire(xx,y+3.13+i*.84,zz,size,.38,.55,0x9061a6);
      }
    } else if (plan.id==="amber") {
      // Hexagonal basalt chimneys split around a seam of hot amber.
      for (let i=0;i<10;i++) {
        const a=i*2.4, xx=x+Math.sin(a)*r*.77, zz=-d+Math.cos(a)*r*.77;
        const h=2.3+random()*6.2;
        spire(xx,y-.5,zz,1.3,1.1,h,plan.rock);
        spire(xx,y+h-.5,zz,1.1,1.1,.2,plan.glow,true);
        spire(xx,y+h-.3,zz,1.1,1,1.23,plan.floor);
      }
      spire(x,y,-d,r*.82,r*.51,height,plan.rock);
    } else if (plan.id==="undertow") {
      // Patinated bells and a shallow reflecting pool in the choir.
      spire(x,y-.4,-d,r,r*.7,height,plan.rock);
      spire(x,y+.018,-d,r+2,r+2,.015,0x126288,true);
      spire(x,y+.05,-d,r+.29,r*.73,4,0x468b90);
      for (const h of [.2,.62,3.8]) spire(x,y+h,-d,r+.35-h*.16,r+.3-h*.16,.14,plan.accent,true);
      spire(x,y+4,-d,r*.78,r*.48,1,0xad7d47);
    } else {
      spire(x,y-.6,-d,r+.3,r*.72,height,0x292839);
      for (let j=0;j<10;j++) {
        const a=j*2.4, dx=Math.sin(a);
        const xx=x+dx*r, zz=-d+Math.cos(a)*r;
        const h=2+5*random();
        spire(xx,y-.3,zz,.86,.62,h,0x6459a9,false,dx);
        spire(xx+dx,y+h-.3,zz,.62,0,1.6,plan.accent,true,dx*.32);
      }
    }
    for (let i=0;i<9;i++) {
      const a=i*2.39996;
      spire(x+Math.sin(a)*r,y-.16,-d+Math.cos(a)*r,.28,0,random()*3+1,plan.glow,true,.2);
    }
  }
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
  const lantern = new THREE.PointLight(plan.glow,32,17,1.6);
  root.add(lantern);
  return {root,update(player,site,time) {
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
        if (plan.id==="glowroot") {
          spire(x,.1,z,.13,.08,.7-i*.13,0xf2ce9f);
          spire(x,.8-i*.13,z,.4-i*.07,.09,.2,plan.glow,true);
        } else if (plan.id==="undertow") {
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
