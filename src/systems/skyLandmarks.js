import * as T from "../vendor/three-0.160.0.module.min.js";
import { workshop } from "./moonArt.js";
import { finish, shard } from "./skyStrata.js";

const tau=Math.PI*2,{sin,cos}=Math;
const brass=0xd79242, pearl=0xffdf91, basalt=0x332340;

// Joined whorls, used for branches, blossom clusters, and parasol caps.
// Each course gives height, outer radius and the edge colour at that height.
function layers(w,x,y,z,tiers,n=9) {
  function point([h,r],i) {
    const a=i*tau/n;
    return [x+r*sin(a),y+h,z+r*cos(a)];
  }
  for(let k=1;k<tiers.length;k++) {
    const low=tiers[k-1], high=tiers[k], a=low[2],b=high[2];
    for(let i=0;i<n;i++) {
      const p=point(low,i),q=point(low,i+1),u=point(high,i),v=point(high,i+1);
      if(low[1]) w.face(p,q,v,[a,a,b]);
      if(high[1]) w.face(p,v,u,[a,b,b]);
    }
  }
}

function bellflower(w,light,random) {
  const wood=0x703c3b;
  const bend=random()*1.5-1;
  const fork=[bend,3.1,.3];
  w.rod([0,-.5,0],fork,.57,wood,7);
  for(let i=0;i<5;i++) {
    const a=i*tau/5;
    w.rod([sin(a)*1.4,-.1,cos(a)*1.4],[bend*.4,1.3,0],.21,wood);
    const b=[bend+sin(a)*2,4.5+random()*1.1,cos(a)*1.8];
    const c=[bend+sin(a)*3.2,b[1]+1.2,cos(a)*3.1];
    w.rod(fork,b,.34,wood);
    w.rod(b,c,.19,wood);
    w.rod(b,[b[0]*.69,b[1]+2.4,b[2]*.76],.14,wood);
    const [x,y,z]=c;
    const flowers=i%2 ? 0xffbbc6 : 0xff8696;
    layers(w,x,y,z,[[-.65,0,0x6b2549],[-.17,2,0xce4e76],[1,2.62,flowers],[2.2,1.38,0xffb7b3],[2.45,0,0xffe4ca]],7);
    w.stone([x*.84,y+1.6,z*.68],1.94,2,1.93,flowers,7);
    for(let j=0;j<3;j++) {
      const sx=x+1.54*cos(j*2.1),sz=z+1.54*sin(j*2.1);
      w.stone([sx,y+.55,sz],1.1,.9,1.28,j%2?0xf988ad:0xffd1bf,5);
    }
    if(i%2) continue;
    w.rod([x,y,z],[x,y-2.3,z],.026,brass,3);
    w.post([x,y-2.25,z],.28,.28,.1,brass,6);
    light.stone([x,y-1.87,z],.32,.49,.32,pearl,8);
    light.rod([x,y-2.28,z],[x,y-2.86,z],.048,0xff6676,4);
  }
  layers(w,bend,8.76,0,[[-1,0,0xb14478],[.18,3.9,0xf4769c],[1.61,3.16,0xffb3b1],[2.68,0,0xffe0ce]]);
}

function mushroom(w,light,x,z,h,r,tint,random) {
  layers(w,x,0,z,[[-.25,r*.26,0x654665],[.6,r*.2,0xb58886],
    [h*.71,r*.087,0xf1ceb1],[h,r*.18,0xeaa684]],8);
  layers(w,x,h,z,[[-.7,0,0xc67066],[-.12,r*.92,0xffeeb0],[.15,r,0xffc079],
    [r*.42,r*.82,tint],[r*.69,r*.42,tint],[r*.8,0,0xffb0a2]],12);
  for(let i=0;i<8;i++){
    const a=i*tau/8;
    light.face([x,h-.51,z],[x+r*.92*sin(a),h-.15,z+r*.92*cos(a)],
      [x+r*.92*sin(a+.06),h-.15,z+r*.92*cos(a+.06)],0xffeda5);
    const f=random()*.55+.18;
    const level=f<.42 ? .8-.262*f : .69-.675*(f-.42);
    w.stone([x+r*f*sin(a),h+r*level,z+r*f*cos(a)],r*.093,r*.054,r*.095,0xffe1af,5);
  }
}

