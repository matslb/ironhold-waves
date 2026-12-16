import { bridgeAt, bankDistance } from "./watershed.js";
import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { seededRandom } from "../core/math.js";

const tau = Math.PI * 2;

// Each tier has a broken skirt of hanging boughs. All firs in both climate
// zones reuse one mesh with local scaling, so the spatial batcher can merge it.
export function cutFir() {
  const random = seededRandom("fir");
  const vertices = [], uv = [];
  function face(a, b, c, u) {
    vertices.push(...a, ...b, ...c);
    uv.push(u, .03, u + .14, .03, u + .08, .97);
  }
  for (let i = 0; i < 11; i++) {
    function branch(t,r,y) {
      const a = (i+t)*tau/11;
      return [r*Math.sin(a),y,r*Math.cos(a)];
    }
    const a = branch(0, .79,-.24), b = branch(1, .79,-.24);
    const tip = branch(.57,1+random()*.13,-.4-random()*.23);
    const crown = [.06,.5,0], base = [0,-.23,0];
    face(a,tip,crown,i/11);
    face(tip,b,crown,i/11);
    face(tip,a,base,i/11);
    face(b,tip,base,i/11);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
  geometry.computeVertexNormals();
  return geometry;
}

export function meadowTuft() {
  const positions = [], colors = [];
  function triangle(a,b,c,hex) {
    positions.push(...a,...b,...c);
    const dye = new THREE.Color(hex);
    for (let i = 0; i < 3; i++) colors.push(dye.r,dye.g,dye.b);
  }
  for (let i = 0; i < 14; i++) {
    const a = 2.4 * i, x = .4 * Math.sin(a), z = .4 * Math.cos(a);
    const base = [x,-.06,z], edge = [x+.08,0,z-.09], tip = [x*1.5+.04,.18+.17*Math.sin(a)**2,z*1.35];
    triangle(base,edge,tip,i%2 ? 0x285849 : 0x537e41);
    if (i%3) continue;
    const y = .3 + i*.017;
    // A crossed stem keeps each blossom attached from every approach.
    for (const side of [1,-1]) {
      const a = [x-.019,-.04,z+side*.018], b = [x+.019,-.04,z-side*.018];
      const c = [x+.009,y-.02,z-side*.009], d = [x-.009,y-.02,z+side*.009];
      triangle(a,b,c,0x163f3e);
      triangle(c,d,a,0x163f3e);
    }
    const calyx = [x,y-.06,z];
    for (let n = 0; n < 5; n++) {
      const petal = k => [x+.085*Math.cos(k*tau/5),y+.044,z+.085*Math.sin(k*tau/5)];
      triangle(calyx,petal(n),petal(n+1),i%2 ? 0xff532a : 0xffcb51);
      triangle([x,y+.055,z],petal(n+1),petal(n),i%2 ? 0xff8233 : 0xffec99);
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
  geom.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
  geom.computeVertexNormals();
  return geom;
}

export function plantVerge(root, world, tuft, height, region, distance) {
  const random = seededRandom("verge-" + world.seed);
  const fringe = [];
  const matrix = new THREE.Matrix4(), scale = new THREE.Vector3(), axis = new THREE.Vector3(0,1,0);
  const position = new THREE.Vector3(), rotation = new THREE.Quaternion();
  for (const road of world.roads) {
    const dx = road.toX-road.fromX, dz = road.toZ-road.fromZ;
    const length = Math.hypot(dx,dz);
    for (let s = random()*1.7; s < length; s += .75+random()*1.6) {
      const t = s/length;
      const edge = (random()>.5 ? 1 : -1) * (road.width*.5+.52+random()**2*3)/length;
      const x = road.fromX + t*dx - dz*edge, z = road.fromZ + t*dz + dx*edge;
      const biome = region(x,z);
      if (bridgeAt(x,z,1) || bankDistance(x,z)<6) continue;
      if (biome === "desert" || biome === "mountain" || world.roads.some(r => r!==road && distance(x,z,r)<r.width*.5+.46)) continue;
      if (world.villages.some(v => Math.hypot(x+world.origin.x-v.x,z+world.origin.z-v.z)<v.radius)) continue;
      fringe.push([x,z]);
    }
  }
  // The whole valley spans the frustum even when only the first bend of
  // a trail is visible. Stream nearby stems through one reusable draw.
  const flowers = new THREE.InstancedMesh(tuft.geometry,tuft.material,fringe.length);
  flowers.receiveShadow = true;
  flowers.frustumCulled = false;
  flowers.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const poses = new Float32Array(16 * fringe.length);
  fringe.forEach(([x,z],i)=>{
    const size = .5+random()*.77;
    scale.set(size,size*(.68+random()*.41),size);
    position.set(x,height(x,z)-.015,z);
    rotation.setFromAxisAngle(axis,random()*tau);
    matrix.compose(position,rotation,scale).toArray(poses,16*i);
  });
  root.add(flowers);
  let lastX = Infinity, lastZ = Infinity;
  function focus(player) {
    const x = player.x-world.origin.x, z = player.z-world.origin.z;
    if ((x-lastX)**2 + (z-lastZ)**2 < 16) return;
    lastX = x;
    lastZ = z;
    let count = 0;
    for (let i=0; i<poses.length; i+=16) {
      if ((x-poses[i+12])**2 + (z-poses[i+14])**2 > 72**2) continue;
      matrix.fromArray(poses,i);
      flowers.setMatrixAt(count++,matrix);
    }
    flowers.count = count;
    flowers.instanceMatrix.needsUpdate = true;
  }
  return { focus, dispose: () => flowers.dispose() };
}
