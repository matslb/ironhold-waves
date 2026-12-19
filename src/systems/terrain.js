import { borderBiomes, landmarks, trackDistance } from "./borderlands.js";
import { smoothstep } from "../core/math.js";

// Three.PlaneGeometry is rotated around X. Within each cell the shared
// diagonal connects (1,0) to (0,1). Bilinear interpolation can float above it.
export function groundHeight(position, size, segments, x, z) {
  const u = Math.min(segments, Math.max(0, (x / size + 0.5) * segments));
  const v = Math.min(segments, Math.max(0, (z / size + 0.5) * segments));
  const column = Math.min(segments - 1, Math.floor(u));
  const row = Math.min(segments - 1, Math.floor(v));
  const stride = segments + 1;
  const start = row * stride + column;
  const tx = u - column;
  const tz = v - row;
  const left = position.getZ(start + stride);
  const right = position.getZ(start + 1);
  if (tx + tz <= 1) {
    return position.getZ(start) * (1 - tx - tz) + tx * right + tz * left;
  }
  return position.getZ(start + stride + 1) * (tx + tz - 1) + (1 - tx) * left + (1 - tz) * right;
}

function levelCourt(position,size,segments,{x,z},radius,blendEnd,rise) {
  const step=size/segments;
  const height=groundHeight(position,size,segments,x,z)+rise;
  const u=(x+size/2)/step, v=(z+size/2)/step, reach=blendEnd/step;
  for (let j=Math.ceil(v-reach);j<=v+reach;j++) {
    for (let i=Math.ceil(u-reach);i<=u+reach;i++) {
      const k=j*(segments+1)+i;
      const r=step*Math.hypot(i-u,j-v);
      if (r<blendEnd) position.setZ(k,height+(position.getZ(k)-height)*smoothstep(radius,blendEnd,r));
    }
  }
}

// Shape the raised terrace before grading the road so the last climb stays walkable.
export function gradeObservatory(position,size,segments,observatory) {
  levelCourt(position,size,segments,observatory,24,40,3);
}

// Cut small level courts into the existing relief. Blend away from each
// court at its actual elevation, including on the high northern shoulders.
export function gradeCourts(position,size,segments) {
  for (const site of landmarks) levelCourt(position,size,segments,site,10,21,0);
}

