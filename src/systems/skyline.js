import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { seededRandom } from "../core/math.js";

// One continuous panorama on an open cylinder. Paths run beyond the seam
// on both sides. Tint against the clock's cloud light, including at night.
export function cutHorizon(sunDisc) {
  const random = seededRandom("Ironhold · northern ridge");
  const paper = document.createElement("canvas");
  const w = paper.width = 4096;
  const h = paper.height = 512;
  const ctx = paper.getContext("2d");
  function shape(color, ...points) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i+1]);
    ctx.closePath();
    ctx.fill();
  }
  const sky = ctx.createLinearGradient(0, 12, 0, 354);
  sky.addColorStop(0,"#378bad00");
  sky.addColorStop(0.65,"#ffbf5e9c");
  sky.addColorStop(1,"#ffde94");
  ctx.fillStyle = sky;
  ctx.fillRect(0,0,w,h);
  for (let i = 0; i < 52; i++) {
    const x = 180 + random() * (w - 380), y = 55 + random() * 170;
    const breadth = 32 + random() * 135;
    ctx.globalAlpha = 0.4 + random() * 0.42;
    for (let j = 0; j < 5; j++) {
      const dx = x + j * breadth * 0.143;
      const dy = y - 22 * Math.sin(j * 0.8) * random();
      shape("#ffe5b0", x - breadth * .75, y, dx - 21, dy, dx + 12, dy - 4, x + breadth, y - 1);
    }
    shape("#ffe5b0", x - 64, y + 7, x + breadth, y + 2, x+22,y+8);
  }
  ctx.globalAlpha = 1;
  // Space the massifs around lower passes. The first view down the mill
  // road (+.36 radians) falls in a pass, with tall walls on either side.
  // Keep the same number of random samples, layers and panorama texels.
  const foot = 364;
  const ranges = [
    [37, 142, 88, 80, "#cab698", "#82a6ad", "#fff3d5"],
    [23, 157, 94, 108, "#679ca9", "#406e86", "#ffeac0"],
    [32, 248, 63, 26, "#38828b", "#1a5067", "#8ac4bc"]
  ];
  for (const [count, baseY, spread, gain, base, shadow, light] of ranges) {
    const step = w / count;
    for (let i = 0; i < count; i++) {
      const mid = (i + random() * .8) * step;
      const ridge = Math.cos(mid * Math.PI * 12 / w + .4);
      const mass = Math.max(0, ridge) ** 2;
      const pass = Math.min(0, ridge) ** 2;
      const peak = baseY + random() * spread - (mass - pass * .55) * gain;
      const radius = step * (1.1 + random() * .8 + mass * .41);
      const height = foot - peak;
      const shoulder = height * (.235 + .065 * Math.sin(i * 2.46));
      for (const x of [mid-w, mid, mid+w]) {
        if (x + radius < 0 || x - radius > w) continue;
        const p = x + radius * .14;
        const ledge = peak + shoulder;
        shape(base, x-radius,foot, x-radius*.47,ledge+33, x-radius*.33,ledge,
          x-radius*.26,ledge-4, x,peak, x+radius*.38,ledge, x+radius,foot);
        shape(shadow, x,peak, p,ledge+9, x-13,ledge+28, x+radius*.4,foot,
          x+radius,foot, x+radius*.38,ledge);
        // A ragged snow shoulder and a split seam down the leeward face.
        shape(light, x,peak, x-radius*.26,ledge-4, x-radius*.33,ledge,
          x-radius*.15,peak+shoulder*.65, x-radius*.26,ledge+7,
          x-2,peak+shoulder*.42, p,ledge+9, x+8,peak+shoulder*.29, x+radius*.25,peak+shoulder*.72);
        if (mass > .48 && gain > 30) {
          shape(light, p,ledge+9, x+13,ledge+25, x+radius*.19,peak+height*.65,
            x+4,ledge+28, x-13,ledge+28);
          shape(shadow, x-radius*.26,ledge-4, x-radius*.4,ledge+68,
            x-radius*.34,ledge+55, x-radius*.57,ledge+98);
        }
        for (let j = 0; j < 19; j++) {
          const a = (j * .137) % .8 + .12;
          const b = (j * .624) % .73 + .15;
          const y = peak + height*a + 2;
          const u = x - radius*b*a;
          shape(j % 4 ? shadow : light, u,y, u+2.3,y, u-16*a-3,y+14+19*a);
          const v = x + radius * b * a;
          shape(base, v,y, v+1.5,y, v+16*a,y+11+9*a);
        }
      }
    }
  }

  // Foreground fir ridge dissolves into atmospheric fog at ground level.
  for (let i = 0; i < w; i += 4) {
    const y = 323 + 12*Math.sin(i*Math.PI/128) + 7*Math.cos(i*Math.PI/64);
    shape("#134964",i-7,y+11, i,y-8-random()*23, i+8,y+11);
    ctx.fillRect(i,y,4,34);
  }
  const mist = ctx.createLinearGradient(0,294,0,363);
  mist.addColorStop(0,"#69a0b000");
  mist.addColorStop(1,"#82bac6");
  ctx.fillStyle = mist;
  ctx.fillRect(0,294,w,h-294);
  const map = new THREE.CanvasTexture(paper);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  const mountain = new THREE.MeshBasicMaterial({
    map, fog: false, side: THREE.BackSide, transparent: true, depthWrite: false, toneMapped: false
  });
  // Stretch the peaks without lifting the mist band off the ground.
  const height = 278;
  const horizon = new THREE.Mesh(new THREE.CylinderGeometry(316,316,height,96,1,true), mountain);
  horizon.position.y = height * (354 / h - .5);
  horizon.renderOrder = -4;
  const sun = document.createElement("canvas");
  sun.width = sun.height = 512;
  const c = sun.getContext("2d");
  c.translate(256,256);
  c.fillStyle = "#fff";
  for (let i = 0; i < 64; i++) {
    c.rotate(Math.PI / 32);
    c.globalAlpha = 0.5;
    c.beginPath();
    c.moveTo(-2,93); c.lineTo(0,i%2 ? 172 : 247); c.lineTo(2,93);
    c.fill();
  }
  c.globalAlpha = 1;
  c.beginPath(); c.arc(0,0,83,0,Math.PI*2); c.fill();
  c.strokeStyle = "#fff";
  c.lineWidth = 3;
  c.beginPath(); c.arc(0,0,90,0,Math.PI*2); c.stroke();
  sunDisc.map = new THREE.CanvasTexture(sun);
  sunDisc.transparent = true;
  sunDisc.depthWrite = false;
  sunDisc.toneMapped = false;
  const aureole = new THREE.Mesh(new THREE.PlaneGeometry(112,112), sunDisc);
  aureole.position.set(-108, 69, 189);
  aureole.lookAt(0,0,0);
  aureole.renderOrder = -3;
  return { horizon, aureole };
}
