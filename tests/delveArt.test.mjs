import assert from "node:assert/strict";
import test from "node:test";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { delves } from "../src/systems/delves.js";
import { buildDelve } from "../src/systems/delveArt.js";
import { buildStaticWorldBatches } from "../src/systems/staticWorldBatch.js";
import { indexScenery, safeBoom } from "../src/systems/sightlines.js";

function prop(geometry,material,x,y,z) {
  const mesh = new THREE.Mesh(geometry,material);
  mesh.position.set(x,y,z);
  return mesh;
}

for (const plan of delves) test(plan.name + " has passable arches, a working lock and a walkable floor after batching", t => {
  // The canvas supplies pigment only. Probe the same geometry and camera
  // bounds the game uses, with the world rotation applied before batching.
  const previous = globalThis.document;
  const ctx = new Proxy({}, { get: () => () => {} });
  globalThis.document = {createElement: () => ({getContext: () => ctx})};
  t.after(()=>{
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  });
  const root = new THREE.Group(), group = new THREE.Group();
  group.position.set(plan.x,3,plan.z);
  group.rotation.y = Math.PI;
  root.add(group);
  const art = buildDelve({
    THREE, plan, group,
    materials: {stone: {map:null},darkStone: {map:null},wood: new THREE.MeshStandardMaterial()},
    box: (w,h,d,...rest) => prop(new THREE.BoxGeometry(w,h,d),...rest),
    cylinder: (r,b,h,n,...rest) => prop(new THREE.CylinderGeometry(r,b,h,n),...rest),
    cone: (r,h,n,...rest) => prop(new THREE.ConeGeometry(r,h,n),...rest)
  });
  const bounds = indexScenery(root,art.dynamic);
  const batches = buildStaticWorldBatches({THREE,root,excludeRoots:art.dynamic});
  t.after(() => {batches.dispose(); art.dispose();});
  assert.ok(batches.stats.drawCallsSaved > 100);
  const surfaces = [];
  function set(open,paid) {
    art.sync({lit:[true,open],open,cleared:open,paid,claimed:paid});
    art.update(2.6);
    root.updateMatrixWorld(true);
    surfaces.length = 0;
    root.traverseVisible(o=>{ if (o.isMesh) surfaces.push(o); });
  }
  function cross({x,z,acrossX},offset,height) {
    const from = group.localToWorld(new THREE.Vector3(
      x + (acrossX ? offset : -1.1), height, z + (acrossX ? -1.1 : offset)
    ));
    const to = from.clone();
    to[acrossX ? "z" : "x"] -= 2.2;
    const ray = new THREE.Raycaster(from,to.clone().sub(from).normalize(),0,2.2);
    return { hits:ray.intersectObjects(surfaces,false).length, boom:safeBoom(bounds,from,to) };
  }

  set(false,false);
  const gate = {...plan.gate,acrossX:plan.gate.w>plan.gate.d,width:Math.max(plan.gate.w,plan.gate.d)};
  assert.ok(cross(gate,0,1.4).hits > 0);
  assert.equal(art.chest.rotation.x,0);
  set(true,false);
  assert.equal(art.altar.visible,true);
  for (const arch of [...plan.arches,gate]) {
    for (const side of [-1,0,1]) {
      const {hits,boom} = cross(arch,side*(arch.width/2-.64),2.1);
      assert.equal(hits,0,"open passage at "+arch.x+","+arch.z);
      assert.ok(boom>2.19,"camera clears the lintel");
    }
    const from = group.localToWorld(new THREE.Vector3(arch.x,.5,arch.z-.12));
    const floor = new THREE.Raycaster(from,new THREE.Vector3(0,-1,0),0,.5).intersectObjects(surfaces,false)[0];
    assert.ok(floor && floor.distance>.475 && floor.distance<.5,"paving below the actor's contact stamp");
  }
  set(true,true);
  assert.equal(art.altar.visible,false);
  assert.ok(Math.abs(art.chest.rotation.x)>1.5);
});
