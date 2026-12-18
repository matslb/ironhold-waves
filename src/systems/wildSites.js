import { frontiers } from "./frontiers.js";
import { antlers } from "./antlers.js";
import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { channel, rivers, waterline } from "./watershed.js";

const V = THREE.Vector3;
const brass = 0xf4bb56, bronze = 0xc67137, ink = 0x28364d, bark = 0x623947;
const ice = 0xa6fff1, jade = 0x47c7b8, cream = 0xfff2cd, fire = 0xff9235;
const kingswater = x => channel(rivers[0], x);

const trailAnchors = {
  stag: [[43,-64],[53,-70],[65,-71],[74,-78],[84,-82]],
  stagBriar: [[101,-88],[115,-99],[130,-89],[145,-79],[155,-94]],
  stagCrown: [[175,-85],[190,-69],[206,-77],[221,-63],[235,-45]]
};

// Authored routes, adjusted on the baked valley mesh. Search without drawing
// from the world RNG so every party member finds the same bells and tracks.
export function wildSitePoints({ ground, blocked }) {
  function place(x, z, fits = () => true, approach = null, attempts = 256) {
    let best, score = Infinity;
    for (let i = 0; i < attempts; i++) {
      const r = Math.sqrt(i) * .72, angle = i * 2.399963;
      if (r > score) break;
      const u = x + Math.sin(angle) * r, v = z + Math.cos(angle) * r;
      if (!fits(u,v) || blocked(u,v)) continue;
      const y = ground(u,v);
      const slope = Math.max(Math.abs(ground(u+.7,v) - ground(u-.7,v)), Math.abs(ground(u,v+.7) - ground(u,v-.7)));
      let cost = r + Math.max(0, slope - .37) * 7;
      // Existing trees can hide a site even when its footing is clear.
      // Stop short of the lane itself, which the scatter test also blocks.
      if (approach) {
        const dx = approach[0]-u, dz = approach[1]-v, length = Math.hypot(dx,dz);
        for (let s=1; s<length-3; s+=1.1) {
          if (blocked(u+dx*s/length,v+dz*s/length)) {
            cost += 7;
            break;
          }
        }
      }
      if (cost < score) {
        best = new V(u,y,v);
        score = cost;
      }
    }
    return best;
  }

  const tree = place(-36, 4);
  const chimes = [];
  if (tree) {
    for (const a of [.3, 2.4, 4.5]) {
      const point = place(tree.x+Math.cos(a)*4.8, tree.z+Math.sin(a)*4.8, (x,z) => {
        const d = Math.hypot(x-tree.x,z-tree.z);
        return d > 3.8 && d < 6.5 && chimes.every(p => Math.hypot(p.x-x,p.z-z) > 6.6);
      });
      if (point) chimes.push(point);
    }
  }
  // From the west bend of the King's Bridge road, follow the north bank.
  const lanterns = [-12,-27,-42,-56].map((x,i) => place(x,kingswater(x)-(i ? 10.5 : 13.6),
    (u,v) => Math.abs(u-x) < 5 && kingswater(u)-v >= 9 && kingswater(u)-v <= 14 &&
      (i > 0 || Math.hypot(u+7,v-37)<8.8), i ? null : [-7,37]));
  // Preserve the original five checkpoints where possible. The two
  // longer trails bend through separate clearings beyond the first post.
  const paths = {};
  const occupied = [];
  for (const [id, anchors] of Object.entries(trailAnchors)) {
    const points = [];
    for (const [x,z] of anchors) {
      const spaced=(u,v)=>occupied.every(p=>(p.x-u)**2+(p.z-v)**2>7.4**2);
      const point=place(x,z,(u,v)=>Math.abs(x-u)<5 && Math.abs(z-v)<6 && spaced(u,v))
        || place(x,z,spaced,null,3200);
      if (!point) break;
      points.push(point);
      occupied.push(point);
    }
    if (points.length!==anchors.length) break;
    paths[id]=points;
  }
  if (!paths.stag && chimes.length<3 && lanterns.includes(undefined)) return null;
  const stations={};
  for (const def of frontiers) {
    stations[def.id]=[];
    for (const [x,z] of def.stations) {
      const point=place(x,z,(u,v)=>Math.hypot(u,v)<443 &&
        occupied.every(p=>(p.x-u)**2+(p.z-v)**2>11**2),null,5200);
      if (!point) break;
      occupied.push(point);
      stations[def.id].push(point);
    }
  }
  return { ...stations, tree, chimes:chimes.length===3 ? chimes : [],
    lanterns:lanterns.includes(undefined) ? [] : lanterns, ...paths };
}

