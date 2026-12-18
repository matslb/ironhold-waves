import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { borderBiomes, landmarks, reservedCourt, trackDistance, borderPatrols } from "../src/systems/borderlands.js";
import { escarpment, crag, rockFaceMaterial } from "../src/systems/escarpment.js";
import { buildLandmarks } from "../src/systems/landmarkArt.js";
import { paintValley, groundHeight, gradeCourts } from "../src/systems/terrain.js";
import { observatory, reservedForMoonwake } from "../src/systems/moonwake.js";
import { frontiers } from "../src/systems/frontiers.js";
import { bankDistance, sculptValley, ridgeProfile } from "../src/systems/watershed.js";
import { raidSites } from "../src/systems/caverns.js";
import { trails, terrainHalf, valleyRadius } from "../src/systems/windTrails.js";
import { readPurse, collectHoard, hoards } from "../src/systems/market.js";
import { WILDS_HOME_SPACING } from "../src/config/gameplay.js";

const tau=2*Math.PI;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const wetOrReserved=(x,z)=>bankDistance(x,z)<9 || reservedCourt(x,z) ||
  trackDistance(x,z)<4 || reservedForMoonwake(x,z);
const stations=frontiers.flatMap(f=>f.stations.map(([x,z])=>({x,z})));
const oldSites=[...trails,...trails.map(t=>t.chime),observatory,...stations,...raidSites];

test("the outer valley has destinations around the compass and down both river corridors",()=>{
  for (const p of oldSites) assert.ok(!reservedCourt(p.x,p.z),p.name);
  for (const p of landmarks) {
    assert.ok(reservedCourt(p.x,p.z));
    assert.ok(bankDistance(p.x,p.z)>24 && Math.hypot(p.x,p.z)<valleyRadius-21);
    assert.ok([...oldSites,...landmarks].every(q=>q===p || distance(p,q)>26),p.name);
  }
  const sites=[...oldSites,...landmarks];
  for (let angle=0;angle<360;angle++) {
    for (let r=320;r<=valleyRadius;r+=10) {
      const p={x:r*Math.cos(angle*tau/360),z:r*Math.sin(angle*tau/360)};
      assert.ok(sites.some(q=>distance(p,q)<110),JSON.stringify(p));
    }
  }
  for (const sign of [-1,1]) {
    const axis=landmarks.filter(p=>Math.abs(p.z)<10 && p.x*sign>300);
    assert.ok(axis.some(p=>Math.abs(p.x)<330) && axis.some(p=>Math.abs(p.x)>400));
    for (const p of axis) assert.ok(trackDistance(p.x,p.z)<4,p.name);
  }
});

test("each approach is level at the actual mesh height and open through the art",()=>{
  const n=terrainHalf, size=n*2;
  const mesh=new THREE.PlaneGeometry(size,size,n,n), pos=mesh.attributes.position;
  sculptValley(pos,{},[],[],trails);
  gradeCourts(pos,size,n);
  mesh.computeVertexNormals();
  paintValley(THREE,mesh,borderBiomes,()=>1);
  const height=(x,z)=>groundHeight(pos,size,n,x,z);
  const root=new THREE.Group(), solid=[];
  const rotors=buildLandmarks(root,{ground:height,blocked:wetOrReserved,collider:(x,z,r)=>solid.push({x,z,r})});
  assert.equal(rotors.length,3);
  assert.equal(new Set(landmarks.map(p=>p.form)).size,9);
  const soil=new Set();
  for (const b of borderBiomes) {
    const vertex=Math.round((b.z+n)/2)*(n+1)+Math.round((b.x+n)/2);
    soil.add(new THREE.Color().fromBufferAttribute(mesh.attributes.color,vertex).getHex());
  }
  assert.equal(soil.size,4);
  for (const p of landmarks) {
    const art=root.getObjectByName(p.name);
    assert.equal(art.position.y,height(p.x,p.z));
    for (let i=0;i<16;i++) {
      const x=p.x+7*Math.cos(i*tau/16), z=p.z+7*Math.sin(i*tau/16);
      assert.ok(Math.abs(height(x,z)-art.position.y)<.001,p.name);
    }
    for (let i=0;i<=24;i++) {
      const t=1-i/Math.hypot(p.x,p.z);
      const point={x:p.x*t,z:p.z*t};
      assert.ok(solid.every(q=>distance(q,point)>q.r+1),p.name);
      assert.ok(Math.abs(height(point.x,point.z)-art.position.y)<10,p.name+" approach");
    }
  }
});

