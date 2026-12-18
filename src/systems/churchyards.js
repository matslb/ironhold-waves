import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { paveRoad } from "./terrain.js";
import { bankDistance, bridgeAt } from "./watershed.js";

// The same frame places the stonework, its colliders and the approach.
// Positive v runs from the revival point through the gate to the road.
function at(site, u, v) {
  return [site.x + site.fz*u + site.fx*v, site.z - site.fx*u + site.fz*v];
}

function roadside(roads) {
  const lots = [];
  for (const {fromX, fromZ, toX, toZ, width} of roads) {
    const dx = toX - fromX, dz = toZ - fromZ;
    const length = Math.hypot(dx, dz);
    if (length < .01) continue;
    const steps = Math.ceil(length / 3);
    for (let i = 0; i < steps; i++) {
      const x = fromX + dx*(i+.5)/steps, z = fromZ + dz*(i+.5)/steps;
      if (bankDistance(x,z) < 9 || bridgeAt(x,z,5)) continue;
      for (const side of [-1, 1]) {
        const fx = -side*dz/length, fz = side*dx/length;
        const depth = 8.5 + width/2;
        const u = x - fx*depth, v = z - fz*depth;
        // Leave the chime tree and both wilderness trails room to shift
        // their landmarks around rocks after the forest has been scattered.
        if (Math.hypot(u-15,v-7.5) < 10 || Math.hypot(u+36,v-4) < 18 || (u > -86 && u < 5 && v > 22 && v < 68)
            || (u > 29 && u < 100 && v > -98 && v < -47)) continue;
        lots.push({ x:u, z:v, fx, fz, depth });
      }
    }
  }
  return lots;
}

function grade(site, world, ground, blocked) {
  const { x,z,fx,fz,depth } = site;
  if (blocked(x,z)) return Infinity;
  // The generic scenery filter reserves the entire road, so also check
  // the final metres to the road against the actual physical obstacles.
  for (const obstacle of world.colliders) {
    const dx = obstacle.x - world.origin.x - x, dz = obstacle.z - world.origin.z - z;
    const u = Math.abs(dx*fz - dz*fx), v = dx*fx + dz*fz;
    if (u < 1.7 + obstacle.radius && v > 0 && v < depth + obstacle.radius) return Infinity;
  }
  const y = ground(x,z);
  let relief = 0;
  for (const u of [-5,0,5]) {
    for (const v of [-4.5,0,4.5]) {
      if (!u && !v) continue;
      const [a,b] = at(site,u,v);
      if (blocked(a,b)) return Infinity;
      relief = Math.max(relief, Math.abs(ground(a,b)-y));
    }
  }
  let last = y, steepest = 0;
  for (let i = 1; i <= 10; i++) {
    const [a,b] = at(site,0,i*depth/10);
    if (bankDistance(a,b) < 7) return Infinity;
    const current = ground(a,b);
    steepest = Math.max(steepest,Math.abs(current-last));
    last = current;
  }
  return steepest > .9 || relief > 5 ? Infinity : relief*5 + steepest*12;
}

export function churchyardSites({ world, ground, blocked }) {
  const lots = roadside(world.roads), sites = [];
  const home = { id:"home", name:"Homestead", localX:0, localZ:0, radius:11 };
  for (const town of [home,...world.villages]) {
    const goal = town.roadAnchor || { x:town.localX, z:town.localZ };
    const candidates = [];
    for (const lot of lots) {
      const distance = Math.hypot(lot.x-goal.x,lot.z-goal.z);
      if (distance > 95 || (!town.roadAnchor && distance < town.radius+8)) continue;
      if (sites.some(p => Math.hypot(lot.x-p.x,lot.z-p.z) < 24)) continue;
      candidates.push({lot,distance});
    }
    candidates.sort((a,b) => a.distance-b.distance);
    let best, score = Infinity;
    for (const {lot,distance} of candidates) {
      if (distance >= score) break;
      const cost = distance + grade(lot,world,ground,blocked);
      if (cost < score) {
        best = lot;
        score = cost;
      }
    }
    if (!best) continue;
    const position = new THREE.Vector3(world.origin.x+best.x,0,world.origin.z+best.z);
    sites.push({ ...best, id:town.id, name:town.name + " Churchyard", biome:town.biome,
      position, yaw:Math.atan2(-best.fx,-best.fz) });
  }
  return sites;
}