function grove(w,light,random,plan) {
  if (plan.id==="spear") {
    for(let i=-1;i<=1;i++) {
      const x=i*1.86, h=(i===0?10:6)+random()*2.6;
      const bark=0x68414a;
      w.rod([x,-1,0],[x,h,.64],.28,bark);
      for (let j=1;j<=4;j++){
        const y=h-j*.97, r=1+j*.49;
        layers(w,x,y,.52,[[-.3,0,0x214138],[0,r,0x387349],[1,r*.78,0x839e42],[2.7,0,0xffffa8]],7);
        const angle=j*1.97;
        light.stone([x+r*sin(angle),y-.13,.52+r*cos(angle)],.31,.65,.31,0xff7a4f);
      }
    }
  } else {
    mushroom(w,light,0,.6,6+random()*2,4,0xe95459,random);
    mushroom(w,light,-2.2,-.8,3.7,2.17,0xbb3f78,random);
    mushroom(w,light,1.45,-1.14,2.4,1.35,0xdb682d,random);
  }
}

function glacier(w,light,random,plan) {
  const pine=plan.id==="glass" && random()<.73;
  if (pine) {
    const h=10+random()*4;
    w.post([0,-.6,0],.61,.22,h,0x634759);
    for(let j=0;j<6;j++) {
      const r=3.7-j*.5, y=1.4+(h-4)*j/6;
      for(let k=0;k<9;k++) {
        const tip=[0,y+3.9,0], a=k*tau/9+j, b=(k+1)*tau/9+j;
        const twig=t=>[r*sin(t),y+.52,r*cos(t)];
        const p=twig(a),q=twig(b);
        const snow=[1.23*r*sin(a+.35),y+.47*random()-.16,1.23*r*cos(a+.35)];
        w.face(p,q,snow,0x214b5b);
        w.face(snow,q,tip,[0x84bdd0,0xc5e6ff,0xf8fcff]);
        w.face(snow,tip,p,[0xcbefff,0xf2fbff,0xe0edfc]);
        w.face([0,y+.63,0],p,snow,0x21596a);
        w.face([0,y+.63,0],snow,q,0x164557);
      }
    }
  }
  for (let i=-2;i<=2;i++) {
    const x=i*.82,z=random()*1.8-.69,h=(1.1+random())*(pine ? .8 : 5.8-Math.abs(i)*1.6);
    const lean=x*.84;
    shard(w,x,-.39,z,.82,h,lean,0x2856a4,0x96f7ff);
    light.face([x,-.29,z+.83],[x+lean*.78,h*.76-.39,z+.63],
      [x+.13,h*.12-.39,z+.8],0x8effff);
  }
}

function furnace(w,light,random,plan) {
  const arch=plan.id==="flint";
  for(let i=-2;i<=2;i++) {
    const x=i*1.25, h=arch ? (i===0 ? 1.1 : 10-Math.abs(i)*2) : 6+random()*5-Math.abs(i)*1.5;
    const y=h+random()*.36,z=random()-.45;
    const c=i%2 ? 0x543c48 : 0x46273a;
    layers(w,x,0,z,[[-1,1.37,basalt],[y*.56,1,c],[y*.58,1.09,0x8b5348],
      [y-.23,.86,c],[y,.91,0xcf5033],[y+.31,.81,basalt],[y+.5,0,basalt]],6);
    light.post([x,y-.14,z],.91,.92,.21,0xff8714,6);
    light.face([x,y-.12,z+.92],[x-.2,y-.1,z+.92],[x-.2,y*.62,z+.98],0xff671a);
  }
  if (arch) {
    w.rod([-1.2,8.5,0],[1.2,8.4,0],.97,0x6c3b4a,6);
    for(let i=-1;i<=1;i++) light.stone([i*.45,6.8,0],.22,1.12,.22,i?0xff6139:0xffbd54);
  }
}

function spire(w,light,random) {
  const h=6.4+random()*6;
  layers(w,0,0,0,[[-.8,2,basalt],[1.1,1.8,0x77608e],[1.3,1.5,brass],
    [h-.81,1.02,0x34294e],[h-.24,1.55,0x554270],[h,1.69,0xffbb64],[h+.34,.79,0x523984]],8);
  for(let j=0;j<4;j++) {
    const a=tau*(j+.5)/4;
    const x=sin(a),z=cos(a);
    shard(w,x*1.3,h-1,z*1.3,.46,4.6,x*.73,0x2c2852,0xe2b744);
    light.rod([x*1.5,1.23,z*1.5],[x*1.17,h-.75,z*1.17],.047,0xc68cff);
    for(let k=0;k<4;k++) {
      const from=k*Math.PI/8+a, to=from+Math.PI/8, y=2.82+h;
      const p=b=>[cos(b)*2.8,y+sin(b)*2.8,0];
      w.rod(p(from),p(to),.12,brass);
    }
  }
  light.stone([0,h+2.82,0],.98,2.24,.98,0xc99dff,8);
}