test("sentries cover each court, respect existing patrols and leave the tracks free",()=>{
  for (let i=0;i<12;i++) {
    const origin={x:180,z:-50}, seedPoints=stations.map(p=>({x:p.x+origin.x,z:p.z+origin.z}));
    const world={seed:"valley"+i,origin,radius:valleyRadius,wilds:{seedPoints}};
    const spawn=()=>borderPatrols(world,(x,z)=>!wetOrReserved(x,z),()=>0);
    const guards=spawn();
    assert.deepEqual(guards,spawn());
    for (const g of guards) {
      assert.ok(!wetOrReserved(g.x,g.z));
      assert.ok(guards.every(p=>p===g || distance(p,g)>=WILDS_HOME_SPACING));
      assert.ok(stations.every(p=>distance(p,g)>=WILDS_HOME_SPACING));
    }
    for (const site of landmarks) {
      const local=guards.filter(g=>distance(g,site)<26 && site.guards.includes(g.type));
      assert.ok(local.length>0,site.name);
      if (site.set==="copper" || site.set==="glass") assert.equal(new Set(local.map(g=>g.type)).size,2);
    }
    for (const b of borderBiomes) {
      assert.ok(b.guards.every(type=>guards.some(g=>g.type===type &&
        landmarks.some(p=>p.set===b.id && distance(p,g)<26))),b.name);
    }
  }
});

test("landmark rewards are personal, persistent, and separate from moth and vault finds",()=>{
  const guest=readPurse(),host=readPurse();
  assert.equal(new Set(hoards.map(h=>h.id)).size,hoards.length);
  for (const p of landmarks) {
    const reward=collectHoard(guest,p.id);
    assert.ok(reward.amount>0 && reward.total===landmarks.filter(s=>s.set===p.set).length);
    assert.equal(collectHoard(readPurse(guest),p.id),null);
  }
  assert.deepEqual(readPurse(guest),guest);
  assert.equal(host.balance,0);
  assert.equal(host.found.length,0);
});

test("ridges have irregular shoulders, broad broken crowns and an unbroken inward face",()=>{
  const hill=[0,0,40,40,60];
  assert.notEqual(ridgeProfile(14,0,hill),ridgeProfile(0,14,hill));
  assert.equal(ridgeProfile(42,0,hill),0);
  const material=rockFaceMaterial(null);
  const rock=crag(material,240,190,2,9,7,true);
  const vertices=rock.geometry.attributes.position;
  const crown=new Set();
  for(let i=0;i<vertices.count;i++) if (vertices.getY(i)>6) crown.add(vertices.getX(i));
  assert.ok(crown.size>=5);
  const ground=(x,z)=>7*Math.sin(.086*x)+3*Math.cos(.13*z);
  const range=escarpment(ground,material);
  const ray=new THREE.Raycaster();
  for(let i=0;i<360;i++) {
    const dx=Math.cos(tau*i/360), dz=Math.sin(tau*i/360);
    const x=dx*valleyRadius, z=dz*valleyRadius;
    ray.ray.origin.set(x,ground(x,z)+1.6,z);
    ray.ray.direction.set(dx,0,dz);
    const [hit]=ray.intersectObject(range);
    assert.ok(hit && hit.distance>.45 && hit.distance<3,"gap at "+i+" degrees");
  }
});
