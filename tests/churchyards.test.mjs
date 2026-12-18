import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { buildChurchyards, churchyardSites } from "../src/systems/churchyards.js";
import { settlement, wallDistance } from "../src/systems/settlementScale.js";
import { bankDistance } from "../src/systems/watershed.js";
import { wildSitePoints } from "../src/systems/wildSites.js";

function valley() {
  const origin = new THREE.Vector3(180,0,-61);
  const roads = [{fromX:0,fromZ:-22,toX:0,toZ:21,width:3.15}];
  const villages = [[106,-181],[-208,95],[310,175],[-281,-211],[-335,184],[312,-135]]
    .map(([localX,localZ],i) => {
      const direction = Math.sign(localX);
      roads.push({ fromX:localX-direction*68, fromZ:localZ+7, toX:localX, toZ:localZ, width:2.8 });
      return {id:"village-"+i,name:"Village "+i,localX,localZ,radius:23};
    });
  villages.push(
    {id:"crownford",name:"Crownford",localX:14,localZ:207,roadAnchor:{x:14,z:163}},
    {id:"crownring",name:"Crownring",localX:261,localZ:54,roadAnchor:{x:227,z:36}}
  );
  roads.push({fromX:14,fromZ:112,toX:14,toZ:163,width:3.25},
    {fromX:165,fromZ:36,toX:227,toZ:36,width:3.05});
  const world = {origin,roads,villages,spawn:origin.clone(),colliders:[]};
  const blocked = (x,z) => bankDistance(x,z)<9 || villages.some(t => {
    const wall = settlement[t.id];
    return wall ? Math.abs(x-t.localX)<wall.halfX+9 && Math.abs(z-t.localZ)<wall.halfZ+9
      : Math.hypot(x-t.localX,z-t.localZ)<t.radius+4;
  });
  const ground = (x,z) => 12 + x*.028 - z*.014;
  const collider = (x,z,radius,kind,box) => world.colliders.push({x:x+origin.x,z:z+origin.z,radius,box});
  return {world,ground,blocked,collider};
}

test("each town and the homestead have repeatable roadside sites that leave the trails free", () => {
  const options = valley();
  const { world, ground, blocked } = options;
  const sites = churchyardSites(options);
  assert.deepEqual(sites,churchyardSites(options));
  assert.deepEqual(sites.map(s=>s.id),["home",...world.villages.map(t=>t.id)]);
  for (const site of sites) {
    assert.ok(!blocked(site.x,site.z));
    assert.equal(site.position.x,site.x+world.origin.x);
    assert.equal(site.position.z,site.z+world.origin.z);
    assert.equal(site.position.y,0);
    const x = site.x-Math.sin(site.yaw)*site.depth, z = site.z-Math.cos(site.yaw)*site.depth;
    assert.ok(world.roads.some(({fromX:a,fromZ:b,toX:c,toZ:d}) =>
      Math.abs(Math.hypot(x-a,z-b)+Math.hypot(x-c,z-d)-Math.hypot(c-a,d-b)) < .001),site.id);
  }
  const wild = wildSitePoints({ground,blocked:(x,z) => blocked(x,z)
    || sites.some(s=>Math.hypot(x-s.x,z-s.z)<9)});
  assert.ok(wild && wild.stag.length===5 && wild.lanterns.length===4 && wild.chimes.length===3);
});

test("respawns face a clear aisle, use town IDs or the nearest dungeon exit, and reserve safe ground", () => {
  const options = valley(), {world} = options;
  const yards = buildChurchyards(new THREE.Group(),options);
  assert.equal(yards.find().id,"home");
  world.respawnTownId = "crownring";
  assert.equal(yards.find().id,"crownring");
  for (const site of yards.sites) {
    const exit = site.position.clone().addScalar(3);
    assert.equal(yards.find("",exit),site);
    assert.equal(yards.find("lost-town",exit),site);
    assert.ok(yards.reserved(site.x,site.z));
    assert.ok(yards.reserved(site.x+20,site.z,24));
    for (let v=-5;v<=site.depth;v+=.25) {
      const x = site.position.x-Math.sin(site.yaw)*v, z = site.position.z-Math.cos(site.yaw)*v;
      for (const c of world.colliders) assert.ok(wallDistance(c,x,z)>1.4,site.id);
    }
  }
  yards.dispose();
});

test("patrol protection follows the walls and paved aisle in each churchyard orientation", () => {
  const yards = buildChurchyards(new THREE.Group(),valley());
  for (const site of yards.sites) {
    const inside = (u,v) => yards.contains(site.x+u*site.fz+v*site.fx, site.z-u*site.fx+v*site.fz);
    assert.ok(inside(0,0) && inside(-4,3) && inside(4,-4), site.name);
    for (let v=0;v<site.depth;v+=.25) assert.ok(inside(1.4,v),site.name);
    assert.equal(inside(2,6),false,site.name);
    assert.equal(inside(0,-5),false,site.name);
    assert.equal(inside(5.5,0),false,site.name);
  }
  yards.dispose();
});

test("two merged draws per plot follow the baked ground, cull and release their resources", () => {
  const options = valley(), parent = new THREE.Group();
  parent.position.copy(options.world.origin);
  const yards = buildChurchyards(parent,options);
  parent.updateMatrixWorld();
  let disposed = 0;
  for (const [index,plot] of yards.root.children.entries()) {
    assert.equal(plot.children.length,2);
    for (const mesh of plot.children) {
      const p = mesh.geometry.attributes.position;
      assert.ok(p.array.every(Number.isFinite) && p.count<15000);
      mesh.geometry.addEventListener("dispose",()=>disposed++);
    }
    const p = plot.children[0].geometry.attributes.position;
    const point = new THREE.Vector3().fromBufferAttribute(p,0).applyMatrix4(plot.matrixWorld).sub(parent.position);
    assert.ok(Math.abs(point.y-options.ground(point.x,point.z)-.017)<.001);
    yards.update(yards.sites[index].position);
    assert.ok(plot.visible);
  }
  yards.update({x:-2000,z:5000});
  assert.ok(yards.root.children.every(plot=>!plot.visible));
  yards.dispose();
  assert.equal(disposed,yards.sites.length*2);
  assert.equal(parent.children.length,0);
});

test("an obstructed valley never fabricates an unsafe fallback plot", () => {
  const options = valley();
  const yards = buildChurchyards(new THREE.Group(), {...options,blocked:()=>true});
  assert.equal(yards.find(),null);
  assert.equal(yards.reserved(0,0),false);
  assert.equal(options.world.colliders.length,0);
  yards.dispose();
});
