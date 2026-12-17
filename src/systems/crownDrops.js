import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { crownGeometry } from "./crownArt.js";

// A kill is one pickup, even when several crowns spill out. Only the
// location and value persist. The purse changes once the coins arrive.
const limit = 128, perKill = 8;
const validValue = amount => Number.isSafeInteger(amount) && amount > 0 && amount <= 999999;
const tau = Math.PI * 2;
const distanceSq = (a,b) => (a.x-b.x)**2 + (a.z-b.z)**2;

export function readCrownDrops(raw, radius) {
  if (!Array.isArray(raw)) return [];
  return raw.slice(-limit).filter(row => Array.isArray(row) && row.length === 3 &&
    Number.isFinite(row[0]) && Number.isFinite(row[1]) && Math.hypot(row[0],row[1]) <= radius &&
    validValue(row[2]));
}

export function createCrownDrops({parent, origin, radius, ground, clearFooting, wallBetween, saved}) {
  const drops = [];
  let disposed = false;
  const coins = new THREE.InstancedMesh(crownGeometry(THREE),
    new THREE.MeshBasicMaterial({vertexColors:true, toneMapped:false}), limit*perKill);
  const shadows = new THREE.InstancedMesh(new THREE.CircleGeometry(1,12).rotateX(-Math.PI/2),
    new THREE.MeshBasicMaterial({color:0x28172b,transparent:true,opacity:.34,depthWrite:false}), limit);
  const pose = new THREE.Object3D();
  for (const mesh of [coins,shadows]) {
    mesh.count = 0;
    mesh.visible = false;
    mesh.frustumCulled = false; // Cull individual drops before writing their matrices.
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    parent.add(mesh);
  }

  // Flying enemies can die above a lake or inside scenery. Search from
  // the kill out to dry, reachable ground without crossing a vault wall.
  function landing(point) {
    for (let i=0; i<=512; i++) {
      const a = i*2.399963, r = i < 256 ? .85*Math.sqrt(i) : 13.6+(i-256)*.19;
      const x = point.x + Math.cos(a)*r, z = point.z + Math.sin(a)*r;
      if (Math.hypot(x-origin.x,z-origin.z) <= radius && clearFooting(x,z,.65) &&
          !wallBetween(point,{x,z})) return {x,z};
    }
    return point;
  }

  function add(x,z,amount,restored=false) {
    if (disposed || !validValue(amount) || !Number.isFinite(x) || !Number.isFinite(z) || Math.hypot(x-origin.x,z-origin.z)>radius) return;
    const point = restored ? {x,z} : landing({x,z});
    if (drops.length === limit) {
      // Bound both the save and render buffers without destroying unclaimed value.
      const oldest = drops.shift();
      const nearest = drops.reduce((a,b) => distanceSq(oldest,a)<distanceSq(oldest,b) ? a : b);
      nearest.amount = Math.min(999999, nearest.amount + oldest.amount);
    }
    drops.push({...point, y:ground(point.x,point.z), amount, age:restored ? 1 : 0, pull:0});
  }
  for (const [x,z,amount] of saved || []) add(x+origin.x,z+origin.z,amount,true);

  function draw(drop, hero, quiet) {
    const {x,y,z,age,amount,pull} = drop;
    const t = quiet ? 1 : Math.min(1,age/.43);
    const flight = quiet ? 0 : THREE.MathUtils.smoothstep(pull,0,1);
    const n = Math.min(amount,perKill);
    const spin = quiet ? 0 : age*2.6 + x;
    const yaw = Math.atan2(hero.position.x-x, hero.position.z-z);
    const spread = n===1 ? 0 : Math.min(.82,.23+n*.08);
    pose.rotation.set(0,0,0);
    pose.position.set(x-origin.x,y+.055,z-origin.z);
    pose.scale.set(.34+spread,1,.26+spread);
    pose.updateMatrix();
    shadows.setMatrixAt(shadows.count++,pose.matrix);
    for (let i=0; i<n; i++) {
      const a = tau*i/n;
      const path = t*spread*(1-flight);
      const bounce = 4*t*(1-t)*(1.1+i*.04);
      const bob = quiet ? 0 : .085*Math.sin(spin+a);
      const lift = y+.63+bob+bounce+Math.cos(a)*spread*.28;
      pose.position.set(
        x-origin.x + path*Math.cos(a-yaw) + (hero.position.x-x)*flight,
        lift + (hero.group.position.y+1.05-lift)*flight + .48*Math.sin(Math.PI*flight),
        z-origin.z + path*Math.sin(a-yaw) + (hero.position.z-z)*flight);
      pose.rotation.set(-.18,yaw + tau*t + (quiet ? 0 : .72*Math.sin(spin+a)),bob,"YXZ");
      pose.scale.setScalar((n>3 ? .26 : .32)*(1-flight*.86));
      pose.updateMatrix();
      coins.setMatrixAt(coins.count++,pose.matrix);
    }
  }

  function update(dt,hero,mounted,quiet) {
    const reach = mounted ? 3.6 : 2.6;
    let picked = 0;
    coins.count = shadows.count = 0;
    for (let i=drops.length-1; i>=0; i--) {
      const drop = drops[i];
      drop.age += dt;
      const d = distanceSq(hero.position,drop);
      if (d > 55**2) continue;
      if (d <= reach**2 && !drop.pull && !wallBetween(hero.position,drop)) {
        // Remember a rider passing through the pickup radius during the toss.
        drop.pull = .001;
      }
      if (drop.pull && drop.age >= .31) {
        drop.pull += quiet ? 1 : dt/.26;
        if (drop.pull >= 1) {
          picked += drop.amount;
          drops.splice(i,1);
          continue;
        }
      }
      draw(drop,hero,quiet);
    }
    for (const mesh of [coins,shadows]) {
      mesh.visible = mesh.count > 0;
      if (mesh.visible) {
        mesh.instanceMatrix.clearUpdateRanges();
        mesh.instanceMatrix.addUpdateRange(0,mesh.count*16);
        mesh.instanceMatrix.needsUpdate = true;
      }
    }
    return picked;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    drops.length = 0;
    for (const mesh of [coins,shadows]) {
      mesh.removeFromParent();
      mesh.dispose();
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
  }
  return {add,update,dispose,save:()=>drops.map(d=>[d.x-origin.x,d.z-origin.z,d.amount])};
}
