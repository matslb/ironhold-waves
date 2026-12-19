import {observatory} from "../src/systems/moonwake.js";
import { delves, gradeDelves, reservedForDelve } from "../src/systems/delves.js";
import {townSite,fordApproach,ringApproach} from "../src/systems/townSites.js";
import {trails as windTrails,terrainHalf} from "../src/systems/windTrails.js";
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import {clamp,seededRandom} from "../src/core/math.js";
import {settlement,inSettlement} from "../src/systems/settlementScale.js";
import {survey} from "../src/systems/atlas.js";
import {entrances,atDoor,houseStampProgress,pressChart,readLedger,sealReach} from "../src/systems/lodgings.js";
import {bridges,bankDistance,bridgeAt,crossingSpeed,walkingHeight,deck,sculptValley} from "../src/systems/watershed.js";
import {beacons,ridgeRoads} from "../src/systems/beacons.js";
import {gradeRoads,roundBends} from "../src/systems/roadGrade.js";
import {raidAprons,raidLanding,raidRoads,reservedForRaid} from "../src/systems/raidRoads.js";
import {deepGates} from "../src/content/raids.js";
import {directions,trailAhead,roadGuide} from "../src/systems/roadGuide.js";
import {gradeCourts,gradeObservatory,groundHeight} from "../src/systems/terrain.js";

test("stamps only pay once, reveal the route and increase survey reach every three houses",()=>{
  const atlas=survey(null,"vale");
  const ledger=readLedger({stamps:["home","home",false,"unknown"],trade:"invalid"});
  assert.deepEqual(ledger,{stamps:["home"],trade:""});
  const path=[{x:0,z:0},{x:0,z:100},{x:100,z:100}];
  assert.equal(sealReach(ledger.stamps),34);
  assert.equal(pressChart(ledger,{id:"mill"},atlas,path).xp,5);
  assert.deepEqual(pressChart(ledger,{id:"mill"},atlas,path),{xp:0,mapped:0});
  assert.equal(houseStampProgress(ledger.stamps, 4), "2/4 house stamps · 1 more to reveal the map 2 m farther");
  assert.ok(atlas.known(0,60) && atlas.known(100,100));
  assert.ok(!atlas.known(50,50));
  pressChart(ledger,{id:"keep"},atlas,path);
  assert.equal(sealReach(ledger.stamps),36);
  assert.equal(sealReach(readLedger(ledger).stamps),36);
  assert.equal(houseStampProgress(ledger.stamps, 4), "3/4 house stamps");
  assert.equal(survey(atlas.save(),"vale").count(),atlas.count());
  assert.equal(survey(atlas.save(),"other").count(),0);
  assert.equal(survey({seed:"vale",tiles:[-2,0,1.5,"123",5050,5050]},"vale").count(),1);
});

test("door checks use the rotated facade, scaled depth and valley offset",()=>{
  const root=new THREE.Group();
  const house=new THREE.Group();
  house.position.set(25,0,34);
  house.scale.setScalar(1.5);
  house.rotation.y=Math.PI/2;
  house.userData.entrance={depth:2,variant:2,biome:"mountain"};
  root.add(house);
  const doors=entrances(root,{origin:{x:180,z:-10},villages:[
    {id:"village-2",name:"Dragonspine",localX:29,localZ:32,radius:22}
  ]});
  const door=atDoor(doors,{x:200,z:24});
  assert.equal(door.id,"village-2-2");
  assert.equal(door.trade,"chapel");
  assert.equal(atDoor(doors,{x:204,z:24}),null);
  assert.equal(atDoor(doors,{x:200,z:29}),null);
});

test("the compass anticipates bends and rejoins a path after a detour",()=>{
  const road=[{x:0,z:0},{x:10,z:0},{x:10,z:20}];
  const bend=trailAhead(road,{x:9,z:0});
  assert.deepEqual(bend.aim,{x:10,z:4});
  assert.equal(bend.remaining,21);
  const off=trailAhead(road,{x:27,z:10});
  assert.deepEqual(off.aim,{x:10,z:10});
  assert.equal(off.remaining,27);
  assert.equal(trailAhead(road,road.at(-1)).remaining,0);
});

