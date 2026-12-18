import test from "node:test";
import assert from "node:assert/strict";
import { survey } from "../src/systems/atlas.js";

function fixture(t) {
  const previous = globalThis.document;
  t.after(() => { if (previous) globalThis.document = previous; else delete globalThis.document; });
  const transforms = [], frames = [], cuts = [];
  let path;
  const ctx = {
    setTransform(...args) { transforms.push(args); },
    fillRect() {}, stroke() {}, moveTo() {}, lineTo() {},
    beginPath() { path = []; },
    arc(x,z,r) { path.push([x,z,r]); },
    fill() {
      assert.equal(this.globalCompositeOperation, "destination-out");
      cuts.push(path);
    }
  };
  globalThis.document = {createElement: () => ({getContext: () => ctx})};
  const view = {drawImage(mask,x,y,w,h) { frames.push([mask.width,mask.height,x,y,w,h]); }};
  const atlas = survey({seed:"vale", tiles:[5050,5050]}, "vale");
  return { atlas, transforms, frames, cuts, paint: (w=204,s=.2,d=6) => atlas.cover(view,w,s,d) };
}

test("the mask starts with saved and newly surveyed tiles, then cuts only fresh tiles", t => {
  const {atlas, paint, cuts, transforms, frames} = fixture(t);
  atlas.uncover(10,0,1);
  paint();
  assert.deepEqual(cuts, [[[0,0,1.88],[2,0,1.88]]]);
  atlas.trace([{x:10,z:0},{x:10,z:20}],1);
  atlas.uncover(10,20,1);
  paint();
  assert.deepEqual(cuts[1], [[2,2,1.88],[2,4,1.88]]);
  assert.equal(atlas.uncover(10,10,1),0);
  paint();
  assert.equal(cuts.length,2);
  assert.equal(transforms.length,1);
  assert.equal(frames.length,3);
  assert.deepEqual(atlas.save().tiles,[5050,5150,5151,5152]);
});

test("scale, width and pixel ratio changes rebuild the mask and consume pending tiles once", t => {
  const {atlas, paint, cuts, transforms, frames} = fixture(t);
  paint();
  atlas.uncover(10,0,1);
  paint(204,.4,6);
  paint(204,.4,6);
  paint(102,.4,6);
  paint(102,.4,4);
  assert.equal(cuts.length,4);
  for (const path of cuts.slice(1)) assert.deepEqual(path, [[0,0,3.76],[4,0,3.76]]);
  assert.deepEqual(transforms.at(-1), [4,0,0,4,204,204]);
  assert.deepEqual(frames.at(-1), [408,408,0,0,102,102]);
});
