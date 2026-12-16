import { terrainHalf } from "./windTrails.js";
import { rivers, bridges, channel, deck, waterline } from "./watershed.js";

// Paper-cut bands follow the banks. Short moving strokes show current,
// with a quiet, fixed version when decorative motion is disabled.
export function buildWaterways(root, { THREE, materials: m, makeBox, makeCone, footprint, addCollider, architecture }) {
  const stream = new THREE.Group();
  root.add(stream);
  const vertices=[], colors=[], index=[], flecks=[];
  const lanes = [-8,-5.1,-4.35,-2,2,4.35,5.1,8];
  const dyes = [0x427764,0xa0e3cf,0x459fa4,0x18768b,0x165f81,0x3b9899,0x9dded1,0x427764].map(x=>new THREE.Color(x));
  const dye = new THREE.Color();
  for (const river of rivers) {
    for(let x=2-terrainHalf;x<=terrainHalf-2;x++){
      const z=channel(river,x);
      for (let i=0;i<lanes.length;i++) {
        const k=vertices.length/3;
        vertices.push(x,waterline(x),z+lanes[i]);
        dye.copy(dyes[i]).multiplyScalar(.96+.065*Math.sin(x*.55+i*1.4)).toArray(colors,3*k);
        if (i && x> 2-terrainHalf) {
          const prev=k-lanes.length;
          index.push(prev-1,prev,k,prev-1,k,k-1);
        }
      }
      if (x%3===0) {
        for (const side of [-1,1]) {
          const offset=side*(.82+3.72*Math.abs(Math.sin(x*.173+side*5)));
          flecks.push([river,x,offset,.26+.52*Math.abs(Math.cos(x*.35))]);
        }
      }
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
  geo.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const water=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.61}));
  water.receiveShadow=true;
  stream.add(water);
  const flash=new THREE.BufferGeometry();
  const positions=new THREE.BufferAttribute(new Float32Array(flecks.length*9),3);
  positions.setUsage(THREE.DynamicDrawUsage);
  flash.setAttribute("position",positions);
  const foam=new THREE.Mesh(flash,new THREE.MeshBasicMaterial({color:0xb5ece0,side:THREE.DoubleSide}));
  foam.frustumCulled=false;
  stream.add(foam);
  let previous=-1;
  function update(time) {
    if (Math.abs(previous-time)<.045) return;
    previous=time;
    for(let i=0;i<flecks.length;i++){
      const [r,start,offset,h]=flecks[i];
      const t=(time*.22+i*.618)%1;
      const x=start+2.6-5.2*t;
      const len=h*Math.sin(t*Math.PI);
      for (let j=0;j<3;j++) {
        const u=x+(j-1)*len;
        positions.setXYZ(3*i+j,u,waterline(u)+.046,channel(r,u)+offset+(j===1?.09:0));
      }
    }
    positions.needsUpdate=true;
  }
  update(0);
  function dispose() {
    for (const mesh of [water,foam]) { mesh.geometry.dispose(); mesh.material.dispose(); }
  }
  for (const span of bridges) {
    const bridge=new THREE.Group();
    bridge.position.set(span.x,waterline(span.x),span.z);
    const y=u=>deck(span,span.z+u)-bridge.position.y;
    const box=(...args)=>{ const mesh=makeBox(...args);bridge.add(mesh);return mesh; };
    const masonry=span.city || span.name==="Salt road";
    const trim=masonry?m.darkStone:m.darkLeather;
    const main=masonry?m.cityWall:m.wood;
    const flag=span.city==="Crownring"?m.blue:m.cityBannerRed;
    for(let i=0;i<24;i++){
      const z=(i-11.5)*22/24;
      const surface=masonry ? (i%4===0?m.stone:m.cityWall) : (i%3===0?m.wood:m.paleWood);
      box(6.48,.32,.924,surface,0,y(z)-.16,z).rotation.x=Math.atan(.72*2*z/121);
    }
    for(const side of [-1,1]){
      const x=side*3.03;
      for(let i=-2;i<=2;i++){
        const z=i*4.4;
        const angle=Math.atan(.72*2*z/121);
        box(.48,.6,4.52,trim,x,y(z)-.41,z).rotation.x=angle;
        box(.27,.19,4.51,trim,x,y(z)+1.21,z).rotation.x=angle;
        box(.2,masonry?.82:.12,4.48,main,x,y(z)+.57,z).rotation.x=angle;
        if (!masonry) for (const turn of [-1,1])
          box(.12,.12,4.46,m.paleWood,x,y(z)+.62,z).rotation.x=turn*.24+angle;
      }
      for(let j=0;j<=5;j++){
        const z=-11+j*4.4, h=y(z)+1.55;
        box(.5,h+1.6,.53,main,x,h/2-.8,z);
        box(.62,.25,.64,trim,x,h,z);
        box(.58,.12,.6,m.gold,x,h+.15,z);
        if (j===0 || j===5) {
          box(.22,2.47,.22,m.wood,x,h+1.32,z);
          bridge.add(makeCone(.3,.68,5,m.gold,x,h+2.86,z));
          box(.93,.14,.15,m.wood,x-side*.37,h+2.28,z);
          architecture.lantern(bridge,x-side*.7,h+2.25,z);
          if (span.city) {
            const banner=new THREE.Group();
            banner.position.set(x+side*.71,h+2.31,z);
            bridge.add(banner);
            box(1.57,.12,.14,trim,x+side*.6,h+2.33,z);
            architecture.hangingFlag(banner,0,0,0,flag,1.58);
          }
        }
      }
      addCollider(...footprint(bridge,.27,11.3,x));
    }
    // Three clear spans, with dark angled braces below the deck.
    for (const dz of [-6.6,6.6]) {
      box(6.39,3.45,.73,main,0,-.07,dz);
      box(6.69,.34,1.1,trim,0,.62,dz);
      for (const dx of [-2.64,2.64])
        box(.42,.42,5,trim,dx,.68,dz*.66).rotation.x= -Math.sign(dz)*.49;
    }
    root.add(bridge);
  }
  return { stream, update, dispose };
}
