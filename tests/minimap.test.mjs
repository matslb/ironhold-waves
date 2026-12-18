import test from "node:test";
import assert from "node:assert/strict";
import { Matrix3, Vector2 } from "../src/vendor/three-0.160.0.module.min.js";
import { MINIMAP_DPR } from "../src/config/gameplay.js";
import { compactBearing, createMinimap } from "../src/systems/minimap.js";

// Canvas composes local transforms on the right. Observe positions in logical pixels.
function fixture() {
  const noop = () => {};
  const stack = [], labels = {}, images = [], ticks = [];
  let matrix = new Matrix3(), arrow;
  const point = (x,y) => new Vector2(x,y).applyMatrix3(matrix).divideScalar(MINIMAP_DPR);
  const layer = { save:noop, restore:noop, beginPath:noop, arc:noop, stroke:noop, moveTo:noop,
    lineTo:(x,y) => ticks.push({x,y}) };
  const view = {
    clearRect:noop, arc:noop, beginPath:noop, closePath:noop, lineTo:noop, fill:noop, stroke:noop, strokeText:noop,
    scale:(x,y) => matrix.multiply(new Matrix3().makeScale(x,y)),
    translate:(x,y) => matrix.multiply(new Matrix3().makeTranslation(x,y)),
    rotate:a => matrix.multiply(new Matrix3().makeRotation(a)),
    save:() => stack.push(matrix.clone()),
    restore:() => { matrix = stack.pop(); },
    drawImage:() => images.push(matrix.clone()),
    moveTo:(x,y) => { arrow = { base:point(0,0), tip:point(x,y) }; },
    fillText:(text,x,y) => {
      labels[text] = point(x,y);
      near(point(x+1,y).sub(labels[text]),1,0);
    }
  };
  const map = createMinimap({getContext:()=>view, ownerDocument:{createElement:()=>({getContext:()=>layer})}});
  return {map, images, labels, ticks, view, get arrow() { return arrow; }};
}

function near(point,x,y) {
  assert.ok(Math.hypot(point.x-x, point.y-y)<1e-6, `expected (${x},${y}), got (${point.x},${point.y})`);
}

test("a turn rotates the cached map and compass together, keeping the dungeon arrow upright",()=>{
  const f = fixture(), {map, labels, images} = f;
  const c = map.center;
  map.refresh({x:c+20,y:c},0,true);
  const r = c-labels.N.y;
  assert.ok(r > map.mapRadius && r < c);
  near(labels.N,c,c-r);
  near(labels.E,c+r,c);
  map.turn(-Math.PI/2);
  near(labels.E,c,c-r);
  near(labels.N,c-r,c);
  near(f.arrow.base,c,c-20);
  const d = Math.SQRT1_2;
  map.turn(-Math.PI/4);
  near(labels.N,c-d*r,c-d*r);
  near(labels.E,c+d*r,c-d*r);
  near(f.arrow.base,c+d*20,c-d*20);
  near(f.arrow.tip.clone().sub(f.arrow.base).normalize(),0,-1);
  near(new Vector2(20,0).applyMatrix3(images.at(-1)).divideScalar(MINIMAP_DPR),f.arrow.base.x,f.arrow.base.y);
  map.turn(-Math.PI/4);
  assert.equal(images.length,3);
});

test("pausing keeps north at the top and shows the player's heading, even at the same yaw",()=>{
  const f = fixture(), {map,labels} = f;
  const c = map.center, point={x:c+17,y:c-11};
  map.refresh(point,-Math.PI/2,true);
  const r = c-labels.E.y;
  map.refresh(point,-Math.PI/2,false);
  near(labels.N,c,c-r);
  near(labels.E,c+r,c);
  near(f.arrow.base,point.x,point.y);
  near(f.arrow.tip.clone().sub(f.arrow.base).normalize(),1,0);
});

test("compact bearings keep near and distant turns legible without changing direction", () => {
  const player = { x: 102, y: 102 };
  near(compactBearing(player, player, 86), 102, 102);
  near(compactBearing(player, { x: 102, y: 99 }, 86), 102, 76);
  near(compactBearing(player, { x: 60, y: 82 }, 86), 60, 82);
  near(compactBearing(player, { x: 402, y: 502 }, 86), 141.6, 154.8);
});

test("compact turns keep a larger upright player and a single readable north mark",()=>{
  const f = fixture(), {map, labels, ticks, view} = f;
  const c = map.center, point = {x:c+20,y:c};
  map.refresh(point,0,true,true);
  const radius = c-labels.N.y, height = c-f.arrow.tip.y;
  assert.ok(height >= 14);
  assert.ok(radius >= map.mapRadius && radius <= c-12);
  assert.equal(view.fillStyle, "#ffda78");
  assert.match(view.font, /22px/);
  assert.equal(ticks.length, 7);
  map.turn(Math.PI/2);
  assert.deepEqual(Object.keys(labels), ["N"]);
  near(labels.N,c+radius,c);
  near(f.arrow.base,c,c+20);
  near(f.arrow.tip,c,c+20-height);
  assert.equal(ticks.length, 7, "turns reuse the cached rim");
  map.refresh(point,Math.PI/2,true);
  assert.deepEqual(Object.keys(labels), ["N","E","S","W"]);
  near(f.arrow.tip,c,c+20-8);
});