// Bake each moving part as a single cut-paper silhouette with vertex colours.
// Only the bells, flames, tracks and animal need independent transforms.
function workshop(root) {
  const stone = new THREE.MeshStandardMaterial({ flatShading:true, vertexColors:true, roughness:.92 });
  const glow = new THREE.MeshBasicMaterial({ vertexColors:true });
  const facets = new THREE.IcosahedronGeometry(1);
  const cut = new THREE.OctahedronGeometry(1);
  const round = new THREE.CylinderGeometry(1,1,1,9).toNonIndexed();
  const dye = new THREE.Color(), point = new V(), up = new V(0,1,0);
  const rotation = new THREE.Quaternion(), euler = new THREE.Euler();

  function carve(origin, draw, bright = false) {
    const xyz = [], rgb = [];
    function stamp(shape, x,y,z, w,h,d, tint, top=1) {
      dye.setHex(tint);
      const pos = shape.attributes.position;
      for (let i=0; i<pos.count; i++) {
        point.fromBufferAttribute(pos,i);
        const k = point.y > 0 ? top : 1;
        point.set(point.x*w*k,point.y*h,point.z*d*k).applyQuaternion(rotation);
        xyz.push(x+point.x,y+point.y,z+point.z);
        rgb.push(dye.r,dye.g,dye.b);
      }
    }
    function oval(x,y,z,w,h,d,tint,tilt=0,yaw=0,shape=facets) {
      rotation.setFromEuler(euler.set(0,yaw,tilt,"YXZ"));
      stamp(shape,x,y,z,w,h,d,tint);
    }
    function rod(a,b,r,tint,end=r) {
      point.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      const length = point.length();
      rotation.setFromUnitVectors(up,point.normalize());
      stamp(round,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,length,r,tint,end/r);
    }
    const band = (y,r,h,tint,end=r) => rod([0,y,0],[0,y+h,0],r,tint,end);
    draw(oval,rod,band,cut);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.Float32BufferAttribute(xyz,3));
    geo.setAttribute("color",new THREE.Float32BufferAttribute(rgb,3));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo,bright ? glow : stone);
    mesh.position.copy(origin);
    mesh.receiveShadow = !bright;
    root.add(mesh);
    return mesh;
  }

  function dispose() {
    for (const part of root.children) part.geometry.dispose();
    stone.dispose();
    glow.dispose();
    root.removeFromParent();
  }
  return { carve, dispose };
}

function chimeTree({ tree, chimes }, carve) {
  carve(tree,(oval,rod,band) => {
    rod([0,-1,0],[-.35,2.7,.2],.88,bark,.55);
    rod([-.35,2.5,.2],[.35,5.8,-.25],.61,bark,.34);
    rod([.32,5.5,-.22],[-.65,9.3,.3],.38,bark,.16);
    band(.78,.92,.13,brass);
    band(.99,.89,.065,bronze);
    oval(-.7,9,.25,3.9,1.25,2.65,0xd94947,-.13);
    oval(-1.35,9.74,.46,2.7,.98,2.2,0xff9151,-.13);
    for (const p of chimes) {
      const { x,y,z } = p.clone().sub(tree);
      const h = y+5.72;
      const crook = [x*.6,h-.7,z*.6];
      rod([.1,3.7,0],crook,.41,bark,.29);
      rod(crook,[x*1.12,h+.16,z*1.12],.3,bark,.12);
      rod(crook,[x*.75,h+1.32,z*.75],.24,bark,.1);
      oval(x*.76,h+1.31,z*.76,2.34,.98,2.2,0xae3947);
      oval(x*.86,h+1.85,z*.84,2.12,.83,1.87,0xf5663e);
      oval(x*.88,h+2.31,z*.89,1.34,.56,1.33,0xffb948);
      rod([x,h,z],[x,y+4.64,z],.049,brass);
    }
  });
  return chimes.map((p,i) => {
    const size = 1.26 - .26*i;
    const bell = carve(p,(oval,rod,band) => {
      band(-.24,.19,.29,brass,.11);
      band(-.52,.5*size,.31,bronze,.16);
      band(-.52-.84*size,.66*size,.86*size,bronze,.48*size);
      band(-.54-.84*size,.69*size,.1,brass);
      band(-.8-.84*size,.84*size,.26,bronze,.64*size);
      band(-.85-.84*size,.86*size,.11,brass);
      band(-.88-.84*size,.79*size,.035,ink);
      for(let j=0;j<=i;j++) band(-.6-.13*j,.57*size,.055,brass);
    });
    bell.position.y += 4.64;
    const clapper = carve(p,(oval,rod,band,cut) => {
      const y = -.82-.84*size;
      band(y-.48,.052,.52,brass);
      oval(0,y-.5,0,.21,.34,.21,cream,0,0,cut);
      oval(0,y-.89,0,.15,.33,.15,[0xff9554,0x67ffe1,0xffa3db][i],0,0,cut);
    },true);
    clapper.position.copy(bell.position);
    const lit = carve(p,(oval,rod,band) => {
      band(-.78-.84*size,.84*size,.2,cream,.71*size);
      band(-.9-.84*size,.8*size,.04,brass);
    },true);
    lit.position.copy(bell.position);
    lit.name = "chime-" + i;
    return { bell, clapper, lit };
  });
}

