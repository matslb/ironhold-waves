import {altarPay,hoards} from "../src/systems/market.js";
import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {delves, rematchRank, inTreasury, crossesWall, delveObstructed, touchSeal, tickSeal} from "../src/systems/delves.js";
import {encodeWorld, decodeWorld} from "../src/systems/worldWire.js";

// Walk a metre grid with a character-sized footprint. The search starts
// outside, so even an accidental second entrance into the cache fails.
function explore(plan,mask) {
  const site = {mask, walls:plan.walls,gate:plan.gate,
    bounds:{x:0,z:-plan.depth/2,w:plan.width+1,d:plan.depth+1}};
  const points = [{x:0,z:5}];
  const found = new Set(["0,5"]);
  for (const from of points) {
    for (const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]) {
      const x=from.x+dx,z=from.z+dz;
      if (Math.abs(x)>plan.width/2+4 || z>5 || z< -plan.depth-4 || found.has(x+","+z)) continue;
      if (delveObstructed([site],from,{x,z},.62)) continue;
      found.add(x+","+z);
      points.push({x,z});
    }
  }
  return ({x,z})=>found.has(x+","+z);
}

for (const plan of delves) {
  test(plan.name+" connects its entrance, encounters, switches and altar without exposing the cache", () => {
    const closed = explore(plan,0);
    assert.ok(closed({x:0,z:-2}));
    const treasures = hoards.filter(item => item.set === plan.theme);
    assert.equal(treasures.length,2);
    for (const find of treasures) assert.ok(closed(find),find.name);
    for (const point of [...plan.runes,plan.altar,...plan.enemies.concat(plan.reinforcements).map(([,x,z])=>({x,z}))]) {
      assert.ok(closed(point),JSON.stringify(point));
    }
    const local = p => ({x:plan.x-p.x,z:plan.z-p.z});
    assert.ok(inTreasury(plan,local(plan.chest)));
    assert.ok(!inTreasury(plan,local(plan.altar)));
    for (const rune of plan.runes) assert.ok(!inTreasury(plan,local(rune)));
    assert.equal(closed(plan.chest),false);
    assert.equal(explore(plan,1)(plan.chest),false);
    assert.ok(explore(plan,3)(plan.chest));
  });
}

test("sluices turn either way, sun seals follow dawn and the ice relay can be retried",()=>{
  const [tide,sun,frost] = delves.map(plan=>({plan,mask:0,seconds:0}));
  assert.ok(touchSeal(tide,1));
  assert.ok(!touchSeal(tide,1));
  assert.ok(touchSeal(tide,0));
  assert.equal(tide.mask,3);
  assert.ok(!touchSeal(sun,1));
  assert.equal(sun.mask,0);
  assert.ok(touchSeal(sun,0));
  tickSeal(sun,500);
  assert.ok(touchSeal(sun,1));
  assert.equal(sun.mask,3);
  assert.ok(touchSeal(frost,0));
  tickSeal(frost,17.9);
  assert.ok(!touchSeal(frost,0));
  tickSeal(frost,.11);
  assert.equal(frost.mask,0);
  assert.ok(touchSeal(frost,1));
  tickSeal(frost,17.9);
  assert.ok(touchSeal(frost,0));
  tickSeal(frost,180);
  assert.equal(frost.mask,3);
});

test("a thin wall stops fast shots, melee and interactions, but its doorway is open",()=>{
  const wall={x:0,z:0,w:1,d:6};
  assert.ok(crossesWall({x:-7,z:-2},{x:4,z:2},wall));
  assert.ok(crossesWall({x:-1,z:0},{x:1,z:0},wall));
  assert.ok(!crossesWall({x:-4,z:4},{x:4,z:4},wall));
  assert.ok(!crossesWall({x:-3,z:0},{x:0,z:6},wall));
});

const source=readFileSync(new URL("../src/main.js",import.meta.url),"utf8");
function extract(name) {
  const start=source.indexOf("  function "+name+"(");
  assert.ok(start>=0);
  return source.slice(start,source.indexOf("\n  }",start)+4);
}

test("a joining player sees the current door and battle, keeps personal claims, and earns a fresh clear on a later visit",()=>{
  const plan=delves[2];
  const site={plan,cycle:0,mask:0,paid:true,door:{},art:{sync(){}}};
  const game={exploration:{delves:[site]}};
  const apply=new Function("game","hasDelveGear",extract("syncDelve")+extract("applyDelveSnapshot")+";return applyDelveSnapshot")(game,()=>false);
  const snapshot = state => decodeWorld(encodeWorld({
    delves:{[plan.id]:state},enemies:[],potions:[],fireballs:[]
  })).delves;
  apply(snapshot([3,0,0,0]));
  assert.ok(site.door.disabled);
  assert.equal(site.remaining,0);
  assert.equal(site.paid,true);
  apply(snapshot([3,0,6,1]));
  assert.equal(site.paid,false);
  apply(snapshot([0,0,0,0]));
  assert.equal(site.remaining,6);
  assert.equal(site.mask,3);
});


test("only the first altar claim adds the permanent boon, including legacy clears",()=>{
  const progression={exploration:{dungeonClears:{[delves[0].id]:true}}};
  const boons=[];
  const apply=new Function("progression","player","addProgressionBoon","delves",
    extract("dungeonDefinition")+extract("applyDungeonFirstClearBoon")+";return applyDungeonFirstClearBoon")(
      progression,{},value=>boons.push(value),delves);
  assert.equal(apply(delves[0].id),false);
  for (const plan of delves.slice(1)) {
    assert.equal(apply(plan.id),true);
    assert.equal(apply(plan.id),false);
  }
  assert.deepEqual(boons,delves.slice(1).map(plan=>plan.firstClearBoon));
});

test("only cleared halls add a reinforcement and four altar crowns per distinct dungeon",()=>{
  for (const plan of delves) {
    const clears = {unrelated:true};
    assert.equal(rematchRank(plan,clears),0);
    for (const other of delves) {
      clears[other.id]=true;
      const rank=rematchRank(plan,clears);
      assert.equal(rank,clears[plan.id] ? delves.indexOf(other)+1 : 0);
      assert.equal(altarPay(plan.tier,rank),altarPay(plan.tier)+4*rank);
    }
    assert.equal(rematchRank(plan,clears),3);
  }
});

test("returning parties share the rank and guardian count, invalid ranks are ignored",()=>{
  const plan=delves[0], site={plan,cycle:0,mask:3,paid:true,door:{},art:{sync(){}}};
  const game={exploration:{delves:[site]}};
  const apply=new Function("game","hasDelveGear",extract("syncDelve")+extract("applyDelveSnapshot")+";return applyDelveSnapshot")(game,()=>false);
  for (const rank of [2,4,-1,1.5]) {
    apply({[plan.id]:[3,0,plan.enemies.length+2,1,rank]});
    assert.equal(site.rank,2);
    assert.equal(site.remaining,7);
    assert.equal(site.paid,false);
  }
});
