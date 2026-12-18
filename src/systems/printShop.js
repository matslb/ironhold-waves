import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { seededRandom } from "../core/math.js";

// Reuse dies of a given scale. Values are nearly neutral so each object can
// still be dyed independently without changing its UVs or its batch key.
export function makePrintShop(renderer) {
  const papers = new Map();
  let anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  function detail(seed, style, repeatX = 1, repeatY = 1) {
    const id = [style, repeatX, repeatY].join(":");
    if (papers.has(id)) return papers.get(id);
    const canvas = document.createElement("canvas");
    const size = style === "ground" ? 512 : 256;
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    const random = seededRandom("block-" + seed);
    ctx.fillStyle = "#fffcf6";
    ctx.fillRect(0, 0, size, size);
    // Wrap the marks that cross seams.
    function cut(x, y, width, depth, dy, opacity, pigment = "#112543") {
      ctx.fillStyle = pigment;
      ctx.globalAlpha = opacity;
      const overflowX = x + width > size;
      const overflowY = y + dy - depth < 0 || y + dy + depth > size || y + depth > size;
      for (let i = 0; i <= +overflowX; i++) {
        for (let j = 0; j <= +overflowY; j++) {
          const u = x - i * size, v = y + j * (y < size / 2 ? size : -size);
          ctx.beginPath();
          ctx.moveTo(u, v);
          ctx.lineTo(u + width * 0.76, v + dy * 0.76 - depth * 0.3);
          ctx.lineTo(u + width, v + dy);
          ctx.lineTo(u + width * 0.28, v + dy * 0.28 + depth);
          ctx.fill();
        }
      }
    }
    const flecks = (n, length, depth, slant, alpha) => {
      for (let i = 0; i < n; i++) {
        const w = length * (0.2 + random());
        cut(random() * size, random() * size, w, depth * (0.35 + random()),
          w * slant, alpha * (0.3 + random()));
      }
    };
    switch (style) {
      case "ground":
        flecks(300, 27, 5, -0.3, 0.068);
        for (let i = 0; i < 205; i++) {
          const x = random() * size, y = random() * size;
          const h = 2 + random() * 6;
          for (let j = 0; j < 3; j++) {
            cut((x + j * 3) % size, y, 1 + j * 2, 2.4, -h * (j === 1 ? 1.5 : 0.85), 0.17);
          }
        }
        break;
      case "grass":
      case "leaf":
      case "hide":
        for (let i = 0; i < 145; i++) {
          const x = random() * size, y = random() * size;
          for (let j = 0; j < 4; j++) cut((x + j * 3) % size, y, 5 + random() * 5, 3, -9 - j, 0.19);
        }
        break;
      case "path":
        flecks(86, 15, 3, -0.14, 0.14);
        for (let i = 0; i < 32; i++) {
          const x = random() * size, y = random() * size;
          const w = random() * 17 + 4;
          cut(x, y, w, w * 0.42, 0, 0.2);
          cut(x, y + w * 0.24, w * 1.3, 2.5, 0, 0.21);
        }
        break;
      case "stone":
      case "roof":
      case "scales": {
        const w = style === "stone" ? 64 : 32, h = style === "roof" ? 32 : 256 / 12;
        const drop = style === "stone" ? 0 : 8;
        ctx.strokeStyle = "#081e36";
        ctx.lineWidth = style === "stone" ? 2.25 : 3;
        for (let row = 0; row <= Math.round(size / h); row++) {
          const y = row * h;
          for (let x = (row % 2 ? -w / 2 : 0); x < size; x += w) {
            ctx.globalAlpha = 0.075 + random() * 0.13;
            ctx.beginPath();
            ctx.moveTo(x, y - h);
            ctx.lineTo(x + w, y - h);
            ctx.lineTo(x + w, y - drop);
            ctx.lineTo(x + w * 0.7, y);
            ctx.lineTo(x + w * 0.3, y);
            ctx.lineTo(x, y - drop);
            ctx.closePath();
            ctx.fillStyle = "#102440";
            ctx.fill();
            ctx.globalAlpha = 0.38;
            ctx.stroke();
            for (let j = 0; j < 3; j++) cut(x + j * 5 + 2, y - drop - 2, w * 0.24, 1.8, -h * 0.45, 0.25);
          }
        }
        break;
      }
      case "wood":
        for (let x = 0; x < size; x += 5) {
          ctx.strokeStyle = "#2c1931";
          ctx.globalAlpha = random() * 0.34;
          ctx.lineWidth = 1 + random() * 3;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.bezierCurveTo(x - 14, 90, x + 16, 168, x, size);
          ctx.stroke();
        }
        flecks(90, 2, 7, -14, 0.19);
        break;
      case "thatch":
        flecks(510, 15, 4, -1.85, 0.18);
        for (let y = 0; y <= size; y += 64) {
          for (let x = 0; x < size; x += 12) cut(x, y, 18, 5, -13, 0.28);
        }
        break;
      case "cloth":
      case "linen":
        for (let y = 0; y < size; y += 16) {
          for (let x = 0; x < size; x += 32) {
            cut(x, y + 8, 16, 3, -8, 0.13);
            cut(x + 16, y, 16, 3, 8, 0.13);
          }
        }
        flecks(65, 12, 1.6, -1, 0.11);
        break;
      case "metal":
        for (const x of [0, 32, 90, 162, 175]) {
          for (let i = 0; i < 3; i++) cut(x + i * 5, 256, 97, i ? 4 : 26, -256, 0.11);
        }
        flecks(65, 21, 1.8, -0.67, 0.15);
        break;
      case "sand":
      case "water":
        flecks(140, 38, 3.8, 0.07, style === "water" ? 0.27 : 0.14);
        break;
      case "leather":
        flecks(200, 14, 3, -0.8, 0.12);
        break;
      case "skin":
        flecks(50, 7, 2, -0.18, 0.04);
        break;
      default:
        flecks(158, 15, 3, -0.31, 0.09);
    }
    flecks(260, 3, 1.6, -0.2, 0.069);
    const texture = new THREE.CanvasTexture(canvas);
    texture.name = id;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
    texture.anisotropy = anisotropy;
    papers.set(id, texture);
    return texture;
  }
  detail.setFiltering = value => {
    if (value === anisotropy) return;
    anisotropy = value;
    for (const texture of papers.values()) {
      texture.anisotropy = value;
      texture.needsUpdate = true;
    }
  };
  return detail;
}
