import * as T from "../vendor/three-0.160.0.module.min.js";
import { seededRandom } from "../core/math.js";
import { workshop } from "./moonArt.js";

const {sin,cos}=Math, tau=Math.PI*2;
const tiles=new Map();

// A wrapping cellular grain. Split stone has dark seams and a light chipped
// edge. Wind-packed snow and moorland have softer strokes in the same scale.
function grain(kind) {
  const size=256, random=seededRandom("sky-print:"+kind);
  const rock=kind==="stone", snow=kind==="snow";
  const pixels=new Uint8Array(size*size*4);
  const seeds=Array.from({length:64},()=>[.15+.7*random(),.15+.7*random(),random()]);
  for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
    const u=x/32+.09*sin(y*tau/64), v=y/32+.05*sin(x*tau/32);
    let first=5, second=5, tone=0;
    for (let j=Math.floor(v)-1;j<=Math.floor(v)+1;j++) {
      for (let i=Math.floor(u)-1;i<=Math.floor(u)+1;i++) {
        const p=seeds[(j&7)*8+(i&7)];
        const d=(u-i-p[0])**2+(v-j-p[1])**2;
        if (d<first) {
          second=first;
          first=d;
          tone=p[2];
        } else if (d<second) second=d;
      }
    }
    const seam=second-first;
    const cut=seam<.044 ? -58 : seam<.091 ? 18 : -6;
    const pigment=rock ? 213+27*tone+cut : snow ? 240+12*tone+cut*.27 : 238-23*first;
    const k=4*(y*size+x);
    pixels[k]=pixels[k+1]=pixels[k+2]=Math.min(255,pigment+random()*14-7);
    pixels[k+3]=255;
  }
  for (let i=0;i<(rock ? 270 : 550);i++) {
    const x=random()*size, y=random()*size;
    const s=rock || snow ? .24 : -.74, long=2+random()*(snow ? 18 : 7);
    const tone=random()>.44 ? 255 : snow ? 201 : 140;
    for (let j=0;j<long;j++) {
      const k=4*((Math.floor(y+j*s)&255)*size+(Math.floor(x+j)&255));
      pixels[k]=pixels[k+1]=pixels[k+2]=tone;
    }
  }
  if(kind==="plume") {
    // Stagger alternating rows of dark shafts and light barbs. The same
    // grain reads as shorter fur when mapped at a smaller world scale.
    for(let i=0;i<800;i++) {
      const x=random()*size,y=random()*size,slant=random()*.53-.26;
      const len=8+random()*19;
      for(let j=0;j<len;j++) {
        const spread=sin(j/len*Math.PI)*2.7;
        for(let u=-2;u<=2;u++) {
          const v=Math.floor(y+j+Math.abs(u)*1.83)&255;
          const k=4*(v*size+(Math.floor(x+slant*j+spread*u*.58)&255));
          pixels[k]=pixels[k+1]=pixels[k+2]=u===0 ? 158 : u<0 ? 255 : 203;
        }
      }
    }
  }
  const map=new T.DataTexture(pixels,size,size);
  map.name="Sky "+kind;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.colorSpace=T.SRGBColorSpace;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.anisotropy=4;
  map.needsUpdate=true;
  return {map,uses:0};
}

// All islands share three texture sheets. Release them with the last rock,
// even when distinct flights are being rendered in preview scenes.
export function finish(batch,kind="stone",scale=8) {
  const mesh=batch.mesh(), {material,geometry}=mesh;
  if (!tiles.has(kind)) tiles.set(kind,grain(kind));
  const paper=tiles.get(kind);
  paper.uses++;
  material.map=paper.map;
  function release() {
    material.removeEventListener("dispose",release);
    if (--paper.uses) return;
    paper.map.dispose();
    tiles.delete(kind);
  }
  material.addEventListener("dispose",release);
  const {position:p,normal:n}=geometry.attributes, uv=new Float32Array(p.count*2);
  for(let k=0;k<p.count;k++){
    const floor=Math.abs(n.getY(k))>.64;
    const across=Math.abs(n.getX(k))>Math.abs(n.getZ(k));
    uv[2*k]=(floor || !across ? p.getX(k) : p.getZ(k))/scale;
    uv[2*k+1]=(floor ? p.getZ(k) : p.getY(k))/scale;
  }
  geometry.setAttribute("uv",new T.BufferAttribute(uv,2));
  material.emissive.setHex(0x080710);
  mesh.receiveShadow=true;
  return mesh;
}