// Run the production planner with representative settlement positions.
// The same polylines drive the 3D mesh, road graph, terrain and map.
const source=readFileSync(new URL("../src/main.js",import.meta.url),"utf8");
const part=(from,to)=>source.slice(source.indexOf(from),source.indexOf(to,source.indexOf(from)));
function valley(seed) {
  const origin={x:180,z:0};
  const world={seed,origin,roads:[],spawn:{x:185.6,z:-7},lookouts:[],
    biomes:[{id:"desert",x:-210,z:-162}]};
  const plan=vm.runInNewContext(
    part("  function roadSegmentTouchesLake(","  function addExplorationRoadNetwork(")+
    "\nplanExplorationRoads",
    {game:{exploration:world},delves,clamp,seededRandom,settlement,bridgeAt,roundBends,ridgeRoads,windTrails,observatory,fordApproach,ringApproach,raidRoads,TAU:2*Math.PI}
  );
  const towns=[
    [123,-95,"meadow"],[-130,94,"meadow"],[222,135,"mountain"],
    [-197,-157,"desert"],[-211,164,"swamp"],[222,-108,"briar"]
  ].map(([x,z,biome],i)=>({...townSite("village-"+i,x,z),biome}));
  const paths=plan(towns,[{x:22,z:-210,rx:12,rz:7.5},{x:-104,z:-77,rx:14,rz:9},{x:158,z:14,rx:13,rz:7.4}]);
  world.villages=towns.map(({x,z},i)=>({id:"village-"+i,name:"Village "+i,x:180+x,z}));
  world.city={id:"crownford",name:"Crownford",localX:14,localZ:207,x:194,z:207,roadAnchor:{x:14,z:163}};
  world.arenaCity={id:"crownring",name:"Crownring",localX:261,localZ:54,x:441,z:54,roadAnchor:{x:227,z:36}};
  paths.push({points:[fordApproach,world.city.roadAnchor],width:3.25},
    {points:[ringApproach,world.arenaCity.roadAnchor],width:3.05});
  for (const {points,width} of paths) {
    for (let i=1;i<points.length;i++) world.roads.push({
      fromX:points[i-1].x,fromZ:points[i-1].z,toX:points[i].x,toZ:points[i].z,width
    });
  }
  return {world,paths,towns};
}

test("all sign routes reach the gate or village by road and never cross open water",()=>{
  for (const seed of ["explore-2007","explore-0123","explore-8221"]) {
    const {world}=valley(seed);
    const plan=roadGuide(world,world.spawn);
    const entrances=delves.map(({x,z,name})=>({name,x:x+world.origin.x,z:z-5+world.origin.z}));
    const dial = {name:observatory.name, x:world.origin.x+observatory.x, z:world.origin.z+observatory.z};
    for (const town of [...world.villages,...entrances,dial]) {
      const points=plan(town);
      for (let i=1;i<points.length;i++)
        assert.ok(Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z)<6.01,"disconnected "+town.name);
    }
    const cities=directions(world,world.spawn).slice(0,2);
    for (const [i,town] of [world.city,world.arenaCity].entries()) {
      const route=cities[i];
      assert.ok(inSettlement(route.point,town));
      assert.equal(route.via,i===0?"King’s bridge":"Meadow bridge");
      assert.ok(route.length>(i===0?200:350));
      assert.ok(route.road.slice(0,-1).every(p=>!inSettlement(p,town)));
      assert.ok(Math.abs(trailAhead(route.road,world.spawn).remaining-route.length)<.1);
    }
    const crossed=new Set();
    for (const {fromX,fromZ,toX,toZ} of world.roads) {
      for (let j=0;j<=80;j++) {
        const x=fromX+(toX-fromX)*j/80,z=fromZ+(toZ-fromZ)*j/80;
        const span=bridgeAt(x,z);
        if (bankDistance(x,z)<5) {
          assert.ok(span,"wet road at "+[x,z]);
          assert.ok(Math.abs(x-span.x)<.05);
          crossed.add(span.name);
        }
        assert.ok(x<=228 || x>294 || z<22 || z>84,"road intersects eastern city wall at "+[x,z]);
      }
    }
    assert.equal(crossed.size,bridges.length);
  }
});

test("the Moonwake road passes between the lanterns and reaches the dial",()=>{
  const {x,z}=observatory;
  const {paths}=valley("explore-2007");
  const road=paths.find(p=>Math.hypot(p.points.at(-1).x-x,p.points.at(-1).z-z)<4.5);
  assert.ok(road);
  const approach=road.points.filter(p=>p.z<z+24);
  assert.ok(approach.length>=2);
  for (const p of approach) assert.equal(p.x,x);
});

