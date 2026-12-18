import { test } from "node:test";
import assert from "node:assert/strict";
import { journalMapPin, journalMerchantAt } from "../src/systems/journalMap.js";
import { merchantsByDistance } from "../src/systems/merchantMap.js";

const world = {origin:{x:858,z:-1100},radius:460};
const player = {x:993,z:-1140};
test("nearby compass projects 55 m around the player with north up",()=>{
  assert.deepEqual(journalMapPin(.5,.5,world,player),player);
  assert.deepEqual(journalMapPin(.5,.055,world,player),{x:993,z:-1195});
  assert.deepEqual(journalMapPin(.945,.5,world,player),{x:1048,z:-1140});
});
test("the same world-space point round trips through either projection",()=>{
  for (const nearby of [true,false]) {
    const focus=nearby ? player : world.origin;
    const scale=178/(nearby ? 55 : world.radius);
    const u=.5+(1011-focus.x)*scale/400;
    const v=.5+(-1118-focus.z)*scale/400;
    assert.deepEqual(journalMapPin(u,v,world,player,nearby),{x:1011,z:-1118});
  }
  assert.deepEqual(journalMapPin(.5,.5,world,player,false),world.origin);
});
test("compass border, corners, invalid input and outside-valley clicks have no marker",()=>{
  for (const nearby of [true,false]) {
    for (const [u,v] of [[.96,.5],[.08,.1],[NaN,.2],[1.1,.5]]) {
      assert.equal(journalMapPin(u,v,world,player,nearby),null);
    }
  }
  const edge={x:world.origin.x+450,z:world.origin.z};
  assert.equal(journalMapPin(.65,.5,world,edge),null);
  assert.deepEqual(journalMapPin(.5,.5,world,edge),edge);
});

test("merchants are public destinations sorted by ground distance, independent of contacts",()=>{
  const near = {x:player.x+3,y:40,z:player.z-4};
  const far = {x:player.x-12,y:0,z:player.z+5};
  const npcs = [
    {name:"Quartermaster Pell",serviceType:"market",marketTown:"Crownring",group:{position:far}},
    {name:"Mira",serviceType:"healer",group:{position:player}},
    {name:"Pippa",serviceType:"market",marketTown:"Crownford",group:{position:near}}
  ];
  assert.deepEqual(merchantsByDistance(npcs,player),[
    {name:"Pippa",town:"Crownford",point:near,distance:5},
    {name:"Quartermaster Pell",town:"Crownring",point:far,distance:13}
  ]);
  assert.equal(merchantsByDistance(npcs,far)[0].name,"Quartermaster Pell");
  assert.deepEqual(npcs.map(npc=>npc.name),["Quartermaster Pell","Mira","Pippa"]);
});

test("tapping a shop sign on either journal scale returns its merchant, ignoring off-map shops",()=>{
  const local = {name:"Pippa",point:{x:player.x+20,z:player.z-15}};
  const distant = {name:"Quartermaster Pell",point:{x:world.origin.x-110,z:world.origin.z+60}};
  const shops = [local,distant];
  const tap = (dx,dz,nearby)=>journalMerchantAt(.5+dx/400,.5+dz/400,world,player,nearby,shops);
  const zoom = 178/55, valley = 178/world.radius;
  assert.equal(tap(20*zoom,-15*zoom,true),local);
  assert.equal(tap(-110*valley,60*valley,false),distant);
  assert.equal(tap(0,0,false),undefined);
  // Signs at the rim move inward to stay fully visible. Those beyond it disappear.
  const edge = {point:{x:player.x+55,z:player.z}};
  shops.push(edge);
  assert.equal(tap(150,0,true),edge);
  edge.point.x++;
  assert.equal(tap(163,0,true),undefined);
});

test("shop taps follow the badge displaced clear of the hero, including coincident positions",()=>{
  for (const nearby of [true,false]) {
    const scale = 178/(nearby ? 55 : world.radius);
    const x = nearby ? 0 : (player.x-world.origin.x)*scale;
    const y = nearby ? 0 : (player.z-world.origin.z)*scale;
    const tap = (merchant,dx,dy)=>journalMerchantAt(.5+(x+dx)/400,.5+(y+dy)/400,world,player,nearby,[merchant]);
    const east = {point:{x:player.x+1,z:player.z}};
    const same = {point:{...player}};
    assert.equal(tap(east,0,0),undefined);
    assert.equal(tap(east,29,0),east);
    assert.equal(tap(same,0,0),undefined);
    assert.equal(tap(same,0,-29),same);
  }
});
