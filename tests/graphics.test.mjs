import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import {
  applyShadows, frameLimiter, graphicsCapabilities, presetName, presets, readGraphics, renderScale
} from "../src/systems/graphics.js";

function device({ texture = 8192, buffer = 8192, viewport = [8192, 8192], anisotropy = 16,
  ink = true, samples = [2, 4] } = {}) {
  const gl = {
    MAX_VIEWPORT_DIMS: 0x0d3a, MAX_RENDERBUFFER_SIZE: 0x84e8,
    getParameter(key) { return key === this.MAX_VIEWPORT_DIMS ? viewport : buffer; },
  };
  const renderer = {
    getContext: () => gl, shadowMap: {},
    capabilities: { maxTextureSize: texture, getMaxAnisotropy: () => anisotropy }
  };
  const caps = graphicsCapabilities(renderer, { available: ink, sampleOptions: ink ? samples : [] });
  return { caps, renderer };
}

test("damaged graphics preferences fall back per field and preserve valid choices", () => {
  const { caps } = device();
  const defaults = readGraphics(null, false, caps);
  for (const raw of ["{bad", "null", "[]", "42"]) assert.deepEqual(readGraphics(raw, false, caps), defaults);
  const damaged = { scale: 75, distance: 450, shadows: "4096", grass: "true", filter: 3, aa: 8,
    ink: false, fov: 74, brightness: 70.5, fpsLimit: "60", showFps: true, unknown: 1 };
  assert.deepEqual(readGraphics(JSON.stringify(damaged), false, caps),
    { ...defaults, ink: false, fov: 74, showFps: true });
  const valid = { scale: "85", shadows: "512", distance: 460, grass: false, filter: 8, ink: true,
    aa: 4, sharpen:true, occlusion:true, fov: 50, brightness: 140, fpsLimit: 144, showFps: true };
  assert.deepEqual(readGraphics(JSON.stringify(valid), false, caps), valid);
});

test("legacy performance mode applies only until the first saved graphics profile", () => {
  const { caps } = device();
  const profiles = presets(caps);
  assert.equal(presetName(readGraphics(null, true, caps), profiles), "performance");
  assert.equal(presetName(readGraphics(null, false, caps), profiles), "balanced");
  const saved = { ...profiles.high, fov: 64, brightness: 80, fpsLimit: 120, showFps: true };
  const loaded = readGraphics(JSON.stringify(saved), true, caps);
  assert.deepEqual(loaded, saved);
  assert.equal(presetName(loaded, profiles), "high");
  assert.equal(presetName({ ...loaded, grass: false }, profiles), "custom");
});

test("GPU capabilities constrain available options, presets and restored settings", () => {
  const { caps } = device({ texture: 1024, anisotropy: 0, ink: false });
  assert.deepEqual(caps.filters, [1]);
  assert.deepEqual(caps.samples, [0]);
  assert.ok(caps.shadows.includes("1024") && !caps.shadows.includes("2048"));
  const profiles = presets(caps);
  assert.equal(profiles.high.shadows, "1024");
  const restored = readGraphics('{"shadows":"2048","ink":true,"filter":16,"aa":4}', false, caps);
  assert.equal(restored.filter, 1);
  assert.equal(restored.ink, false);
  assert.equal(restored.aa, 0);
  assert.ok(caps.shadows.includes(restored.shadows));
  assert.equal(restored.sharpen, false);
  assert.equal(restored.occlusion, false);
  const small = device({ buffer: 1024, viewport: [2048, 900] }).caps;
  assert.deepEqual(small.shadows, ["off", "auto", "512"]);
  assert.equal(presets(small).high.shadows, "512");
  const limited = device({ anisotropy: 6, samples: [4] }).caps;
  assert.deepEqual(limited.filters, [1, 2, 4]);
  assert.deepEqual(limited.samples, [0, 4]);
  assert.equal(presets(limited).high.filter, 4);
});

test("native and scaled ultrawide rendering preserve aspect while automatic modes cap pixels", () => {
  const { caps } = device();
  const scale = (value, dpr = 1, handheld = false) => renderScale(value, 3440, 1440, dpr, handheld, caps);
  assert.equal(scale("100"), 1);
  assert.equal(scale("100", 2), 2);
  assert.equal(scale("75", 2), 1.5);
  const pixels = factor => Math.round(3440 * 1440 * factor ** 2);
  assert.equal(pixels(scale("auto")), 3000000);
  assert.equal(pixels(scale("auto", 2, true)), 1200000);
  assert.equal(pixels(scale("low")), 800000);
  assert.equal(renderScale("auto", 640, 360, 3, true, caps), 1.25);
  assert.equal(renderScale("auto", 640, 360, 3, false, caps), 1.5);
  const limited = device({ buffer: 4096, viewport: [3072, 8192] }).caps;
  assert.equal(renderScale("100", 3440, 1440, 2, false, limited), 3072 / 3440);
  assert.equal(renderScale("100", 1440, 3440, 2, false, limited), 4096 / 3440);
});

test("shadow changes release stale maps exactly once and retain a valid texel size when off", () => {
  const { renderer } = device();
  const sun = new THREE.DirectionalLight();
  let disposed = 0;
  const allocate = () => { sun.shadow.map = { dispose() { disposed++; } }; };
  applyShadows(renderer, sun, "auto", false);
  assert.ok(renderer.shadowMap.enabled && sun.castShadow);
  assert.deepEqual(sun.shadow.mapSize.toArray(), [2048, 2048]);
  allocate();
  applyShadows(renderer, sun, "2048", false);
  assert.equal(disposed, 0);
  applyShadows(renderer, sun, "auto", true);
  assert.equal(disposed, 1);
  assert.equal(sun.shadow.map, null);
  assert.deepEqual(sun.shadow.mapSize.toArray(), [1024, 1024]);
  allocate();
  applyShadows(renderer, sun, "off", true);
  applyShadows(renderer, sun, "off", false);
  assert.equal(disposed, 2);
  assert.equal(sun.shadow.map, null);
  assert.ok(!renderer.shadowMap.enabled && !sun.castShadow && sun.shadow.mapSize.x > 0);
  applyShadows(renderer, sun, "512", false);
  assert.deepEqual(sun.shadow.mapSize.toArray(), [512, 512]);
  assert.ok(renderer.shadowMap.enabled && sun.castShadow);
  applyShadows(renderer, sun, "auto", false, 1024);
  assert.deepEqual(sun.shadow.mapSize.toArray(), [1024, 1024]);
});

test("frame caps retain fractional deadlines across refresh rates and restart after stalls", () => {
  for (const [refresh, limit] of [[144, 60], [165, 120], [60, 30], [60, 144], [144, 0]]) {
    const allow = frameLimiter();
    let frames = 0;
    for (let i = 0; i < refresh * 10; i++) if (allow(i * 1000 / refresh, limit)) frames++;
    assert.equal(frames, 10 * Math.min(limit || refresh, refresh));
  }
  const allow = frameLimiter();
  assert.ok(allow(0, 30) && !allow(10, 30));
  assert.ok(allow(15, 60) && !allow(20, 60));
  assert.ok(allow(25, 0) && allow(30, 30));
  assert.ok(allow(2000, 30) && !allow(2010, 30));
});