const ink = 0x354156, ash = 0x68758e, stone = 0x99a8b8, ivory = 0xe2d5b5;
const bronze = 0xb16b30, brass = 0xf4bc63, moss = 0x4f8053, light = 0xffdf88;
const petals = { mountain:0xa7eeff, swamp:0x74edd7, briar:0xff8dba, desert:0xffba5b, city:0xabb6ff };
const cube = new THREE.BoxGeometry().toNonIndexed().attributes.position;
const gem = new THREE.OctahedronGeometry().attributes.position;
const roof = new THREE.ConeGeometry(1,1,6).toNonIndexed().attributes.position;

const sideWall = 5, rearWall = -4.45, gate = 4.3;
const pathEdge = 1.38, edgingWidth = .29;

// Bake all the stonework and flowers into a single draw. The lantern panes
// use a second unlit draw, so they keep their warmth through dusk.
function buildPlot(site, ground, collider, materials) {
  const root = new THREE.Group();
  root.name = site.name;
  root.position.set(site.x,0,site.z);
  root.rotation.y = Math.atan2(site.fx,site.fz);
  const layers = materials.map(() => ({xyz:[],rgb:[]}));
  const tint = new THREE.Color();
  const height = (u,v) => ground(...at(site,u,v));
  const accent = petals[site.biome] || 0xff7764;

  function stamp(shape,u,y,v,w,h,d,color,angle=0,lit=false) {
    const {xyz,rgb} = layers[lit ? 1 : 0];
    const c = Math.cos(angle), s = Math.sin(angle);
    tint.setHex(color);
    for (let i=0;i<shape.count;i++) {
      const x = w*shape.getX(i), b = h*shape.getY(i);
      xyz.push(u+c*x-s*b,y+s*x+c*b,v+d*shape.getZ(i));
      rgb.push(tint.r,tint.g,tint.b);
    }
  }
  const box = (...args) => stamp(cube,...args);
  const cut = (...args) => stamp(gem,...args);
  function solid(u,v,halfX,halfZ) {
    collider(...at(site,u,v),Math.hypot(halfX,halfZ),"structure",
      {halfX,halfZ,cos:site.fz,sin:site.fx});
  }

  // Clip the flags against the very same baked 2 m triangles as the
  // road. A flat slab would float at the threshold on a sloping bank.
  function flags(u,v,w,d,color) {
    const corners = [[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j]) => at(site,u+i*w/2,v+j*d/2));
    const surface = paveRoad(THREE,corners,[0,1,2,0,2,3],2,ground);
    const p = surface.attributes.position;
    tint.setHex(color);
    for (const i of surface.index.array) {
      const dx = p.getX(i)-site.x, dz = p.getZ(i)-site.z;
      layers[0].xyz.push(dx*site.fz-dz*site.fx,p.getY(i)+.008,dx*site.fx+dz*site.fz);
      layers[0].rgb.push(tint.r,tint.g,tint.b);
    }
    surface.dispose();
  }
  const end = site.depth-1, count = Math.ceil(end+4), step = (end+4)/count;
  for (let i=0;i<count;i++) {
    const v = -4+(i+.5)*step;
    flags(0,v,2.35,step-.038,i%3 ? 0xb79c79 : 0xc5ae90);
    for (const side of [-1,1]) flags(side*pathEdge,v,edgingWidth,step-.055,i%2 ? ash : stone);
  }

  function lantern(u,y,v) {
    box(u,y,v,.52,.15,.52,ink);
    box(u,y+.39,v,.38,.64,.38,light,0,true);
    for (const s of [-1,1]) box(u+s*.2,y+.4,v,.055,.68,.45,bronze);
    box(u,y+.68,v,.51,.1,.51,brass);
    stamp(roof,u,y+.91,v,.46,.46,.46,ink);
    cut(u,y+1.17,v,.09,.17,.09,brass);
  }

  function grave(u,v,index) {
    const y = height(u,v), rise = 1.22 + (index%3)*.14;
    const face = index%2 ? stone : ivory;
    const shade = index%2 ? ash : stone;
    box(u,y-.14,v,1.66,.6,.92,ink);
    box(u,y+.18,v,1.53,.19,.8,shade);
    box(u,y+rise*.5,v,1.12,rise,.47,face);
    box(u,y+rise,v,1.23,.16,.59,shade);
    if (index%3 === 1) {
      box(u,y+rise+.15,v,.91,.24,.44,face);
      box(u,y+rise+.32,v,.64,.14,.36,shade);
    } else cut(u,y+rise+.13,v,.75,.48,.39,face);
    // A raised gilded lozenge in a dark socket above the epitaph.
    for (const side of [-1,1]) {
      cut(u,y+rise-.33,v+side*.24,.245,.27,.055,ink);
      cut(u,y+rise-.33,v+side*.29,.13,.19,.04,brass);
      for (let j=0;j<2;j++) box(u,y+.42+.14*j,v+side*.24,.46+j*.19,.054,.032,shade);
    }
    flags(u,v+.94,1.35,1.01,0x65815b);
    for (const side of [-1,1]) {
      const x = u+side*.42, z = v+.73+(side+1)*.13, base = height(x,z);
      cut(x,base+.12,z,.38,.32,.31,moss);
      cut(x+side*.16,base+.27,z,.1,.36,.13,0x87ab5b,-side*.54);
      for (let j=-1;j<=1;j++) {
        cut(x+j*.135,base+.43-.09*Math.abs(j),z+.11,.13,.14,.14,j ? accent : 0xffe399);
      }
    }
    solid(u,v,.74,.42);
  }

  const foot = Math.max(height(-2.48,gate),height(2.48,gate),height(0,gate));
  for (const s of [-1,1]) {
    // Short individual coping stones follow changes in the terrain.
    for (let i=0;i<9;i++) {
      const v = i-4, y = height(s*sideWall,v);
      box(s*sideWall,y-.08,v,.53,1.42,1.04,ash);
      box(s*sideWall,y+.63,v,.72,.2,1.04,i%2 ? stone : ivory);
    }
    solid(s*sideWall,0,.32,4.55);
    for (let i=0;i<3;i++) {
      const u = s*(3.22+i*.78), y = height(u,gate);
      box(u,y,gate,.81,1.6,.62,ash);
      box(u,y+.83,gate,.84,.2,.75,stone);
    }
    solid(s*3.59,gate,1.53,.42);
    for (let i=0;i<3;i++) grave(s*3.17,-3.34+i*2.41,i+(s>0?1:0));
    const u = 2.48*s, base = height(u,gate), h = foot-base+4;
    box(u,base+h/2-.28,gate,.91,h+.56,.94,stone);
    box(u,base+.24,gate,1.19,.76,1.16,ink);
    for (const i of [0,1]) box(u,foot+3.2+i*.56,gate,1.17,.19,1.12,i ? ivory : brass);
    box(u,foot+2.06,gate,.51,1.86,1.02,ink);
    for (const side of [-1,1]) {
      box(u,foot+1.58,gate+side*.68,.5,.12,.56,bronze);
      lantern(u,foot+1.7,gate+side*.77);
    }
    lantern(s*3.92,height(s*3.92,-4.39)+.84,-4.39);
    const rear = height(s*sideWall,rearWall);
    box(s*sideWall,rear+.87,rearWall,.39,2.08,.39,0x5b4635);
    for (let i=0;i<3;i++) {
      const r = .94-i*.17;
      stamp(roof,s*sideWall,rear+2.7+i*1.09,rearWall,r,2.16,r,[0x285858,0x347061,0x509367][i]);
    }
    // Keep the rear entrance open. A wall across the aisle would fill
    // the lower part of the revival camera's view of the hero.
    for (let i=3;i<=4;i++) {
      const x = s*i*1.04, y = height(x,rearWall);
      box(x,y,rearWall,1.09,1.58,.56,ash);
      box(x,y+.82,rearWall,1.1,.22,.71,stone);
    }
    solid(s*3.64,rearWall,1.1,.35);
  }
  // Radial stone arch with a sun seal facing both road and courtyard.
  for (let i=0;i<15;i++) {
    const a = Math.PI*(i+.5)/15;
    box(2.48*Math.cos(a),foot+3.84+2.48*Math.sin(a),gate,
      i===7 ? 1.22 : .93,.63,1.01,i===7 ? bronze : i%2 ? ivory : stone,a);
  }
  for (const s of [-1,1]) {
    const z = gate+s*.58;
    for (let j=0;j<4;j++) cut(0,foot+6.32,z,.15,.74,.11,brass,j*Math.PI/4);
    cut(0,foot+6.32,z+s*.07,.31,.31,.18,light,0,true);
  }

  for (const [i,{xyz,rgb}] of layers.entries()) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position",new THREE.Float32BufferAttribute(xyz,3));
    geometry.setAttribute("color",new THREE.Float32BufferAttribute(rgb,3));
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    const mesh = new THREE.Mesh(geometry,materials[i]);
    mesh.receiveShadow = !i;
    root.add(mesh);
  }
  return root;
}

