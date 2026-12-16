import { test } from "node:test";
import assert from "node:assert/strict";
import { journalMapPin } from "../src/systems/journalMap.js";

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