function memorial(lanterns, carve) {
  return lanterns.map((p,i) => {
    const shrine = i===3;
    const height = shrine ? 2.05 : 1.31;
    const column = carve(p,(oval,rod,band) => {
      band(-.58,.78,.89,ink,.6);
      band(.31,.48,height-.31,0x537680,.3);
      band(height-.11,.67,.15,brass,.75);
      oval(0,height+.64,0,.43,.68,.43,0x43969e);
      band(height+1.26,.99,.48,0x165769,.35);
      band(height+1.24,1.04,.1,ink,.95);
      band(height+1.74,.31,.35,brass,.03);
      for (const side of [-1,1]) {
        rod([.55*side,height,0],[.55*side,height+1.26,0],.072,ink);
        if (!shrine) continue;
        const cap = [side*1.55,4.85,0];
        rod([side*1.04,-1,0],cap,.32,ink,.15);
        rod(cap,[side*.78,5.95,0],.18,brass,.05);
        rod([side*1.13,2.7,0],[side*2.05,3.96,0],.16,brass,.035);
        oval(side*1.72,3.45,0,.33,.88,.22,0x19ac9c,-side*.55);
      }
    });
    if (shrine) {
      const incoming = lanterns[i-1];
      column.rotation.y = Math.atan2(incoming.x-p.x,incoming.z-p.z);
    }
    const flame = carve(p,(oval,rod,band,cut) => {
      oval(0,0,0,.48,.74,.48,fire);
      oval(0,.04,0,.56,.47,.56,cream,0,0,cut);
      band(-.4,.43,.07,brass);
      band(.32,.43,.07,brass);
    },true);
    flame.name = "lantern-" + i;
    const boat = carve(p,(oval,rod,band,cut) => {
      oval(0,0,0,.81,.24,.46,brass,0,0,cut);
      oval(0,.37,0,.26,.55,.24,cream,0,0,cut);
      for(const s of [-1,1]) oval(s*.39,.16,0,.15,.53,.32,fire,-s*.94,0,cut);
    },true);
    boat.position.set(p.x, waterline(p.x)+.17, kingswater(p.x)-2.4);
    return {flame,boat,height:p.y+height+.64};
  });
}

function hart(stag, ground, carve) {
  const end = stag.at(-1), prev = stag.at(-2);
  const heading = Math.atan2(prev.x-end.x,prev.z-end.z);
  const body = carve(end,(oval,rod) => {
    oval(0,1.44,0,.54,.68,1.34,jade);
    oval(0,1.58,.63,.54,.75,.63,0x68e3d2);
    rod([0,1.72,.61],[0,2.77,1.1],.5,ice,.28);
    oval(0,1.59,-.81,.5,.63,.57,jade);
    oval(0,1.83,-1.3,.18,.23,.39,cream);
    for (const s of [-1,1]) {
      for (const front of [true,false]) {
        const x = s*.27, z = (front ? .72 : -.8) + s*.19;
        const u = end.x+x*Math.cos(heading)+z*Math.sin(heading);
        const v = end.z+z*Math.cos(heading)-x*Math.sin(heading);
        const knee = [x,.66,front ? .64 : -1.02];
        rod([x,1.49,front ? .6 : -.7],knee,front ? .18 : .29,jade,.087);
        rod(knee,[x,ground(u,v)-end.y-.09,z],.084,ice,.064);
      }
      for(let j=0;j<5;j++) oval(s*.475,1.66+.1*(j%2),.39-j*.22,.075,.073,.082,cream);
    }
  });
  body.name = "silver-stag";
  body.rotation.y = heading;
  const head = carve(end,(oval,rod) => {
    oval(0,0,.13,.36,.43,.46,ice);
    oval(0,-.11,.46,.25,.26,.41,cream);
    oval(0,-.12,.79,.17,.1,.1,ink);
    for (const side of [-1,1]) {
      oval(side*.27,.035,.37,.07,.065,.083,ink);
      oval(side*.41,.23,-.04,.14,.37,.12,jade,-side*1.06);
    }
    antlers(rod,.18,.05,1);
  });
  head.position.add(new V(0,2.78,1.1).applyAxisAngle(new V(0,1,0),heading));
  const crown = carve(head.position,(oval,rod,band,cut) => {
    oval(0,0,0,.34,.57,.22,brass,0,0,cut);
    for (const s of [-1,1]) oval(s*.68,-.2,0,.12,.19,.12,ice,0,0,cut);
  },true);
  crown.name = "stag-crown";
  crown.position.y += 2.2;
  return { body,head,heading,crown };
}

