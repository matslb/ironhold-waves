import * as THREE from "../vendor/three-0.160.0.module.min.js";

// Each player sees the same foe relative to their own level.
const green = new THREE.Color(0x5be78e), yellow = new THREE.Color(0xffe349);
const orange = new THREE.Color(0xff902d), red = new THREE.Color(0xff4347), purple = new THREE.Color(0xc474ff);

function difficultyColor(gap) {
  if (gap < 0) return green;
  if (gap === 0) return yellow;
  if (gap <= 2) return orange;
  if (gap <= 5) return red;
  return purple;
}

const trackWidth = 480;
const cap = 48;

// The brass end caps extend beyond the fill, so even low HP stays visible.
function paintFrame() {
  const canvas = document.createElement("canvas");
  canvas.width = trackWidth + 2 * cap;
  canvas.height = 80;
  const ctx = canvas.getContext("2d");
  function polygon(color, points) {
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  const brass = ctx.createLinearGradient(0,0,0,canvas.height);
  brass.addColorStop(0,"#ffedac");
  brass.addColorStop(.42,"#f7ba56");
  brass.addColorStop(1,"#c47a33");
  const edge = "#100f1c";
  ctx.fillStyle = edge;
  ctx.fillRect(cap,0,trackWidth,canvas.height);
  ctx.fillStyle = brass;
  ctx.fillRect(cap,3,trackWidth,74);
  ctx.fillStyle = "#12192b";
  ctx.fillRect(cap,9,trackWidth,62);
  function finial(x, direction) {
    ctx.save();
    ctx.translate(x,40);
    ctx.scale(direction,1);
    polygon(edge, [[0,-40],[17,-40],[48,0],[17,40],[0,40]]);
    polygon(brass, [[0,-37],[14,-37],[41,0],[14,37],[0,37],[0,31],[5,31],[5,-31],[0,-31]]);
    polygon(edge, [[8,0],[19,-22],[34,0],[19,22]]);
    polygon("#fff1c8", [[14,0],[19,-9],[25,0],[19,9]]);
    ctx.restore();
  }
  finial(cap + trackWidth,1);
  finial(cap,-1);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

// Delay canvas work until the first visible instance, then share the texture.
const trim = new THREE.MeshBasicMaterial({ transparent:true, depthWrite:false, toneMapped:false });
trim.onBeforeRender = () => {
  trim.map = paintFrame();
  delete trim.onBeforeRender;
};
const frames = new Map();

export function healthFrame(width) {
  if (!frames.has(width)) frames.set(width, new THREE.PlaneGeometry(width, 1));
  const frame = new THREE.Mesh(frames.get(width), trim);
  frame.scale.x = 1 + 2 * cap / trackWidth;
  return frame;
}

export function updateHealthBar(bar, fill, level, heroLevel, camera, depth, baseScale = 1) {
  if (!Number.isInteger(level) || level < 1) return;
  fill.material.color.copy(difficultyColor(level - heroLevel));
  const distance = depth ?? camera.position.distanceTo(bar.parent.position);
  const viewHeight = globalThis.innerHeight || 720;
  const unitsPerPixel = 2 * distance / (viewHeight * camera.projectionMatrix.elements[5] * bar.parent.scale.x);
  // Let close bars follow their model. At range, keep enough screen width
  // to judge remaining HP without stretching status icons.
  const far = THREE.MathUtils.smoothstep(distance, 10, 32);
  const minWidth = Math.min(42, viewHeight * .1);
  const scale = Math.max(baseScale, minWidth * unitsPerPixel / fill.geometry.parameters.width);
  bar.scale.setScalar(scale);
  const height = (14 - 4 * far) * unitsPerPixel / scale;
  bar.userData.frame.scale.y = height;
  fill.scale.y = height * .66;
}
