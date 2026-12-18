import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { seededRandom } from "../core/math.js";
import { valleyRadius } from "./windTrails.js";

const tau=Math.PI*2;
const slate=[0x32445c,0x485f78,0x697990,0xa7bbca];
const sandstone=[0x693f45,0x955445,0xb3744e,0xe1a362];
const basalt=[0x1e394e,0x345768,0x52808a,0x81b298];
const snow=0xe0f1fa;
function strata(x,z) {
  if (x>Math.abs(z)*2.6 || (x<0 && z<0 && z<x*.54)) return sandstone;
  if (x<0 || z<0) return basalt;
  return slate;
}

function facets() {
  const xyz=[],rgb=[],uv=[], tint=new THREE.Color();
  function face(a,b,c,dye,light) {
    tint.setHex(dye).multiplyScalar(light);
    const alongX=Math.abs(a[0]-b[0])>Math.abs(a[2]-b[2]);
    for (const p of [a,b,c]) {
      xyz.push(...p);
      rgb.push(tint.r,tint.g,tint.b);
      uv.push(p[alongX?0:2]/9,(p[1]+p[alongX?2:0]*.28)/9);
    }
  }
  function finish(material) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.Float32BufferAttribute(xyz,3));
    geo.setAttribute("color",new THREE.Float32BufferAttribute(rgb,3));
    geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,material);
    mesh.receiveShadow=true;
    return mesh;
  }
  return {face,finish};
}

export function rockFaceMaterial(map) {
  return new THREE.MeshStandardMaterial({map,flatShading:true,roughness:1,vertexColors:true});
}

// Share every seam, including the last. The buried toe is just beyond the
// travel limit. Higher shelves step back irregularly above the rivers and
// the high passes. One continuous mesh keeps it out of the box camera index.
export function escarpment(ground,material) {
  const random=seededRandom("ironhold:watershed"), {face,finish}=facets();
  const count=768;
  const profiles=Array.from({length:count},(_,i)=>{
    const a=tau*(i+.48*(random()-.5))/count, x=Math.cos(a), z=Math.sin(a);
    const foot=ground(x*valleyRadius,z*valleyRadius);
    const bench=6.4+3*random()+2.1*Math.sin(a*51);
    const shelf=2+2*Math.sin(a*26);
    const spur=5+5*Math.cos(a*34);
    const shoulder=bench+5+random()*6;
    const crest=shoulder+20+11*Math.cos(a*13)+5*Math.sin(a*47)+9*random();
    const point=(d,h)=>[(valleyRadius+d)*x,foot+h,(valleyRadius+d)*z];
    return [
      point(.65,-15),point(.92+random()*.56,3+2*random()),
      point(1.8+shelf+random(),bench),point(4+shelf+random()*3,bench+.8),
      point(11+spur*.5+random()*3,shoulder),point(15+spur+random()*3,shoulder+1.6),
      point(20+spur+random()*6,crest-4),point(29+spur+random()*8,crest),
      point(53+random()*12,crest+18*Math.cos(a*17)),point(90,-25)
    ];
  });
  for (let i=0;i<count;i++) {
    const u=profiles[i], v=profiles[(i+1)%count];
    const colors=strata(u[0][0],u[0][2]);
    const frost=u[7][1]>46 && colors!==sandstone;
    const bands=[1,2,3,1,2,1,2,3,1];
    for (const [j,band] of bands.entries()) {
      const dye=frost && (j===6 || j===7) ? snow : colors[band];
      const hue=.74+.36*random();
      face(u[j],v[j],u[j+1],dye,hue);
      face(v[j],v[j+1],u[j+1],dye,hue*(.75+.36*random()));
    }
  }
  return finish(material);
}

// Broad, split crowns, a tilted bedding plane and a narrow ledge at the
// joint. Mirror the face winding of the inward-facing valley wall.
export function crag(material,x,z,radius,height,sides,frozen=false) {
  const random=seededRandom("crag:"+x+":"+z), {face,finish}=facets();
  const colors=frozen ? slate : strata(x,z);
  const lean=(random()-.5)*.4, dip=(random()-.5)*.36;
  const columns=Array.from({length:sides},(_,i)=>{
    const a=tau*i/sides, r=.85+.2*random();
    const dx=r*Math.cos(a),dz=r*Math.sin(a);
    const at=(w,t)=>[radius*(w*dx+lean*t),height*(t+w*dx*dip),radius*w*dz];
    const width=.44+random()*.34, h=.8+.2*random();
    const base=at(1,0);
    base[1]=-Math.max(height*.5,radius*2.5);
    return [base,at(.97,.16),at(.82,.47),at(.68,.49),at(width,h-.08),at(width*.86,h)];
  });
  const cap=frozen ? snow : colors[3];
  for (let i=0;i<sides;i++) {
    const u=columns[i],v=columns[(i+1)%sides];
    for (const [j,dye] of [colors[0],colors[1],colors[3],colors[2],cap].entries()) {
      face(u[j],u[j+1],v[j],dye,.79+random()*.33);
      face(v[j],u[j+1],v[j+1],dye,.73+random()*.31);
    }
    face(u[5],[lean*radius,height,0],v[5],cap,.91+random()*.18);
  }
  const rock=finish(material);
  rock.castShadow=frozen;
  return rock;
}
