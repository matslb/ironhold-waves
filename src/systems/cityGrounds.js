// Local plans are measured from the beacon and from the centre of the sand.
// Keep the bell targets on the walkable side of each frame.
export const watchPosts = [
  [6,-28,"North gate",0], [16,13,"Abbey garden",Math.PI/2], [-31,5,"Keep",-Math.PI/2]
];
export const footwork = [[10,-10],[12,-16.5],[18,-15],[14,-8.5]];

export function cityGrounds(root, city, art) {
  const { THREE, m, architecture, decor, box, round, cone, sphere, canopy,
    ribbon, plaza, ground, random, autumn, autumnTip } = art;
  const {localX:x,localZ:z} = city;
  const place = (u,v,yaw=0,solids=[]) => decor(root,x+u,z+v,yaw,1,0,solids);

  // Use the same terrain triangles as the valley roads, without registering
  // streets as new overland shortcuts in the road graph.
  function pave(geometry, material, lift) {
    const surface = new THREE.Mesh(geometry,material);
    surface.position.y = lift;
    surface.receiveShadow = true;
    root.add(surface);
  }
  function lane(width, ...points) {
    pave(ribbon(points.map(([u,v])=>({x:x+u,z:z+v})),width),m.stone,.014);
  }
  function square(u,v,r,material=m.stone) {
    pave(plaza(x+u,z+v,r),material,material===m.sand ? .034 : .023);
  }
  function linden(u,v,size) {
    const tree = place(u,v,random()*Math.PI,[size*.57]);
    tree.scale.setScalar(size);
    tree.add(round(.22,.43,6.57,8,m.wood,0,3.21,0));
    for (const side of [-1,1]) {
      const bough = round(.12,.25,3.45,7,m.wood,side*.82,4.85,0);
      bough.rotation.z = -side*.56;
      tree.add(bough);
    }
    canopy(tree,autumn,0,7.6,0,2.36,random,{blobs:5,accent:autumnTip});
  }
  function flowers(u,v,yaw) {
    const bed=place(u,v,yaw,[[1.71,.55]]);
    bed.add(box(3.42,.52,1.1,m.cityWall,0,.2,0),box(3.56,.11,1.21,m.stone,0,.48,0));
    for(let i=-2;i<=2;i++) {
      bed.add(round(.28,.51,.44,7,m.broadleaf,i*.62,.66,random()*.22-.11));
      for(const side of [-1,1]) {
        bed.add(round(.115,.06,.16,5,random()>.46?m.flower:m.cityBannerRed,
          i*.62+random()*.3-.15,.88+random()*.09,side*.18));
      }
    }
  }
  function stall(u,v,yaw,cloth) {
    const shop=place(u,v,yaw,[[2.16,1.26]]);
    for (const side of [-1,1]) {
      for (const depth of [-1,1]) {
        shop.add(round(.078,.117,3.18,7,m.wood,side*1.95,1.56,depth));
      }
      architecture.lantern(shop,side*1.93,2.88,-1.38);
    }
    shop.add(box(4.4,.19,.18,m.wood,0,3.4,0),box(4.25,1.12,1.18,m.wood,0,.55,-.62),
      box(4.45,.14,1.32,m.paleWood,0,1.17,-.62));
    for(let i=-4;i<=4;i++) {
      const paint = i%2 ? m.bone : cloth;
      for(const s of [-1,1]) {
        const panel=box(.53,.1,1.86,paint,i*.53,3.18,s*.86);
        panel.rotation.x=s*.33;
        shop.add(panel,box(.53,.34,.08,paint,i*.53,2.73,s*1.72));
      }
      const fringe=cone(.29,.26,4,paint,i*.53,2.47,-1.72);
      fringe.rotation.x=Math.PI;
      shop.add(fringe);
    }
    for(const i of [-1,0,1]) {
      shop.add(box(1.17,.16,.92,m.basket,i*1.32,1.31,-.67));
      for(const j of [-1,0,1]) for(const side of [-1,1]) {
        shop.add(round(.13,.18,.32,7,[m.cityBannerRed,m.gold,m.broadleafLight][i+1],
          i*1.32+.34*j,1.53,-.67+side*.19));
      }
    }
  }
  function fountain(u,v) {
    const pool=place(u,v,0,[2.18]);
    pool.add(round(2.14,2.24,.43,16,m.stone,0,.15,0),
      round(2.18,2.04,.33,16,m.cityWall,0,.51,0),
      round(1.98,1.98,.04,16,m.water,0,.68,0),
      round(.32,.67,1.57,10,m.cityWall,0,1.43,0),
      round(1.18,.42,.46,12,m.stone,0,2.21,0),
      round(1.19,1.19,.09,12,m.gold,0,2.46,0),
      round(1.1,1.1,.05,12,m.water,0,2.53,0),
      round(.12,.28,.88,8,m.cityWall,0,2.97,0),sphere(.29,m.gold,0,3.39,0));
    for(let i=0;i<6;i++) {
      const theta=i*Math.PI/3;
      const stream=round(.045,.085,1.89,6,m.water,1.25*Math.cos(theta),1.58,1.25*Math.sin(theta));
      stream.rotation.z=.14;
      stream.rotation.order="YXZ";
      stream.rotation.y=-theta;
      pool.add(stream);
    }
  }

  // Only the indicators and moving bells stay out of the static batches.
  const light = new THREE.MeshBasicMaterial({color:0xffda54});
  const dynamic = new THREE.Group();
  root.add(dynamic);
  function mark(u,v,name,yaw) {
    const bell = yaw !== undefined;
    const floor=place(u,v,yaw);
    const size=bell ? 1.32 : 1.12;
    floor.add(round(size,size,.11,16,m.darkStone,0,.04,0),
      round(size-.12,size-.12,.03,16,m.gold,0,.1,0),
      round(size-.21,size-.21,.028,16,bell?m.blue:m.cityBannerRed,0,.127,0));
    const crest=new THREE.Group();
    crest.rotation.x=Math.PI/2;
    crest.position.y=.15;
    architecture.sun(crest,0,0,0,.74);
    floor.add(crest);
    const signal=new THREE.Group();
    signal.position.copy(floor.position);
    signal.rotation.y=floor.rotation.y;
    dynamic.add(signal);
    const glow=new THREE.Mesh(new THREE.RingGeometry(size-.09,size+.17,32),light);
    glow.rotation.x=-Math.PI/2;
    glow.position.y=.17;
    const arrow=cone(.31,.63,5,light,0,2.1,0);
    arrow.rotation.x=Math.PI;
    signal.add(glow,arrow);
    let cup;
    if (bell) {
      const dx=Math.sin(yaw)*2.25, dz=Math.cos(yaw)*2.25;
      const arch=place(u+dx,v+dz,yaw,[[1.53,.35]]);
      for(const s of [-1,1]) {
        arch.add(box(.29,3.65,.32,m.wood,s*1.22,1.81,0),
          box(.6,.75,.68,m.cityWall,s*1.22,.36,0));
        const cap=box(3.54,.17,1.18,m.cityRoof,0,4.29,s*.51);
        cap.rotation.x=s*.42;
        arch.add(cap);
      }
      arch.add(box(3.37,.36,.57,m.wood,0,3.77,0),box(3.7,.12,.14,m.gold,0,4.55,0));
      cup=new THREE.Group();
      cup.position.set(0,3.62,2.25);
      cup.add(round(.08,.1,.57,8,m.iron,0,-.28,0),round(.33,.61,.94,12,m.gold,0,-.94,0),
        round(.59,.8,.24,12,m.gold,0,-1.48,0),sphere(.17,m.iron,0,-1.68,0));
      signal.add(cup);
    }
    const position={x:city.x+u,z:city.z+v,y:ground(x+u,z+v)};
    return {position,name,glow,arrow,cup};
  }

  if (city.id==="crownford") {
    lane(5.5,[0,-44],[0,-22],[-1,-11],[0,-6]);
    lane(4.6,[-25,11],[-25,5],[-22,1],[-12,0],[0,0],[13,0],[17,-5],[17,-11],[21,-15],[26,-15]);
    lane(3.5,[-25,-16],[-20,-13],[-14,-6],[-10,1],[-10,11],[-7,15],[1,17],[11,17],[17,15],[22,15]);
    lane(3.4,[-11,-20],[-5,-18],[4,-18],[11,-20],[17,-16],[18,-10]);
    lane(3.5,[15,-9],[14,1],[15,9],[12,16],[9,22]);
    lane(3.7,[0,9],[0,15],[-4,20],[-9,24]);
    square(-25,4,7.3);
    square(-5,16,6.7);
    square(4,17,5.6);
    square(0,-36,4.9);
    stall(-11.5,19.5,-.25,m.cityBannerRed);
    stall(-4.7,21.1,.06,m.blue);
    fountain(4,17);
    for(const args of [[-32,-7,.87],[-18,7,.84],[-5,-29,.9],[11,10,.74],[28,10,.8],[1,27,.94]])
      linden(...args);
    for(const args of [[-29,9,0],[-21,9,0],[19.7,11,0],[12.6,21,-.6],[7,24,.4],[-8,-24,1.37]])
      flowers(...args);
    return {dynamic,marks:watchPosts.map(p=>mark(...p))};
  }

  square(0,0,17.5);
  lane(5.1,[-41,-18],[-28,-18],[-24,-16],[-17,-8],[-10,0]);
  lane(3.6,[-24,-16],[-17,-18],[-11,-19],[0,-19],[10,-16],[15,-9],[19,-3],[20,6],[16,11]);
  lane(3.7,[-22,-10],[-17,-4],[-14,3],[-12,12],[-8,18],[2,20],[11,17],[16,12]);
  square(14,11,3.4);
  square(14,-13,6.95,m.sand);
  linden(-10,19,.77);
  linden(7,20,.86);
  linden(23,2,.84);
  flowers(-14,17.7,-.28);
  flowers(-23,5.7,.2);
  return {dynamic,marks:footwork.map(([u,v],i)=>mark(u,v,"Mark "+(i+1)))};
}