test("each raid road connects the homestead to the arch and skirts villages and vaults",()=>{
  for (const seed of ["explore-2007","explore-0123","explore-8221"]) {
    const {world,paths,towns}=valley(seed);
    const directions=roadGuide(world,world.spawn);
    for (const gate of deepGates) {
      const pad=raidLanding(gate,()=>0);
      const {points}=paths.find(p=>p.gate?.id===gate.id);
      assert.deepEqual(points.at(-1),pad.entry);
      assert.ok(reservedForRaid(pad.x,pad.z));
      const pin={x:pad.entry.x+world.origin.x,z:pad.entry.z+world.origin.z};
      const route=directions({id:gate.id,point:pin});
      for (let i=1;i<route.length;i++) {
        const p=route[i],q=route[i-1];
        assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<6.01,"missing junction at "+gate.name);
      }
      // The last straight leads between the jambs, looking into the cave.
      const approach=points.at(-2), d=Math.hypot(approach.x-pad.x,approach.z-pad.z);
      assert.ok(d>12 && Math.hypot(approach.x-pad.at(0,d).x,approach.z-pad.at(0,d).z)<.001);
      for (let i=1;i<points.length;i++) {
        const a=points[i-1], b=points[i], steps=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z));
        for (let j=0;j<=steps;j++) {
          const x=a.x+(b.x-a.x)*j/steps, z=a.z+(b.z-a.z)*j/steps;
          assert.ok(!reservedForDelve(x,z),gate.name);
          assert.ok(towns.every(p=>Math.hypot(x-p.x,z-p.z)>23),gate.name);
        }
      }
    }
  }
});

test("graded roads blend into the hills without filling channels or moving bridge ends",()=>{
  const {paths,towns}=valley("explore-2007");
  const terrain=new THREE.PlaneGeometry(terrainHalf*2,terrainHalf*2,terrainHalf,terrainHalf).attributes.position;
  sculptValley(terrain,{},towns,[],[...beacons,...windTrails]);
  const height=(x,z)=>groundHeight(terrain,terrainHalf*2,terrainHalf,x,z);
  const beds=bridges.map(b=>height(b.x,b.z));
  const summit=height(200,202);
  gradeDelves(terrain,terrainHalf*2,terrainHalf);
  gradeObservatory(terrain,terrainHalf*2,terrainHalf,observatory);
  gradeRoads(terrain,terrainHalf*2,terrainHalf,[...paths,...raidAprons]);
  gradeDelves(terrain,terrainHalf*2,terrainHalf);
  gradeCourts(terrain,terrainHalf*2,terrainHalf);
  for (const gate of deepGates) {
    const pad=raidLanding(gate,height);
    for (const side of [-4,0,4]) assert.ok(Math.abs(pad.rise(side,0))<.35,gate.name);
  }
  for (const {x,z,depth,width} of delves) {
    for (let i=-width/2;i<=width/2;i++) for(let j=0;j<=depth;j++) {
      assert.ok(Math.abs(height(x+i,z+j)-height(x,z))<.001);
    }
  }
  assert.equal(height(200,202),summit);
  for (const [i,span] of bridges.entries()) {
    const {x,z}=span;
    assert.equal(height(x,z),beds[i]);
    assert.equal(walkingHeight(x,z,height),deck(span,z));
    assert.equal(crossingSpeed(x,z,false),1);
    for (const side of [-1,1]) assert.ok(Math.abs(height(x,z+side*11)-deck(span,z+side*11))<.1,span.name);
  }
  assert.ok(crossingSpeed(8,56,false)<.5);
  assert.equal(crossingSpeed(8,56,true),1);
  for (const {points,width} of paths) {
    for (let i=1;i<points.length;i++) {
      const a=points[i-1],b=points[i],d=Math.hypot(b.x-a.x,b.z-a.z);
      const dx=(b.x-a.x)/d,dz=(b.z-a.z)/d;
      for(let j=.5;j<d;j+=1) {
        const x=a.x+j*dx,z=a.z+j*dz;
        const h=(u,v)=>walkingHeight(u,v,height);
        const grade=Math.abs(h(x+.5*dx,z+.5*dz)-h(x-.5*dx,z-.5*dz));
        const bank=Math.abs(h(x+width*dz/2,z-width*dx/2)-h(x-width*dz/2,z+width*dx/2))/width;
        assert.ok(grade<.34 && bank<.22,"steep at "+[x,z,grade,bank]);
      }
    }
  }
});


test("Fable saves without a world seed or survey begin with an empty map", () => {
  assert.equal(survey(undefined, undefined).count(), 0);
  assert.equal(survey({tiles:[5050]}, undefined).count(), 0);
});
