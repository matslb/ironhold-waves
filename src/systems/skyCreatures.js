import * as T from "../vendor/three-0.160.0.module.min.js";
import { ENEMY_CUE_DISTANCE_SQ, EXPLORATION_ENEMY_DETAIL_DISTANCE_SQ } from "../config/gameplay.js";
import { healthFrame, updateHealthBar } from "./enemyLevel.js";
import { workshop } from "./moonArt.js";
import { beast } from "./skyBestiary.js";

const ink=0x21162e, red=0xff4b3d, amber=0xffba52;
const clamp=t=>Math.max(0,Math.min(1,t));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

function healthBar(root,width,y) {
  const bar=new T.Group();
  const frame=healthFrame(width);
  bar.userData.frame=frame;
  frame.scale.y=width*.108;
  const fill=new T.Mesh(new T.PlaneGeometry(width,1),new T.MeshBasicMaterial({color:0xff7259,toneMapped:false}));
  // Put temporary cues outside the dark track so missing HP stays legible.
  const rim=new T.Mesh(frame.geometry,new T.MeshBasicMaterial());
  fill.scale.y=width*.078;
  rim.scale.x=1.034;
  rim.position.z=-.013;
  bar.add(fill,rim,frame);
  bar.position.y=y;
  fill.position.z=.013;
  root.add(bar);
  const point=new T.Vector3(),inverse=new T.Quaternion();
  return (foe,air,cam,heroLevel,show=true)=>{
    // A flanking beast may pass between the follow camera and hero.
    // Keep its meter from obscuring the attack coming from the far side.
    const depth=-bar.getWorldPosition(point).sub(cam.position)
      .applyQuaternion(inverse.copy(cam.quaternion).invert()).z;
    const distanceSq=(air.x-foe.x)**2+(air.z-foe.z)**2;
    bar.visible=show && depth>1.5 && distanceSq<EXPLORATION_ENEMY_DETAIL_DISTANCE_SQ;
    if (!bar.visible) return;
    const baseScale=Math.min(1,depth*.31/width);
    bar.quaternion.copy(root.quaternion).invert().multiply(cam.quaternion);
    const detailed=distanceSq<=ENEMY_CUE_DISTANCE_SQ;
    updateHealthBar(bar,fill,foe.level,heroLevel,cam,depth,baseScale);
    rim.scale.y=frame.scale.y*1.34;
    fill.scale.x=foe.hp/foe.health;
    fill.position.x=width*(fill.scale.x-1)*.5;
    rim.visible=detailed && (!!foe.open || air.target===foe);
    if (rim.visible) rim.material.color.setHex(foe.open ? 0xffbd41 : 0x74fff0);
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
  return foe=>{
    const winding=foe.mode==="windup";
    zone.visible=winding || foe.mode==="leap" || foe.mode==="rush" || foe.mode==="spit";
    if (!zone.visible) return;
    const left=winding ? foe.timer+foe.transport : foe.timer;
    const charge=clamp(1-left/(foe.windup+foe.transport));
    const dx=foe.aim.x-foe.x,dz=foe.aim.z-foe.z;
    const along=dx*Math.sin(foe.heading)+dz*Math.cos(foe.heading);
    const across=dx*Math.cos(foe.heading)-dz*Math.sin(foe.heading);
    const range=ram ? Math.max(.4,along) : foe.radius;
    zone.position.set(across,.23-foe.lift,ram ? along*.5 : along);
    zone.scale.set(ram ? 2*foe.radius : range,range,1);
    zone.material.opacity=.12+.19*charge;
    cursor.material.color.setHex(left<.28 ? 0xfff790 : amber);
    if(ram) cursor.position.y=.49-charge*.98;
    else cursor.scale.setScalar(.12+.88*charge);
  };
}

// Venom follows the same clock and fixed landing point as its warning.
// The arc and taper make a lob distinguishable from the spider itself.
function venom(root) {
  const batch=workshop();
  batch.stone([0,0,0],.32,.4,.32,0xc1ff56,10);
  for(let i=0;i<6;i++) {
    const x=.25*Math.cos(i*2.4),z=.25*Math.sin(i*2.4);
    batch.stone([x,-.21,z],.106,.32,.105,i%2 ? 0xf5ffa3 : 0x74db35);
    batch.stone([x,-.84-i*.14,z],.065,.16,.065,0xe0ff72);
  }
  const orb=batch.mesh(true);
  root.add(orb);
  const up=new T.Vector3(0,1,0),v=new T.Vector3();
  return foe=>{
    orb.visible=foe.mode==="spit";
    if (!orb.visible) return;
    const u=foe.airtime,d=distance(foe,foe.aim);
    const apex=1.24+d*.16, muzzle=Math.min(d,1.23);
    orb.position.set(0,1.22*(1-u)+4*apex*u*(1-u)+.14,muzzle+(d-muzzle)*u);
    v.set(0,4*apex*(1-2*u)-1.22,d-muzzle).normalize();
    orb.quaternion.setFromUnitVectors(up,v);
  };
}

// A short trail of embers behind the hooves makes a committed sprint
// readable from the side even when the ram runs out of the frame.
function embers(root) {
  const sparks=workshop();
  for (let i=0;i<16;i++) {
    const x=(i%2?1:-1)*(.57+.36*Math.sin(i));
    const z=-1.05-i*.29;
    sparks.stone([x,.21+.27*(1+Math.sin(i*3)),z],.062,.078,.2,i%3 ? 0xff8032 : 0xffdf6e);
  }
  const dust=sparks.mesh(true);
  root.add(dust);
  return (foe,t)=>{
    dust.visible=foe.mode==="rush";
    if (!dust.visible) return;
    dust.scale.z=Math.min(1,foe.airtime*foe.length*.32);
    dust.position.y=.09*Math.sin(t*25);
  };
}

export function prowler(type) {
  const root=new T.Group(), model=beast(type), ram=type==="ram", spider=type==="spindle";
  const meter=healthBar(root,ram?2.71:spider?2.41:3.27,ram?3.51:spider?3.85:5.7);
  const warn=strikeZone(root,ram);
  const motion=spider ? venom(root) : ram ? embers(root) : null;
  const shadow=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({
    color:ink,transparent:true,opacity:.31,depthWrite:false
  }));
  shadow.rotation.x=-Math.PI/2;
  root.add(model.root,shadow);
  function animate(foe,t,air,cam,heroLevel) {
    root.visible=foe.hp>0;
    if(!root.visible) return;
    // Use deck coordinates for the shadow and the warning. Only the body
    // and health bar rise during a leap. As the attacker moves the painted
    // circle stays on the exact landing point locked in at windup.
    const lift=foe.lift || 0;
    root.position.set(foe.x,foe.y+lift,foe.z);
    root.rotation.y=foe.heading;
    shadow.position.y=.065-lift;
    shadow.scale.set((ram?1.02:spider?1.53:1.76)/(1+.18*lift),(ram?1.79:1.56)/(1+.18*lift),1);
    shadow.material.opacity=.31/(1+.4*lift);
    const load=foe.mode==="windup" ? clamp(1-foe.timer/foe.windup) : 0;
    model.animate(foe,t,load);
    motion?.(foe,t);
    warn(foe);
    meter(foe,air,cam,heroLevel,air.foot || distance(foe,air)<22);
  }
  return {root,animate};
}

