import { borderBiomes, reservedCourt, trackDistance } from "./borderlands.js";
import { reservedForDelve } from "./delves.js";
import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { seededRandom } from "../core/math.js";
import { bankDistance } from "./watershed.js";
import { observatory } from "./moonwake.js";
import { trails } from "./windTrails.js";
import { inSettlement } from "./settlementScale.js";

const TAU=Math.PI*2;
const cell=v=>Math.floor(v/24);
const key=(x,z)=>x*256+z;

// Use the existing shapes for the younger trees. Stream only nearby clusters
// into each draw. A shared wind clock and the ink pass apply to every instance.
function layer(root,geometry,material,range) {
  const buckets=new Map();
  const transform=new THREE.Object3D(), color=new THREE.Color();
  let mesh, total=0;
  function plant(x,y,z,yaw,w,h,d,tint) {
    const id=key(cell(x),cell(z));
    if(!buckets.has(id)) buckets.set(id,[]);
    transform.position.set(x,y,z);
    transform.rotation.y=yaw;
    transform.scale.set(w,h,d);
    transform.updateMatrix();
    const list=buckets.get(id);
    list.push(...transform.matrix.elements);
    color.setHex(tint).toArray(list,list.length);
  }
  // Allocate once per valley. Instance buffers are
  // reused between updates, including after a fast travel or quality change.
  function allocate() {
    // Only a small part of the ground cover can ever be visible. Bound
    // the upload buffer by the fullest square of neighbouring cells.
    const extent=Math.ceil(range/24), loads=new Map();
    let capacity=0;
    for(const [id,values] of buckets) {
      buckets.set(id,new Float32Array(values));
      const count=values.length/19;
      total+=count;
      if(range>=120) continue;
      for(let dx=-extent;dx<=extent;dx++) for(let dz=-extent;dz<=extent;dz++) {
        const centre=id+key(dx,dz);
        const load=(loads.get(centre)||0)+count;
        loads.set(centre,load);
        capacity=Math.max(capacity,load);
      }
    }
    if(range>=120) capacity=total;
    mesh=new THREE.InstancedMesh(geometry,material,capacity);
    mesh.frustumCulled=false;
    mesh.receiveShadow=true;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(capacity*3),3).setUsage(THREE.DynamicDrawUsage);
    mesh.count=0;
    root.add(mesh);
  }
  function focus(x,z,fast) {
    const r=range*(fast && range<120 ? .72 : 1);
    const matrices=mesh.instanceMatrix, colors=mesh.instanceColor;
    let n=0;
    for(let a=cell(x-r);a<=cell(x+r);a++) for(let b=cell(z-r);b<=cell(z+r);b++){
      const list=buckets.get(key(a,b));
      if(!list) continue;
      for(let i=0;i<list.length;i+=19) {
        const d2=(list[i+12]-x)**2+(list[i+14]-z)**2;
        if(d2>r*r) continue;
        for(let j=0;j<16;j++) matrices.array[16*n+j]=list[i+j];
        if(range<120) matrices.array[16*n+5]*=Math.max(.01,Math.min(1,(1-d2/(r*r))*3.5));
        for(let j=0;j<3;j++) colors.array[3*n+j]=list[i+16+j];
        n++;
      }
    }
    mesh.count=n;
    for(const attr of [matrices,colors]) {
      attr.clearUpdateRanges();
      if(n) attr.addUpdateRange(0,n*attr.itemSize);
      attr.needsUpdate=true;
    }
  }
  return {plant,allocate,focus,dispose:()=>mesh.dispose(),get count(){return total;}};
}

// A clump reads from both sides at ground level. Split leaves into two
// facets with a dark fold along the spine and a sunlit tip.
export function leaves(shrub=false) {
  const position=[], color=[];
  const random=seededRandom(shrub?"fern":"grass");
  function face(a,b,c,shade) {
    position.push(...a,...b,...c);
    for(const value of [.23,.62,1]) color.push(value*shade,value*shade,value*shade);
  }
  const count=shrub?13:11;
  for(let i=0;i<count;i++) {
    const angle=i*2.4, x=Math.cos(angle),z=Math.sin(angle);
    const w=shrub ? .145 : .044, r=shrub ? .07 : random()*.45;
    const y=(shrub ? .46 : .26)*(.65+random());
    const base=[x*r,-.17,z*r];
    const tip=[x*(r+y*.93),y,z*(r+y*.93)];
    if(shrub) {
      const reach=r+y*.6;
      const left=[x*reach-z*w,y*.64,z*reach+x*w];
      const right=[x*reach+z*w,y*.64,z*reach-x*w];
      const crest=[x*reach,y*.82,z*reach];
      tip[1]*=.8;
      face(base,left,crest,1.35);
      face(base,crest,right,.96);
      face(left,tip,crest,1.6);
      face(crest,tip,right,1.2);
    } else face(base,[x*r+z*w,y*.26,z*r-x*w],tip,.83+random()*.68);
  }
  const geom=new THREE.BufferGeometry();
  geom.setAttribute("position",new THREE.Float32BufferAttribute(position,3));
  geom.setAttribute("color",new THREE.Float32BufferAttribute(color,3));
  geom.computeVertexNormals();
  return geom;
}

