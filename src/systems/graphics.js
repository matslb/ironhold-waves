// Display preferences stay with the device, independent of the selected hero.
export const graphicsKey = "ironhold-graphics-v1";
export const scales = ["auto", "low", "50", "67", "75", "85", "100"];
export const limits = [0, 30, 60, 90, 120, 144, 165, 240];
export const distances = [400, 460, 520];
const shadowLevels = ["off", "auto", "512", "1024", "2048"];

export function graphicsCapabilities(renderer, ink) {
  const gl = renderer.getContext();
  const { maxTextureSize } = renderer.capabilities;
  const viewport = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
  const maxSide = Math.min(maxTextureSize, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
  const shadowMax = Math.min(maxSide, ...viewport);
  const maxFilter = renderer.capabilities.getMaxAnisotropy();
  return {
    width: Math.min(maxSide, viewport[0]), height: Math.min(maxSide, viewport[1]),
    filters: [1, 2, 4, 8, 16].filter(n => n === 1 || n <= maxFilter),
    shadows: shadowLevels.filter(n => n === "off" || (n === "auto" ? 512 : Number(n)) <= shadowMax),
    ink: ink.available, samples: [0, ...ink.sampleOptions]
  };
}

// Personal preferences such as FOV and the frame cap survive preset changes.
export function presets(caps) {
  const filter = max => caps.filters.filter(n => n <= max).at(-1);
  return {
    performance: {
      scale:"low", shadows:"off", distance:400, grass:false, filter:1,
      ink:false, aa:0, sharpen:false, occlusion:false
    },
    balanced: {
      scale:"auto", shadows:caps.shadows.includes("auto") ? "auto" : "off", distance:520, grass:true, filter:filter(4),
      ink:caps.ink, aa:0, sharpen:false, occlusion:false
    },
    high: {
      scale:"100", shadows:caps.shadows.at(-1), distance:520, grass:true, filter:filter(16),
      ink:caps.ink, aa:caps.samples.includes(2) ? 2 : 0, sharpen:false, occlusion:caps.ink
    }
  };
}

export function presetName(values, profiles) {
  return Object.keys(profiles).find(key =>
    Object.entries(profiles[key]).every(([field, value]) => values[field] === value)) || "custom";
}

export function readGraphics(serialized, economy, caps) {
  const profiles = presets(caps);
  let saved;
  try { saved = JSON.parse(serialized); } catch { /* Ignore broken browser storage. */ }
  const defaults = !saved && economy ? profiles.performance : profiles.balanced;
  const choice = (field, options, fallback = defaults[field]) =>
    options.includes(saved?.[field]) ? saved[field] : fallback;
  const slider = (field, min, max, fallback) => Number.isInteger(saved?.[field])
    && saved[field] >= min && saved[field] <= max ? saved[field] : fallback;
  return {
    scale:choice("scale", scales), shadows:choice("shadows", caps.shadows),
    distance:choice("distance", distances), grass:choice("grass", [true,false]),
    filter:choice("filter", caps.filters), ink:caps.ink && choice("ink", [true,false]),
    sharpen:caps.ink && choice("sharpen", [true,false]), occlusion:caps.ink && choice("occlusion", [true,false]),
    aa:choice("aa", caps.samples), fov:slider("fov", 50, 74, 58),
    brightness:slider("brightness", 60, 140, 100),
    fpsLimit:choice("fpsLimit", limits, 0), showFps:choice("showFps", [true,false], false)
  };
}

export function renderScale(scale, width, height, dpr, handheld, caps) {
  const pixels = Math.max(1, width * height);
  const native = dpr || 1;
  const ratio = scale === "low" ? Math.min(native, 1, Math.sqrt(800000 / pixels))
    : scale === "auto" ? Math.min(native, handheld ? 1.25 : 1.5, Math.sqrt((handheld ? 1200000 : 3000000) / pixels))
    : native * Number(scale) / 100;
  // Use the same factor on both axes even when one dimension hits a GPU limit.
  return Math.min(ratio, caps.width / Math.max(1,width), caps.height / Math.max(1,height));
}

export function applyShadows(renderer, sun, shadows, handheld, maxSize = 2048) {
  const enabled = shadows !== "off";
  const size = shadows === "auto" ? Math.min(maxSize, handheld ? 1024 : 2048) : Number(shadows);
  renderer.shadowMap.enabled = sun.castShadow = enabled;
  const shadow = sun.shadow;
  if (!enabled || shadow.mapSize.x !== size) {
    shadow.map?.dispose();
    shadow.map = null;
    // The camera follows a whole shadow texel even while shadows are off.
    if (enabled) shadow.mapSize.set(size, size);
  }
}

// Keep the fractional deadline across refreshes (e.g. 60 FPS on 144 Hz).
// Skip before consuming the game clock so simulation time still accumulates.
export function frameLimiter() {
  let next = 0, previous = 0;
  return (now, limit) => {
    if (!limit) { previous = 0; return true; }
    const interval = 1000 / limit;
    if (previous !== limit || now - next >= interval) next = now;
    previous = limit;
    if (now + .5 < next) return false;
    next += interval;
    return true;
  };
}
