import { valleyRadius } from "./windTrails.js";
// The survey is local to a valley. Learning a route does not activate travel.
const size = 10;
const cell = (i, j) => (i + 50) * 100 + j + 50;
const valid = k => Number.isInteger(k) && k >= 0 && k < 10000 &&
  Math.hypot(Math.floor(k / 100) - 50, k % 100 - 50) <= valleyRadius / size;
const tileCount = Array.from({length:10000}, (_,k)=>k).filter(valid).length;
export function survey(saved, seed) {
  const tiles = new Set(seed && saved?.seed === seed && Array.isArray(saved.tiles) ? saved.tiles.filter(valid) : []);
  const pending = [];
  let mask, maskWidth, maskScale, maskDpr;
  const known = (x,z) => {
    const i=Math.round(x/size), j=Math.round(z/size);
    return Math.hypot(i,j)<=valleyRadius/size && tiles.has(cell(i,j));
  };
  function uncover(x, z, radius) {
    const before = tiles.size;
    for (let i = Math.ceil((x-radius)/size); i <= (x+radius)/size; i++) {
      for (let j = Math.ceil((z-radius)/size); j <= (z+radius)/size; j++) {
        // Overlapping the edge with a large survey must not wrap a row.
        if (Math.abs(j)>valleyRadius/size) continue;
        const k = cell(i,j);
        if (!tiles.has(k) && valid(k) && (x-i*size)**2 + (z-j*size)**2 <= radius**2) {
          tiles.add(k);
          if (mask) pending.push(k);
        }
      }
    }
    return tiles.size - before;
  }
  function trace(points, width) {
    for (let i=1; i<points.length; i++) {
      const a = points[i-1], b = points[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b.x-a.x,b.z-a.z) / size));
      for (let k=0; k<=n; k++) uncover(a.x+(b.x-a.x)*k/n, a.z+(b.z-a.z)*k/n, width);
    }
  }
  const count = () => tiles.size;
  const percent = () => Math.min(100, Math.floor(100 * count() / tileCount));
  const save = () => ({ seed, tiles: Array.from(tiles) });
  // This opaque layer also covers quest circles, city plans and undiscovered
  // POIs. Friends and the selected bearing are drawn over the finished atlas.
  function cover(ctx, width, scale, dpr) {
    const rebuild = !mask || width !== maskWidth || scale !== maskScale || dpr !== maskDpr;
    if (rebuild) {
      mask ||= document.createElement("canvas");
      maskWidth = width;
      maskScale = scale;
      maskDpr = dpr;
      mask.width = mask.height = width*dpr;
      const c = mask.getContext("2d"), centre = width/2;
      c.setTransform(dpr,0,0,dpr,centre*dpr,centre*dpr);
      c.fillStyle = "#102231";
      c.fillRect(-centre,-centre,width,width);
      c.lineWidth = .38;
      c.strokeStyle = "#284153";
      c.beginPath();
      for (let i=-width; i<=width; i+=4) {
        c.moveTo(i-centre,-centre);
        c.lineTo(i+centre,centre);
      }
      c.stroke();
    }
    // Surveyed tiles only accumulate, so each discovery can erase just
    // the new circles from the existing fog.
    if (rebuild || pending.length) {
      const c = mask.getContext("2d");
      c.globalCompositeOperation = "destination-out";
      c.beginPath();
      for (const k of rebuild ? tiles : pending) {
        const x = (Math.floor(k/100)-50)*size*scale, z = (k%100-50)*size*scale;
        const r = size*scale*.94;
        c.moveTo(x+r,z);
        c.arc(x,z,r,0,Math.PI*2);
      }
      c.fill();
      pending.length = 0;
    }
    ctx.drawImage(mask,0,0,width,width);
  }
  return { uncover, known, trace, count, percent, save, cover };
}