export function sentinel(type) {
  const root=new T.Group(), model=beast(type), eye=type==="eye";
  const meter=healthBar(root,eye?5:4,eye?6.3:3.65);
  const arcs=workshop(),lock=workshop(), radius=eye?5.7:3.49;
  // Brackets contract on the volley, leaving the wing and eye poses visible.
  const point=(theta,r)=>[Math.sin(theta)*r,Math.cos(theta)*r,0];
  for(let i=0;i<4;i++) {
    const mid=i*Math.PI/2;
    for (let j=-5;j<5;j++) {
      const a=mid+j*.116,b=a+.116;
      const width=.018+.066*(1-Math.abs(j+.5)/5);
      arcs.quad(point(a,1),point(b,1),point(b,1-width),point(a,1-width),0xffffff);
    }
    arcs.face(point(mid-.086,.94),point(mid+.086,.94),point(mid,.81),0xffffff);
  }
  const warning=arcs.mesh(true);
  for(let i=0;i<4;i++){
    const a=(i+.5)*Math.PI/2;
    lock.face(point(a-.083,radius),point(a+.083,radius),point(a,radius-.72),0x74fff0);
  }
  const sight=lock.mesh(true);
  root.add(model.root,warning,sight);
  function animate(foe,t,air,cam,heroLevel) {
    root.visible=foe.hp>0;
    if (!root.visible) return;
    root.position.set(foe.x,foe.y,foe.z);
    root.rotation.y=foe.heading ?? Math.atan2(air.x-foe.x,air.z-foe.z);
    const load=clamp(1-foe.wait/.8);
    const pitch=Math.atan2(foe.y-air.y-2,distance(foe,air));
    model.root.rotation.x=foe.dive ?? pitch*(eye ? .9 : .28+.41*load);
    model.root.rotation.z=foe.bank || 0;
    model.animate(foe,t,load);
    meter(foe,air,cam,heroLevel);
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
