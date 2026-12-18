import * as T from "../vendor/three-0.160.0.module.min.js";
import { workshop } from "./moonArt.js";
import { beast } from "./skyBestiary.js";

const ink=0x21162e, red=0xff4b3d, amber=0xffba52;
const clamp=t=>Math.max(0,Math.min(1,t));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

function healthBar(root,width,y) {
  const bar=new T.Mesh(new T.PlaneGeometry(width*1.07,width*.108),new T.MeshBasicMaterial({color:ink}));
  const fill=new T.Mesh(new T.PlaneGeometry(width,width*.054),new T.MeshBasicMaterial());
  bar.add(fill);
  bar.position.y=y;
  fill.position.z=.013;
  root.add(bar);
  return (foe,air,cam,show=true)=>{
    bar.visible=show;
    if (!show) return;
    bar.quaternion.copy(root.quaternion).invert().multiply(cam.quaternion);
    fill.scale.x=foe.hp/foe.health;
    fill.position.x=width*(fill.scale.x-1)*.5;
    fill.material.color.setHex(air.target===foe ? 0xffd565 : 0xff7259);
  };
}

// Keep the attack footprint at its full width from the start. The moving
// line reaches the fixed edge when a charge, spit or slam is released.
function strikeZone(root,ram) {
  const line=new T.MeshBasicMaterial({color:red,transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false});
  const zone=new T.Mesh(ram ? new T.PlaneGeometry(1,1) : new T.CircleGeometry(1,48),line.clone());
  const edge=workshop();
  if (ram) {
    for (const s of [-1,1]) {
      const x=s*.5;
      edge.quad([x,-.5,0],[x,.5,0],[x*.933,.5,0],[x*.933,-.5,0],red);
      for(let i=0;i<5;i++) {
        const z=.426-i*.204;
        edge.quad([.328*s,z,0],[0,z-.061,0],[0,z-.081,0],[.328*s,z-.02,0],amber);
      }
    }
  } else edge.ring(.94,.06,0,red,48);
  const outline=edge.mesh(true);
  const cursor=new T.Mesh(ram?new T.PlaneGeometry(1,.016):new T.RingGeometry(.966,1,48),line);
  zone.rotation.x=-Math.PI/2;
  outline.rotation.x=ram?0:Math.PI/2;
  cursor.position.z=.028;
  outline.position.z=.014;
  zone.add(outline,cursor);
  root.add(zone);
  return (foe,charge)=>{
    zone.visible=foe.mode==="windup";
    if (!zone.visible) return;
    const range=ram ? 14.07 : foe.radius;
    zone.position.set(0,.23,ram ? range*.5 : distance(foe,foe.aim));
    zone.scale.set(ram ? 2*foe.radius : range,range,1);
    zone.material.opacity=.14+.16*charge;
    cursor.material.color.setHex(charge>.72 ? 0xffed83 : amber);
    if(ram) cursor.position.y=.49-charge*.98;
    else cursor.scale.setScalar(.12+.88*charge);
  };
}

export function prowler(type) {
  const root=new T.Group(), model=beast(type), ram=type==="ram", spider=type==="spindle";
  const meter=healthBar(root,ram?2.71:spider?2.41:3.27,ram?3.51:spider?3.14:5.04);
  const warn=strikeZone(root,ram);
  const shadow=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({
    color:ink,transparent:true,opacity:.31,depthWrite:false
  }));
  shadow.rotation.x=-Math.PI/2;
  shadow.position.y=.067;
  shadow.scale.set(ram?1.02:spider?1.53:1.76,ram?1.79:1.56,1);
  root.add(model.root,shadow);
  function animate(foe,t,air,cam) {
    root.visible=foe.hp>0;
    if(!root.visible) return;
    root.position.set(foe.x,foe.y,foe.z);
    root.rotation.y=foe.heading;
    const load=foe.mode==="windup" ? clamp(1-foe.timer/foe.windup) : 0;
    model.animate(foe,t,load);
    warn(foe,load);
    meter(foe,air,cam,air.foot || distance(foe,air)<22);
  }
  return {root,animate};
}

export function sentinel(type) {
  const root=new T.Group(), model=beast(type), eye=type==="eye";
  const meter=healthBar(root,eye?5:4,eye?6.3:3.65);
  const warning=new T.Mesh(new T.TorusGeometry(1,.063,5,42),new T.MeshBasicMaterial({color:red}));
  const lock=workshop(), radius=eye?5.7:3.49;
  for(let i=0;i<4;i++){
    const a=(i+.5)*Math.PI/2;
    const point=(theta,r)=>[Math.sin(theta)*r,Math.cos(theta)*r,0];
    lock.face(point(a-.083,radius),point(a+.083,radius),point(a,radius-.72),0x74fff0);
  }
  const sight=lock.mesh(true);
  root.add(model.root,warning,sight);
  function animate(foe,t,air,cam) {
    root.visible=foe.hp>0;
    if (!root.visible) return;
    root.position.set(foe.x,foe.y,foe.z);
    root.rotation.y=Math.atan2(air.x-foe.x,air.z-foe.z);
    const load=clamp(1-foe.wait/.8);
    const pitch=Math.atan2(foe.y-air.y-2,distance(foe,air));
    model.root.rotation.x=pitch*(eye ? .9 : .28+.41*load);
    model.animate(foe,t,load);
    meter(foe,air,cam);
    sight.visible=air.target===foe;
    sight.quaternion.copy(root.quaternion).invert().multiply(cam.quaternion);
    sight.scale.setScalar(1+.05*Math.sin(6*t));
    warning.quaternion.copy(sight.quaternion);
    warning.material.color.setHex(foe.wait<.26?amber:red);
    warning.visible=foe.wait<.8;
    warning.scale.setScalar((eye?4:2)+foe.wait*3);
  }
  return {root,animate};
}