export function buildChurchyards(group, { world, ground, blocked, collider }) {
  const sites = churchyardSites({world,ground,blocked});
  const root = new THREE.Group();
  root.name = "Churchyards";
  const materials = [
    new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.96}),
    new THREE.MeshBasicMaterial({vertexColors:true})
  ];
  const plots = sites.map(site => buildPlot(site,ground,collider,materials));
  for (const plot of plots) root.add(plot);
  group.add(root);

  function find(townId = world.respawnTownId, fallback = world.spawn) {
    const town = sites.find(site => site.id === townId);
    if (town) return town;
    let nearest = null, best = Infinity;
    for (const site of sites) {
      const distance = (site.position.x-fallback.x)**2 + (site.position.z-fallback.z)**2;
      if (distance < best) { best = distance; nearest = site; }
    }
    return nearest;
  }

  // The scenery buffer extends beyond the walls. Only the yard itself and
  // its paved walk to the road shelter a traveller from new encounters.
  function contains(x,z) {
    for (const site of sites) {
      const dx = x-site.x, dz = z-site.z;
      const v = dx*site.fx + dz*site.fz;
      if (v < rearWall || v > site.depth) continue;
      const u = Math.abs(dx*site.fz - dz*site.fx);
      if (u <= (v <= gate ? sideWall : pathEdge + edgingWidth/2)) return true;
    }
    return false;
  }

  function reserved(x,z,radius=8.5) {
    for (const site of sites) {
      const dx = x-site.x, dz = z-site.z;
      if (dx*dx + dz*dz < radius*radius) return true;
      const v = dx*site.fx + dz*site.fz;
      if (v>0 && v<site.depth && Math.abs(dx*site.fz-dz*site.fx)<2.4) return true;
    }
    return false;
  }

  function update(player) {
    for (let i=0;i<sites.length;i++) {
      const {position} = sites[i];
      plots[i].visible = (position.x-player.x)**2 + (position.z-player.z)**2 < 165**2;
    }
  }

  function dispose() {
    for (const plot of plots) for (const mesh of plot.children) mesh.geometry.dispose();
    for (const material of materials) material.dispose();
    root.removeFromParent();
  }

  update(world.spawn);
  return { root, sites, find, contains, reserved, update, dispose };
}