function tracks(stag, ground, carve, light, dark) {
  const marker=carve(stag[0],(oval,rod,band) => {
    band(-.7,.64,1.22,ink,.42);
    band(.52,.31,1.63,bark,.21);
    band(1.9,.33,.19,brass);
    antlers(rod,1.93,0,.85);
    oval(0,2.38,0,.33,.57,.31,light);
  });
  const prints=stag.map((p,i) => {
    const next = stag[i+1] || p;
    const dx = next.x-p.x, dz = next.z-p.z;
    const yaw = Math.atan2(dx,dz);
    const steps = Math.max(1,Math.round(Math.hypot(dx,dz)/1.3));
    return carve(p,(oval,rod,band,cut) => {
      for(let j=0; j<steps; j++) {
        const drift = j%2 ? .24 : -.24;
        const u = dx*j/steps+Math.cos(yaw)*drift, v = dz*j/steps-Math.sin(yaw)*drift;
        for (const s of [-1,1]) {
          const x = u+s*.093*Math.cos(yaw), z = v-s*.093*Math.sin(yaw);
          oval(x,ground(p.x+x,p.z+z)-p.y+.06,z,.077,.082,.23,j%2 ? light : dark,0,yaw+s*.19);
        }
      }
      if (i < stag.length-1) {
        for(const s of [-1,1]) oval(.46*s,.41,0,.125,.39,.13,light,-s*.32,0,cut);
        oval(0,.8,0,.16,.38,.13,cream,0,0,cut);
      }
    },true);
  });
  return {marker,prints};
}