// Tints live on the same vertices the character walks on. The shared
// monochrome detail map adds grain without introducing another depth layer.
export function paintValley(THREE, geometry, biomes, influence) {
  const position = geometry.attributes.position;
  const colors = new Float32Array(position.count * 3);
  const meadow = new THREE.Color(0x529967);
  const summit = new THREE.Color(0xe6edf1);
  const regions = {
    desert: new THREE.Color(0xd89054), swamp: new THREE.Color(0x428578),
    mountain: new THREE.Color(0x7389a0), briar: new THREE.Color(0x346553)
  };
  const color = new THREE.Color();
  const cliff = new THREE.Color(0x375870);
  const lee = new THREE.Color(0x244767);
  const normal = geometry.attributes.normal;
  const uplands = [0xc07a42,0x625884,0x9b7e3f,0x87b5c4].map(c=>new THREE.Color(c));
  const borders=borderBiomes.map(b=>[b,new THREE.Color(b.soil)]);
  const dust=new THREE.Color(0xf2b16b), salt=new THREE.Color(0x92cfc5);
  const scree = new THREE.Color(0xab9279);
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const z = -position.getY(i);
    const h = position.getZ(i);
    const noise = Math.sin(x * 0.15 + z * 0.04) * 0.5 + Math.cos(z * 0.23 - x * 0.08) * 0.5;
    let snowfield = 0;
    color.copy(meadow);
    for (const region of biomes) {
      if (!regions[region.id]) continue;
      const weight = influence(region, x, z);
      if (!weight) continue;
      const edge = THREE.MathUtils.smoothstep(weight, 0, 0.21 + noise * 0.09);
      color.lerp(regions[region.id], edge);
      if (region.id === "mountain") snowfield = edge * THREE.MathUtils.smoothstep(h, 10, 17);
    }
    const edge = THREE.MathUtils.smoothstep(Math.hypot(x,z)+noise*9,262,330)
      * THREE.MathUtils.smoothstep(Math.abs(z),92,190);
    if (edge) {
      // Let the heather, ochre and glacial shelves feather into the central valleys.
      const side = THREE.MathUtils.smoothstep(x+noise*16,-55,55);
      const band = z>0 ? 2 : 0;
      color.lerp(uplands[band],edge*(1-side)).lerp(uplands[band+1],edge*side);
      if (band && x>0) snowfield=Math.max(snowfield,edge*side*THREE.MathUtils.smoothstep(h+noise*4,2,11));
    }
    if (Math.abs(x)>250 || Math.abs(z)>280) {
      for (const [region,dye] of borders) {
        const d=((x-region.x)/region.rx)**2+((z-region.z)/region.rz)**2;
        const t=1-smoothstep(.58,1.1,d+noise*.12);
        color.lerp(dye,t);
        snowfield*=1-t;
      }
      const trail=trackDistance(x,z);
      if (trail<5) color.lerp(x>0?dust:salt,.83*(1-smoothstep(.9,4.2,trail+.55*noise)));
    }
    const rock = THREE.MathUtils.smoothstep(h+noise*2.1,11,24);
    color.lerp(noise > .55 ? scree : cliff, rock);
    // Local +Y faces world -Z. Give the leeward faces a cut of blue
    // and keep snow on shelves and ridgelines, above the exposed stone.
    if (h > 8) {
      const facing = normal.getX(i) * -.81 + normal.getY(i) * .59;
      const steep = 1 - THREE.MathUtils.smoothstep(normal.getZ(i), .56, .86);
      const crest = THREE.MathUtils.smoothstep(h + noise * 6 + facing * 4, 27, 33);
      const snow = Math.max(crest, snowfield * (1 - steep));
      const shade = 1 - THREE.MathUtils.smoothstep(facing + noise * .13, -.23, .03);
      color.lerp(summit, snow);
      color.lerp(lee, rock * shade * (.86 - .34 * snow));
    }
    color.multiplyScalar(.91 + noise * .31 + .09 * Math.cos(.7 * x + Math.sin(z))).toArray(colors, i * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

// Cull blocks of the finished plane while sharing the exact vertices, normals
// and paint along every seam. Movement still samples the original height grid.
export function tileValley(THREE, geometry, material) {
  const root = new THREE.Group();
  root.rotation.x = -Math.PI / 2;
  root.userData.staticBatch = false;
  const { widthSegments: columns, heightSegments: rows } = geometry.parameters;
  const source = geometry.index.array;
  const position = geometry.attributes.position;
  const point = new THREE.Vector3();
  const cells = 70;
  for (let y = 0; y < rows; y += cells) {
    const height = Math.min(cells, rows - y);
    for (let x = 0; x < columns; x += cells) {
      const width = Math.min(cells, columns - x);
      const tile = new THREE.BufferGeometry();
      for (const [name, attribute] of Object.entries(geometry.attributes)) tile.setAttribute(name, attribute);
      // PlaneGeometry stores the two triangles of each cell in row order.
      const indices = new source.constructor(width * height * 6);
      for (let row = 0; row < height; row++) {
        const start = ((y + row) * columns + x) * 6;
        indices.set(source.subarray(start, start + width * 6), row * width * 6);
      }
      tile.setIndex(new THREE.BufferAttribute(indices, 1));
      // Three's default bounds would cover the entire shared position buffer.
      const box = new THREE.Box3();
      for (let row = y; row <= y + height; row++) {
        const start = row * (columns + 1) + x;
        for (let i = start; i <= start + width; i++) {
          box.expandByPoint(point.fromBufferAttribute(position, i));
        }
      }
      tile.boundingBox = box;
      tile.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
      const mesh = new THREE.Mesh(tile, material);
      mesh.receiveShadow = true;
      root.add(mesh);
    }
  }
  return {
    root,
    dispose() {
      root.removeFromParent();
      for (const mesh of root.children) mesh.geometry.dispose();
      root.clear();
    }
  };
}

// A road follows both the square grid and its x+z diagonals. Splitting at
// these boundaries keeps every triangle in one terrain face. Shared world
// UVs give overlapping junctions the same ink pattern in any orientation.
export function paveRoad(THREE, points, indices, spacing, height) {
  const vertices = [], uv = [], faces = [];
  const along = (p,axis) => axis === 2 ? p[0]+p[1] : p[axis];
  function emit(poly,axis) {
    if (poly.length < 3) return;
    if (axis === 3) {
      const start = vertices.length/3;
      for (const [x,z] of poly) {
        vertices.push(x,height(x,z)+.009,z);
        uv.push(x/9.6,z/4.8);
      }
      for (let k=2; k<poly.length; k++) faces.push(start,start+k-1,start+k);
      return;
    }
    const values = poly.map(p => along(p,axis));
    const edge = (Math.floor((Math.min(...values)+1e-6)/spacing)+1)*spacing;
    if (edge >= Math.max(...values)-1e-6) return emit(poly,axis+1);
    const lo = [], hi = [];
    for (let i=0; i<poly.length; i++) {
      const j = (i+1)%poly.length;
      const a = poly[i], b = poly[j];
      const u = values[i]-edge, v = values[j]-edge;
      if (u<=0) lo.push(a);
      if (u>=0) hi.push(a);
      if (u*v<0) {
        const t = u/(u-v);
        const intersection = [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];
        lo.push(intersection);
        hi.push(intersection);
      }
    }
    emit(lo,axis+1);
    emit(hi,axis);
  }
  for (let i=0; i<indices.length; i+=3) {
    emit([points[indices[i]],points[indices[i+1]],points[indices[i+2]]],0);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return geometry;
}

// Use one palette for junctions and ribbons. Coordinate-based colour keeps
// the junction under each overlap identical even when two roads turn.
export function tintRoad(THREE,geometry,biomes,influence) {
  const dyes = {mountain:0x908782,desert:0xa4603d,swamp:0x8e7149,briar:0x94664a};
  const regions=biomes.map(region=>[region,new THREE.Color(dyes[region.id])]);
  const earth=new THREE.Color(0xb88854),shale=new THREE.Color(0x8a8271);
  const p=geometry.attributes.position, color=new THREE.Color();
  const rgb=new Float32Array(p.count*3);
  for (let i=0;i<p.count;i++) {
    const x=p.getX(i), z=p.getZ(i);
    const grain=Math.sin(x*2.14+z*.64)*Math.cos(z*1.74-x*.32);
    color.copy(earth);
    for (const [region,dye] of regions) {
      const t=THREE.MathUtils.smoothstep(influence(region,x,z),0,.29);
      if (t) color.lerp(dye,t);
    }
    color.lerp(shale,THREE.MathUtils.smoothstep(p.getY(i),6,13)*.61);
    color.multiplyScalar(.98+.12*grain).toArray(rgb,3*i);
  }
  geometry.setAttribute("color",new THREE.BufferAttribute(rgb,3));
  return geometry;
}