// Jagged rock with a weathered cap, or a slanted crystal with a lit facet.
export function shard(w,x,y,z,r,h,lean,base,cap,sides=6) {
  const point=(a,k,t)=>[x+k*r*sin(a)+t*lean,y+t*h,z+k*r*cos(a)];
  const shoulder=a=>point(a,.76,.76+.09*sin(a+lean));
  for(let i=0;i<sides;i++) {
    const a=tau*i/sides,b=tau*(i+1)/sides;
    const u=point(a,1,0),v=point(b,1,0),p=shoulder(a),q=shoulder(b);
    w.face(u,v,q,[base,base,cap]);
    w.face(u,q,p,[base,cap,base]);
    w.face(p,q,point(0,0,1),[base,cap,cap]);
  }
}

export function crags(plan,palette,rim,random) {
  const root=new T.Group(), cliff=workshop(), turf=workshop();
  const {high,low,stone,shade,accent,grain}=palette;
  const n=rim.length, phase=random()*tau;
  const ring=(i,r,h)=>[r*sin(i*tau/n),h,r*cos(i*tau/n)];
  const paint=new T.Color(), wash=new T.Color(high);
  const edge=rim.map((r,i)=>{
    const a=i*tau/n, fault=sin(a*3+phase)+.43*sin(a*9);
    const shelf=.83+random()*.13, step=3.6+random()*3+fault;
    const tip=plan.radius*(.96+.29*sin(phase+a*2)+random()*.17);
    const toe=ring(i,r*(.27+.06*sin(phase+a*4)),-tip);
    if (random()>.63) {
      const [x,,z]=ring(i,r*.72,0);
      shard(cliff,x,-step+1,z,1.8+random()*2.2,-tip*(.56+random()*.42),2*sin(a),stone,shade);
    }
    if (random()>.77) {
      const [x,,z]=ring(i,r*.93,0);
      const veins=plan.biome==="ice" || plan.biome==="ember" || plan.id==="crown";
      shard(cliff,x,-1.2,z,1.1+random()*1.55,-4-random()*8,.5*sin(a),shade,veins ? accent : stone);
      if (!veins) {
        // Root tendrils drape over the lip and cling to the fractured rock.
        const root=ring(i,r,.02);
        for (let j=0;j<3;j++) {
          const h=2+random()*6, tail=ring(i+j*.1,r+j*.2,-h);
          cliff.rod(root,tail,.09+j*.017,0x254738,4);
          cliff.stone(tail,.24,1.21,.24,low,4);
        }
      }
    }
    return [ring(i,r,0),ring(i,r*1.009,-.58-random()*.41),ring(i,r*shelf,-step),
      ring(i,r*(shelf+.07),-step-.34),ring(i,r*.69,-step-5-random()*4),toe,
      [sin(phase)*3,-plan.radius*1.24,cos(phase)*3]];
  });
  // Broken slabs hang below the lip in loose groups. Their steep tops
  // sit well below the landing plane and share the main cliff material.
  for (let i=0;i<6;i++) {
    const j=Math.floor((i+random())*n/6);
    const size=.84+random()*1.76;
    for (let k=0;k<3;k++) {
      const [x,,z]=ring(j+k*.65,rim[j]+3+random()*3,0);
      const h=-5-random()*7-k*1.7,r=size/(k+1);
      shard(cliff,x,h,z,r,-r*2.82,.35*r,stone,shade,5);
      shard(cliff,x,h,z,r,r*.6,-.25*r,low,k===0 ? high : stone,5);
    }
  }
  // Fix the rim to the exact landing polygon. Irregular interior samples
  // keep the colour wash from forming visible radial wedges on the floor.
  const rings=8;
  const floor=Array.from({length:rings+1},(_,k)=>rim.map((r,i)=>{
    const t=k===0 ? 0 : k===rings ? 1 : (k+random()*.45-.225)/rings;
    const pos=ring(i+rngShift(k),r*t,0),[x,,z]=pos;
    const light=.53+.18*sin(x*.4+sin(z*.33))+.19*cos(z*.52+phase)+(k ? random()*.15 : .075);
    const color=paint.setHex(low).lerp(wash,light).multiplyScalar(1-.24*t**4).getHex();
    return {pos,color};
  }));
  function rngShift(k) {
    return k===rings ? 0 : (random()-.5)*.34;
  }
  const tri=(a,b,c)=>turf.face(a.pos,b.pos,c.pos,[a.color,b.color,c.color]);
  for(let i=0;i<n;i++) {
    const j=(i+1)%n;
    for(let k=0;k<rings;k++) {
      const a=floor[k],b=floor[k+1];
      tri(a[i],b[i],b[j]);
      if (k) tri(a[i],b[j],a[j]);
    }
    const u=edge[i],v=edge[j];
    const strata=[low,stone,shade,stone,shade,shade,shade];
    for (let k=0;k<u.length-1;k++) {
      const a=strata[k],b=strata[k+1];
      cliff.face(u[k],v[k+1],v[k],[a,b,a]);
      if (k<5) cliff.face(u[k],u[k+1],v[k+1],[a,b,b]);
    }
  }
  const surface=finish(turf,grain,9);
  root.add(finish(cliff),surface);
  return {root,surface};
}