export function buildWildSites(group, { ground, blocked }) {
  const root = new THREE.Group();
  const local = wildSitePoints({ ground, blocked });
  if (!local) return null;
  const { carve, dispose } = workshop(root);
  const bells = local.chimes.length ? chimeTree(local, carve) : [];
  const lamps = local.lanterns.length ? memorial(local.lanterns, carve) : [];
  // Only the current route gets a stag and tracks. Retire its geometry
  // when the next trail opens or the animal becomes the player's mount.
  let route;
  function showTrail(id) {
    if (route?.id===id || (!route && !id)) return;
    if (route) {
      const {marker,prints,animal}=route;
      for (const mesh of [marker,...prints,animal.body,animal.head,animal.crown]) {
        mesh.removeFromParent();
        mesh.geometry.dispose();
      }
      route=null;
    }
    if (!paths.includes(id)) return;
    const colors={stag:[ice,jade],stagBriar:[0xffee92,0xffaf35],stagCrown:[0xefd8ff,0xb88bff]};
    const {marker,prints}=tracks(local[id],ground,carve,...colors[id]);
    route={id,marker,prints,animal:hart(local[id],ground,carve)};
  }
  const paths=Object.keys(trailAnchors).filter(id=>local[id]);
  const stations=frontiers.flatMap(def=>local[def.id].map((p,i)=>{
    const model=carve(p,(oval,rod,band,cut)=>{
      band(-.65,1.4,.94,ink,1.25);
      band(.29,1.25,.09,brass);
      band(.38,1.15,.15,bronze,1.06);
      for (const side of [-1,1]) {
        rod([side*.98,.45,0],[side*1.25,3.6,0],.16,bark,.1);
        oval(side*1.25,3.78,0,.24,.52,.24,brass,0,0,cut);
      }
      if (def.id==="graft") {
        band(.42,.38,2,bark,.23);
        for (let j=0;j<7;j++) oval(Math.sin(j*2.4)*.69,2.1+j*.28,Math.cos(j*2.4)*.58,.93,.51,.94,j%2 ? jade : 0x457941,j*.4);
      } else if (def.id==="vigil") {
        rod([-1.2,3.3,0],[1.2,3.3,0],.12,bark);
        band(1.55,.98,1.44,brass,.38);
        band(1.4,1.05,.2,bronze);
        oval(0,1.24,0,.23,.28,.23,brass);
      } else if (def.id==="prism") {
        band(.4,.28,1.2,bronze);
        oval(0,2.1,0,1.12,1.12,.22,brass);
        oval(0,2.1,0,.93,.93,.29,ice);
      } else if (def.id==="relay") {
        band(.4,.34,1.7,bark,.25);
        rod([-.96,2,0],[.96,2,0],.32,brass);
        oval(0,2,-.31,.67,.34,.09,cream);
      }
    });
    const light=carve(p,(oval,rod,band,cut)=>{
      for (let j=0;j<=i;j++) oval((j-i/2)*.58,def.id==="vaults" ? 2.36 : 4.48,0,.28,.65,.28,def.color,0,0,cut);
      band(.54,.98,.06,def.color);
    },true);
    return {p,model,light,id:def.id,i};
  }));
  const all = [...stations.map(s=>s.p),local.tree,...local.chimes,...local.lanterns,...paths.flatMap(id=>local[id])].filter(Boolean);
  // Keep later woodland scatter off the connecting trail as well as the
  // stations. Footprints should lead through a clearing, never into a trunk.
  for (const path of [[new V(-7,0,37),...local.lanterns],...paths.map(id=>local[id])]) {
    for (let j=1;j<path.length;j++) {
      const a=path[j-1], b=path[j], n=Math.ceil(a.distanceTo(b)/4);
      for(let k=1;k<n;k++) all.push(a.clone().lerp(b,k/n));
    }
  }
  const world = points => points.map(p => p.clone().add(group.position));
  group.add(root);

  function reserved(x,z) {
    for (const p of all) if ((x-p.x)**2+(z-p.z)**2 < 9) return true;
    return false;
  }

  // Counts are lit bells, lit lanterns including the source, and reached tracks.
  function update(time, { chimes=0, lanterns=0, stag=0, trail="stag", progress={}, player }={}, reduced=false) {
    const t = reduced ? 0 : time;
    for (let i=0;i<bells.length;i++) {
      const { bell,clapper,lit } = bells[i];
      lit.visible = chimes > [0,2,1][i];
      const swing = reduced ? 0 : Math.sin(t*(1.2+i*.41)+i)*(lit.visible ? .095 : .03);
      bell.rotation.z = clapper.rotation.z = lit.rotation.z = swing;
    }
    for (let i=0;i<lamps.length;i++) {
      const { flame,boat,height } = lamps[i];
      flame.visible = i===0 || i<lanterns;
      flame.position.y = height + .038*Math.sin(t*4+i);
      flame.rotation.y = t*.6;
      boat.visible = i<lanterns;
      boat.rotation.z = .07*Math.sin(t*1.3+i);
    }
    for (const {p,model,light,id,i} of stations) {
      // A distant watchpost is outside even the daylight fog. Keep the
      // scene and shadow passes limited to the region currently in view.
      const near=player && (p.x+group.position.x-player.x)**2+(p.z+group.position.z-player.z)**2<120**2;
      if (!near) {
        if (model.parent) root.remove(model,light);
        continue;
      }
      if (!model.parent) root.add(model,light);
      light.visible=!(progress[id]>i);
      light.position.y=local[id][i].y+.05*Math.sin(t*2+i);
    }
    showTrail(trail);
    if (!route) return;
    const {prints,animal}=route;
    for (let i=0;i<prints.length;i++) prints[i].visible = i <= stag && (i >= stag-1 || stag===prints.length);
    animal.body.visible = animal.head.visible = stag>=3;
    animal.head.rotation.y = animal.heading + .24*Math.sin(t*.75);
    animal.head.rotation.x = .12*Math.cos(t*.94);
    animal.crown.visible = stag>=prints.length-1;
    animal.crown.rotation.y = t*1.36;
  }

  update(0);
  return {
    root, reserved, update,
    dispose() {
      for (const {model,light} of stations) if (!model.parent) root.add(model,light);
      dispose();
    },
    ...Object.fromEntries(frontiers.map(({id})=>[id,world(local[id])])),
    chimes: world(local.chimes), lanterns: world(local.lanterns),
    ...Object.fromEntries(paths.map(id=>[id,world(local[id])]))
  };
}