function aqueduct(w,light) {
  const stone=0xbcddce, slate=0x2b6980;
  for(const s of [-1,1]) {
    const x=3.5*s;
    layers(w,x,0,0,[[-.4,1.6,slate],[.64,1.39,stone],[.82,1.17,brass],
      [1.24,.84,slate],[7,.79,stone],[7.34,1.12,brass],[8.67,1.24,slate]],8);
    light.post([x,1.04,0],1.16,1.13,.17,0xffd266,8);
    for(let j=0;j<6;j++) {
      const arc=i=>[s*3.5*cos(i*Math.PI/12),5+3.48*sin(i*Math.PI/12),0];
      w.rod(arc(j),arc(j+1),.62,j%2?stone:0xe0d9c1,6);
    }
    w.rod([0,8.99,.74*s],[x*1.24,8.99,.74*s],.38,brass,5);
    for(let j=0;j<3;j++) w.stone([x+j*s,0,-1.1],.81,1.42-j*.38,.74,slate);
  }
  w.rod([-4.7,8.58,0],[4.7,8.58,0],.75,stone,6);
  light.rod([-4.67,8.97,0],[4.67,8.97,0],.47,0x61e4e5);
  for (let j=0;j<17;j++) {
    const x=-4.28+j*.54,h=1.1+.41*sin(j*.63)+1.32*cos(j);
    if (Math.abs(x)>1.82) {
      const p=[x,8.57,-.86],q=[x+.1,7.84-h,-1.06];
      w.rod(p,q,.09,0x227763,4);
      w.stone(q,.17,.34,.17,j%2 ? 0x5baf72 : 0x2d846b,5);
    }
    light.stone([x,9.25,.69],.39,.24+.18*cos(j),.51,0xcaffed,5);
  }
  // A curtain of water arches over the outer edge. Thin ribs of foam
  // separate the ribbons, which taper away long before the cloud sea.
  for (let i=0;i<9;i++) {
    const x=(i-4)*.43;
    const stream=(d,t)=>[x+d+(t**3)*.65*sin(i*4),9.41-(34+sin(i*3.8)*6.8)*t*t,5*t+.61];
    for(let j=0;j<8;j++) {
      const a=j/8,b=(j+1)/8;
      const colour=[0x67e1de,0x4bbeca,0x7cdbd8,0x42a6d0][i%4];
      light.quad(stream(0,a),stream(.43,a),stream(.43,b),stream(0,b),colour);
    }
  }
}

const makers={ember:furnace,fern:grove,ice:glacier,bell:bellflower,tide:aqueduct,crown:spire};

export function landmark(plan,kind,random) {
  const piece=new T.Group(),w=workshop(),light=workshop();
  makers[kind](w,light,random,plan);
  const body=finish(w,"stone",9);
  body.castShadow=true;
  piece.add(body,light.mesh(true));
  return piece;
}

// At flight distances the rocks and trees need their silhouette, but not
// individual lanterns and gills. Weld nearby vertices in each landmark's
// local frame, then batch the surviving faces in island coordinates.
export function distantRim(landmarks) {
  const w=workshop(), p=new T.Vector3(), tint=new T.Color();
  for(const {piece} of landmarks) {
    piece.updateMatrix();
    for(const mesh of piece.children) {
      const {position,color}=mesh.geometry.attributes, cells=new Map();
      const links=[];
      for(let i=0;i<position.count;i++) {
        p.fromBufferAttribute(position,i);
        const key=Math.round(p.x)+Math.round(p.z)*64+Math.round(p.y)*4096;
        let cell=cells.get(key);
        if (!cell) {
          cell={points:new T.Vector3(),count:0};
          cells.set(key,cell);
        }
        cell.points.add(p);
        cell.count++;
        links.push(cell);
      }
      for(const cell of cells.values()) {
        cell.v=cell.points.divideScalar(cell.count).applyMatrix4(piece.matrix).toArray();
      }
      for(let i=0;i<links.length;i+=3) {
        const a=links[i],b=links[i+1],c=links[i+2];
        if (a===b || b===c || a===c) continue;
        w.face(a.v,b.v,c.v,tint.fromBufferAttribute(color,i+2).getHex());
      }
    }
  }
  return w.mesh();
}