export function woodland(root,world,{fir,grass,fern,tuft,wood,canopy,height,region,blocked,collider,distance}) {
  const random=seededRandom("woodland:"+world.seed);
  const bark=new THREE.CylinderGeometry(.29,.56,1,7);
  const oak=new THREE.DodecahedronGeometry(1);
  const trunks=layer(root,bark,wood,360);
  const needles=layer(root,fir,canopy,360);
  const crowns=layer(root,oak,canopy,360);
  const blades=layer(root,grass,tuft.material,56);
  const shrubs=layer(root,fern,tuft.material,82);
  const blooms=layer(root,tuft.geometry,tuft.material,53);
  const layers=[trunks,needles,crowns,blades,shrubs,blooms];
  const bounds=[];

  // Index only the road segments that can touch a patch of ground cover.
  const lanes=new Map();
  for(const road of world.roads) {
    const {fromX:a,toX:b,fromZ:c,toZ:d}=road;
    for(let i=cell(Math.min(a,b)-6);i<=cell(Math.max(a,b)+6);i++) {
      for(let j=cell(Math.min(c,d)-6);j<=cell(Math.max(c,d)+6);j++) {
        const id=key(i,j);
        if(!lanes.has(id)) lanes.set(id,[]);
        lanes.get(id).push(road);
      }
    }
  }
  function onRoad(x,z,pad) {
    return lanes.get(key(cell(x),cell(z)))?.some(s=>distance(x,z,s)<s.width*.55+pad);
  }
  const borders=new Map(borderBiomes.map(b=>[b.id,b]));
  function climate(x,z) {
    const local=region(x,z);
    if (borders.has(local)) return local;
    if(Math.hypot(x,z)<312 || Math.abs(z)<120) return local;
    return z<0 ? (x<0?"desert":"briar") : (x<0?"swamp":"mountain");
  }
  // Leave the stone paths bare and keep the longer camera approach free of trunks.
  const paths=(world.caves || []).map(({mouth})=>({
    x:mouth.position.x,z:mouth.position.z,dx:Math.sin(mouth.rotation.y),dz:Math.cos(mouth.rotation.y)
  }));
  function onApproach(x,z,reach,width) {
    return paths.some(p=>{
      const a=x-p.x,b=z-p.z,d=a*p.dx+b*p.dz;
      return d>-2.5 && d<reach && Math.abs(a*p.dz-b*p.dx)<width;
    });
  }
  const neighbours=new Map();
  function plantTree(x,z) {
    if(Math.hypot(x,z)<22 || Math.hypot(x,z)>world.radius-7 || onRoad(x,z,3.6) || onApproach(x,z,15,3.6) || blocked(x,z)) return;
    const type=climate(x,z), y=height(x,z);
    if(type==="desert" || y>27 || Math.abs(height(x+1,z)-height(x-1,z))>1.8 ||
       Math.abs(height(x,z+1)-height(x,z-1))>1.8) return;
    const wx=x+world.origin.x,wz=z+world.origin.z;
    if(world.herbNodes.some(n=>(n.position.x-wx)**2+(n.position.z-wz)**2<9)) return;
    // Reserve enemy home positions, including later wilderness respawns.
    if(world.wilds.seedPoints.some(p=>(p.x-wx)**2+(p.z-wz)**2<9)) return;
    const a=cell(x), b=cell(z);
    for(let u=a-1;u<=a+1;u++) for(let v=b-1;v<=b+1;v++) {
      if(neighbours.get(key(u,v))?.some(p=>(p.x-x)**2+(p.z-z)**2<16)) return;
    }
    const id=key(a,b);
    if(!neighbours.has(id)) neighbours.set(id,[]);
    neighbours.get(id).push({x,z});
    const yaw=random()*TAU, size=.78+random()*.48;
    const conifer=type==="mountain" || (!borders.has(type) && type!=="swamp" && random()<(type==="briar" ? .26 : .57));
    const h=5.5+size*3.3;
    trunks.plant(x,y+h/2-.48,z,yaw,size,h+1,size,0x603c37);
    if(conifer) {
      const snow=type==="mountain" && random()<.63;
      const r=2.74*size;
      for(let i=0;i<3;i++) {
        const w=r*(1-i*.22);
        needles.plant(x,y+h-1.2+i*1.9*size,z,yaw+i*2,w,4.1*size,w,
          i===2 && snow?0xe4eee8:[0x123f4b,0x13605c,0x257760][i]);
      }
    } else {
      const palette=borders.get(type)?.foliage ?? (type==="briar"?[0x163e49,0x296459]:type==="swamp"?[0x256452,0x639445]
        :random()<.16?[0xab4325,0xf29432]:[0x206554,0x689e45]);
      crowns.plant(x,y+h-.24,z,yaw,3.3*size,2.68*size,3.1*size,palette[0]);
      crowns.plant(x+Math.cos(yaw),y+h+1.3*size,z+Math.sin(yaw),yaw,2.67*size,2.19*size,2.4*size,palette[1]);
    }
    const r=.58*size;
    collider(x,z,r,"tree");
    bounds.push(new THREE.Box3(new THREE.Vector3(wx-r,y-1,wz-r),new THREE.Vector3(wx+r,y+h,wz+r)));
  }

  // A few long forest runs at the valley entrances, with seeded stands
  // elsewhere. Keep the line to each final monument open between the flags.
  function stand(x,z,n,spread) {
    for(let j=0;j<n;j++) {
      const angle=random()*TAU, r=spread*Math.sqrt(random());
      const u=x+Math.sin(angle)*r,v=z+Math.cos(angle)*r;
      if(trails.some(t=>Math.hypot(u-t.x,v-t.z)<49) && onRoad(u,v,6)) continue;
      plantTree(u,v);
    }
  }
  for(const [x,z] of [[-34,36],[41,99],[-6,128],[50,162],[-66,-9],[101,-53],
    [127,61],[165,34],[186,60],[-100,103],[240,158],[-215,120],[244,-108]]) stand(x,z,32,23);
  for(let i=0;i<242;i++) {
    const a=random()*TAU,r=Math.sqrt(random())*world.radius;
    stand(Math.sin(a)*r,Math.cos(a)*r,14,13+random()*19);
  }

  // Copses outline the far banks and the paths between the outer courts.
  for (const b of borderBiomes) {
    for (let i=0;i<26;i++) {
      const a=i*2.4, r=Math.sqrt(random())*.92;
      stand(b.x+b.rx*r*Math.cos(a),b.z+b.rz*r*Math.sin(a),9,14);
    }
  }

  const local={x:0,z:0};
  function patch(x,z,edge=false) {
    if (reservedCourt(x,z) || trackDistance(x,z)<2.3) return;
    if ((x-observatory.x)**2+(z-observatory.z)**2<13**2) return;
    if (reservedForDelve(x,z,2) || world.churchyards?.reserved(x,z) || world.wildSites?.reserved(x,z)) return;
    if(Math.hypot(x,z)>world.radius || (Math.abs(x)<14 && Math.abs(z)<8) || onRoad(x,z,.68) || onApproach(x,z,6.6,2.65)) return;
    local.x=world.origin.x+x;
    local.z=world.origin.z+z;
    if(world.villages.some(t=>inSettlement(local,t)) || bankDistance(x,z)<7) return;
    if(world.lakes.some(l=>((local.x-l.x)/l.rx)**2+((local.z-l.z)/l.rz)**2<1.05)) return;
    const y=height(x,z);
    if(y>24) return;
    const type=climate(x,z);
    const dry=type==="desert", alpine=type==="mountain";
    const [sage,bush]=borders.get(type)?.grass ?? [dry?0xe8b459:alpine?0x4e8982:type==="swamp"?0x86ab42:type==="briar"?0x368565:0x78ae42,
      dry?0xb27638:alpine?0x275767:type==="briar"?0x39677b:0x318051];
    const yaw=random()*TAU, size=.71+random()*.69;
    const kind=random();
    if(kind<.055 && !dry && !alpine) blooms.plant(x,y,z,yaw,size,size,size,0xffffff);
    else if(kind<(edge ? .16 : .25)) shrubs.plant(x,y,z,yaw,size,size*(edge ? .76 : 1.12),size,random()<.75?bush:sage);
    else blades.plant(x,y,z,yaw,size,size*(dry ? .8 : 1.27),size,random()<.76?sage:bush);
  }
  for(let i=0;i<6800;i++) {
    const a=random()*TAU, r=Math.sqrt(random())*world.radius;
    const x=Math.sin(a)*r,z=Math.cos(a)*r;
    for(let j=0;j<8;j++) patch(x+random()*10-5,z+random()*10-5);
  }
  for(const road of world.roads) {
    const dx=road.toX-road.fromX,dz=road.toZ-road.fromZ,len=Math.hypot(dx,dz);
    for(let s=random()*.8;s<len;s+=.8) for(const side of [-1,1]) {
      const offset=side*(road.width*.58+.83+random()**2*5);
      patch(road.fromX+(dx*s-dz*offset)/len,road.fromZ+(dz*s+dx*offset)/len,true);
    }
  }
  for(const batch of layers) batch.allocate();
  neighbours.clear();
  lanes.clear();
  let lastX=Infinity,lastZ=Infinity,lastMode;
  function focus(player,fast) {
    const x=player.x-world.origin.x,z=player.z-world.origin.z;
    if(lastMode===fast && (x-lastX)**2+(z-lastZ)**2<9) return;
    lastX=x; lastZ=z; lastMode=fast;
    for(const batch of layers) batch.focus(x,z,fast);
  }
  function dispose() {
    for(const batch of layers) batch.dispose();
    bark.dispose();
    oak.dispose();
  }
  return {focus,dispose,bounds,counts:layers.map(batch=>batch.count)};
}
