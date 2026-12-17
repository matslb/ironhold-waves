import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { buildWildSites, wildSitePoints } from "../src/systems/wildSites.js";
import { channel, rivers } from "../src/systems/watershed.js";

const ground = (x,z) => Math.cos(x*.38) + Math.sin(z*.26);
const blocked = (x,z) => Math.hypot(x+36,z-4)<1.9 || Math.hypot(x-84,z+82)<1.4;
const options = { ground, blocked };

test("wild routes are deterministic, clear of obstacles and grounded on the same valley", () => {
  const a = wildSitePoints(options);
  assert.deepEqual(a, wildSitePoints(options));
  assert.equal(a.chimes.length, 3);
  assert.equal(a.lanterns.length, 4);
  for(const trail of [a.stag,a.stagBriar,a.stagCrown]) assert.equal(trail.length,5);
  for (const point of [a.tree,...a.chimes,...a.lanterns,...a.stag,...a.stagBriar,...a.stagCrown]) {
    assert.equal(point.y, ground(point.x,point.z));
    assert.ok(!blocked(point.x,point.z));
  }
  assert.ok(Math.hypot(a.lanterns[0].x+7,a.lanterns[0].z-37)<9);
  for (const p of a.lanterns) {
    const bank = channel(rivers[0],p.x) - p.z;
    assert.ok(bank >= 9 && bank <= 14);
  }
  for (const route of [a.chimes,a.lanterns,a.stag,a.stagBriar,a.stagCrown]) {
    for (let i=1; i<route.length; i++) assert.ok(route[i].distanceTo(route[i-1]) > 6);
  }
  const group = new THREE.Group();
  assert.equal(buildWildSites(group, {ground, blocked:()=>true}), null);
  assert.equal(group.children.length, 0);
});

test("the art follows world coordinates, chime order, flame count and stag discovery", () => {
  const group = new THREE.Group();
  group.position.set(108,0,-517);
  const art = buildWildSites(group, options);
  const visible = name => art.root.getObjectByName(name).visible;
  const lit = (key,count) => Array.from({length:count}, (_,i)=>visible(key+"-"+i));
  for (const pos of [...art.chimes,...art.lanterns,...art.stag]) {
    const local = pos.clone().sub(group.position);
    assert.ok(art.reserved(local.x,local.z));
    assert.ok(Math.abs(local.y-ground(local.x,local.z))<1e-9);
  }
  for (const route of [art.lanterns,art.stag,art.stagBriar,art.stagCrown]) {
    for(let i=1;i<route.length;i++) {
      const mid = route[i-1].clone().lerp(route[i],.5).sub(group.position);
      assert.ok(art.reserved(mid.x,mid.z));
    }
  }
  assert.deepEqual(lit("chime",3), [false,false,false]);
  assert.deepEqual(lit("lantern",4), [true,false,false,false]);
  art.update(1,{chimes:2,lanterns:3,stag:2});
  assert.deepEqual(lit("chime",3), [true,false,true]);
  assert.deepEqual(lit("lantern",4), [true,true,true,false]);
  assert.equal(visible("silver-stag"), false);
  art.update(1,{stag:3});
  assert.equal(visible("silver-stag"), true);
  assert.equal(visible("stag-crown"), false);
  art.update(1,{chimes:3,lanterns:4,stag:5},true);
  assert.ok(lit("chime",3).every(Boolean) && lit("lantern",4).every(Boolean));
  assert.ok(visible("stag-crown"));
  const pose = () => art.root.children.map(mesh=>[...mesh.position,...mesh.quaternion]);
  const still = pose();
  art.update(20,{chimes:3,lanterns:4,stag:5},true);
  assert.deepEqual(pose(),still);
  let triangles = 0;
  for (const part of art.root.children) {
    const pos = part.geometry.attributes.position;
    assert.ok(pos.array.every(Number.isFinite));
    triangles += pos.count / 3;
  }
  assert.ok(art.root.children.length <= 32 && triangles < 9000);
  const total=art.root.children.length;
  for (const trail of ["stagBriar","stagCrown"]) {
    art.update(21,{trail,stag:4});
    assert.equal(art.root.children.length,total);
    const deer=art.root.getObjectByName("silver-stag");
    assert.ok(deer.visible);
    assert.ok(deer.getWorldPosition(new THREE.Vector3()).distanceTo(art[trail].at(-1))<.001);
  }
  art.update(23,{trail:null});
  assert.equal(art.root.getObjectByName("silver-stag"),undefined);
  art.dispose();
  assert.equal(group.children.length, 0);
});
