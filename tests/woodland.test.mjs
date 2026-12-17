import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import {cutFir,meadowTuft} from "../src/systems/hedgerows.js";
import {woodland,leaves} from "../src/systems/woodland.js";
import {indexScenery,safeBoom} from "../src/systems/sightlines.js";

function plant(caves=[]) {
  const group=new THREE.Group(), trees=[];
  const mat=new THREE.MeshStandardMaterial();
  const world={seed:"explore-1871",caves,radius:460,origin:{x:180,z:0},
    wilds:{seedPoints:[{x:136,z:40}]},herbNodes:[],villages:[],lakes:[],
    roads:[{fromX:-460,toX:460,fromZ:105,toZ:105,width:4}]};
  const growth=woodland(group,world,{
    fir:cutFir(),tuft:{geometry:meadowTuft(),material:mat},fern:leaves(true),grass:leaves(),
    wood:mat,canopy:mat,region:()=>"meadow",height:()=>0,blocked:()=>false,
    collider:(x,z,r)=>trees.push({x,z,r}),distance:(x,z,r)=>Math.abs(z-r.fromZ)
  });
  return {group,trees,growth};
}

test("seeded woods leave the road open and keep the camera outside the trunks",()=>{
  const {group,trees,growth}=plant();
  const other=plant();
  assert.deepEqual(trees,other.trees);
  assert.ok(trees.length>1000);
  assert.equal(trees.length,growth.bounds.length);
  assert.ok(trees.every(t=>Math.abs(t.z-105)>5.8 && Math.hypot(t.x+44,t.z-40)>=3));
  const grid=indexScenery(group,[],growth.bounds);
  const {x,z}=trees[0];
  const eye=new THREE.Vector3(x+176,2,z);
  const far=new THREE.Vector3(x+184,2,z);
  assert.ok(safeBoom(grid,eye,far)<4);
  growth.dispose();
  other.growth.dispose();
});

test("trunks and ground cover leave the rotated cave approach clear",()=>{
  const original=plant();
  const {x,z}=original.trees[0];
  original.growth.dispose();
  const {group,trees,growth}=plant([{mouth:{position:{x,z},rotation:{y:Math.PI/2}}}]);
  assert.ok(!trees.some(t=>t.x>x-2.5 && t.x<x+15 && Math.abs(t.z-z)<3.6));
  growth.focus({x:x+180,z},false);
  for (const batch of group.children.slice(3)) {
    for (let i=0;i<batch.count;i++) {
      const a=batch.instanceMatrix.array;
      const dx=a[16*i+12]-x, dz=a[16*i+14]-z;
      assert.ok(dx<=-2.5 || dx>=6.6 || Math.abs(dz)>=2.65);
    }
  }
  growth.dispose();
});

test("groves and ground cover share six draws and stay inside the buffers across the valley",()=>{
  const {group,growth}=plant();
  assert.equal(group.children.length,6);
  const previous=group.children.map(o=>o.instanceMatrix);
  assert.ok(growth.counts[3]>30000);
  for(let x=-425;x<=425;x+=50) {
    const position={x:x+180,z:105};
    growth.focus(position,false);
    const normal=group.children.map(o=>o.count);
    for(const [i,o] of group.children.entries()) {
      assert.equal(o.instanceMatrix,previous[i]);
      assert.ok(o.count<=o.instanceMatrix.count);
      assert.ok(o.count<=o.instanceColor.count);
      if(i>=3) for(let j=0;j<o.count;j++) {
        const z=o.instanceMatrix.array[j*16+14];
        assert.ok(Math.abs(z-105)>2.87);
      }
    }
    growth.focus(position,true);
    group.children.forEach((o,i)=>i<3?assert.equal(o.count,normal[i]):assert.ok(o.count<=normal[i]));
  }
  growth.dispose();
});
