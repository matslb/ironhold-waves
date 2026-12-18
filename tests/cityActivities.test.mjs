import test from "node:test";
import assert from "node:assert/strict";
import { cityActivities, lapLimit } from "../src/systems/cityActivities.js";
import { watchPosts, footwork } from "../src/systems/cityGrounds.js";

function practice(progress = 0) {
  const site = (plan,offset) => ({marks:plan.map(([x,z])=>({
    position:{x:offset+x,z},glow:{},arrow:{position:{}},cup:{rotation:{}}
  }))});
  const bells = {state:"active",progress}, drill = {state:"active",progress:0};
  const watch = site(watchPosts,200), yard = site(footwork,420);
  const duties = cityActivities(watch,yard,bells,drill);
  return {bells,drill,watch,yard,duties};
}

test("the watch holds its place across saves, movement, and an open Quickstep quest",()=>{
  const {watch,bells,duties} = practice(1);
  const mark = watch.marks[1], p = mark.position;
  assert.equal(duties.target(bells),mark);
  assert.equal(duties.tick(1,watch.marks[0].position,false,true),undefined);
  assert.equal(duties.tick(1,p,true,true),undefined);
  assert.equal(duties.tick(1,p,false,false),undefined);
  duties.tick(.8,{...p,x:p.x+.4},false,true);
  assert.equal(duties.tick(.8,p,false,true),undefined);
  assert.match(duties.guide().label,/Stand still/);
  assert.equal(duties.tick(.2,p,false,true).bell,true);
  bells.progress++;
  duties.paint(.01,.4,true);
  assert.equal(mark.glow.visible,true);
  assert.equal(mark.arrow.visible,false);
  assert.equal(watch.marks[2].arrow.visible,true);
  assert.equal(duties.tick(1,p,false,true),undefined);
  assert.equal(duties.guide(),undefined);
});

test("Quickstep reads only the next mark and restarts after a timeout, mounting or interruption",()=>{
  const {yard,drill,duties} = practice();
  const [a,b,c] = yard.marks.map(m=>m.position);
  const step=(point,dt=.1,mounted=false)=>duties.tick(dt,point,mounted,true);
  step(c);
  assert.equal(duties.guide(),undefined);
  step(a);
  step(c);
  assert.equal(duties.target(drill),yard.marks[1]);
  assert.match(step(b,lapLimit).message,/reset/);
  assert.equal(duties.marksCrossed,0);
  step(a);
  assert.match(step(b,.2,true).message,/Dismount/);
  step(a);
  step(b);
  duties.interrupt();
  assert.equal(duties.guide(),undefined);
  assert.equal(duties.marksCrossed,0);
  assert.equal(drill.progress,0);
});

test("a finished drill can be replayed on request without changing the completed quest",()=>{
  const {yard,drill,duties} = practice();
  const lap = () => yard.marks.map(m=>duties.tick(2,m.position,false,true)).at(-1);
  assert.equal(lap().time,6);
  drill.state="done";
  drill.progress=4;
  assert.equal(lap(),undefined);
  duties.practise();
  assert.equal(duties.guide().mark,yard.marks[0]);
  assert.equal(lap().time,6);
  assert.deepEqual(drill,{state:"done",progress:4});
  assert.equal(lap(),undefined);
});
