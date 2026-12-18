import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { makeInkPass } from "../src/systems/woodcut.js";

function fixture({ color = [4, 2], depth = [4, 2], webgl2 = true, hdr = true } = {}) {
  const gl = {
    RENDERBUFFER: 1, SAMPLES: 2, RGBA16F: 3, DEPTH_COMPONENT24: 4,
    getInternalformatParameter(target, format, query) {
      assert.equal(target, this.RENDERBUFFER);
      assert.equal(query, this.SAMPLES);
      assert.ok(webgl2 && hdr);
      if (format === this.RGBA16F) return Int32Array.from(color);
      assert.equal(format, this.DEPTH_COMPONENT24);
      return Int32Array.from(depth);
    }
  };
  const targets = [];
  const renderer = {
    info: { autoReset: true },
    capabilities: { isWebGL2: webgl2 },
    extensions: { has: name => hdr && name === "EXT_color_buffer_float" },
    getContext: () => gl,
    getDrawingBufferSize: size => size.set(640, 360),
    setRenderTarget(frame) { if (frame) targets.push(frame); },
    render() {}
  };
  const draw = makeInkPass(renderer);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
  return { draw, targets, paint: direct => draw(scene, camera, direct) };
}

test("ink exposes the intersection of supported color and depth sample counts", () => {
  assert.deepEqual(fixture().draw.sampleOptions, [2, 4]);
  assert.deepEqual(fixture({ depth: [8, 4] }).draw.sampleOptions, [4]);
  assert.deepEqual(fixture({ color: [8, 2], depth: [8, 4] }).draw.sampleOptions, []);
  const { draw, paint, targets } = fixture({ color: [] });
  assert.equal(draw.available, true);
  draw.configure({aa:4});
  paint();
  assert.equal(targets[0].samples, 0);
});

test("WebGL1 and missing float color buffers skip ink and MSAA entirely", () => {
  for (const config of [{ webgl2: false }, { hdr: false }]) {
    const { draw, targets, paint } = fixture(config);
    assert.equal(draw.available, false);
    assert.deepEqual(draw.sampleOptions, []);
    draw.configure({aa:4});
    paint();
    assert.equal(targets.length, 0);
  }
});

test("changing samples disposes the previous frame once and recreates it on demand", () => {
  const { draw, paint, targets } = fixture();
  paint();
  assert.equal(targets[0].samples, 0);
  let disposed = 0;
  targets[0].addEventListener("dispose", () => disposed++);
  draw.configure({aa:4});
  assert.equal(disposed, 1);
  assert.equal(targets.length, 1);
  paint();
  assert.equal(targets[1].samples, 4);
  assert.equal(targets[1].texture.type, THREE.HalfFloatType);
  assert.equal(targets[1].depthTexture.type, THREE.UnsignedIntType);
  targets[1].addEventListener("dispose", () => disposed++);
  draw.configure({aa:4});
  paint();
  assert.equal(targets[2], targets[1]);
  assert.equal(disposed, 1);
  draw.configure({aa:0});
  paint(true);
  paint(true);
  assert.equal(disposed, 2);
  draw.configure({aa:4});
  paint();
  assert.equal(targets[3].samples, 4);
  draw.configure({aa:2});
  paint();
  assert.equal(targets[4].samples, 2);
  draw.configure({aa:0});
  paint();
  assert.equal(targets[5].samples, 0);
});

test("smoothing, sharpening and occlusion each work with ink disabled", () => {
  const { draw, paint, targets } = fixture();
  for (const effect of [{aa:2}, {sharpen:true}, {occlusion:true}]) {
    const before = targets.length;
    draw.configure(effect);
    paint(true);
    assert.equal(targets.length, before+1);
    assert.equal(targets.at(-1).samples, effect.aa || 0);
    draw.configure({});
    paint(true);
    assert.equal(targets.length, before+1);
  }
});
