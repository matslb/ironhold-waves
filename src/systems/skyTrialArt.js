import * as T from "../vendor/three-0.160.0.module.min.js";
import { workshop } from "./moonArt.js";
import { finish } from "./skyStrata.js";

const brass=0xffbd5b, pearl=0xfff6bf, night=0x141733, aqua=0x5affde;
const tau=2*Math.PI, {sin,cos}=Math;
const polar=(a,r,h)=>[r*sin(a),h,r*cos(a)];

// Raised ivory numerals on dark, camera-facing tablets need no font texture.
function tablet(number) {
  const w=workshop(), width=number.length*.51+.28;
  const tile=(r,h,y,color)=>w.quad([-r,h,y],[r,h,y],[r,-h,y],[-r,-h,y],color);
  tile(width/2+.044,.47,0,brass);
  tile(width/2,.43,.02,night);
  for (const s of [-1,1]) {
    const tip=[0,s*.69,0];
    w.face([-width*.33,s*.46,0],[width*.33,s*.46,0],tip,[brass,brass,pearl]);
    w.stone([0,s*.48,.036],.083,.11,.033,aqua,4);
  }
  for (let j=0;j<number.length;j++) {
    const x=(j-number.length/2+.5)*.51;
    if (number[j]==="V") {
      for(const s of [-1,1]) w.rod([x+.19*s,.3,.06],[x,-.3,.06],.069,pearl);
    } else w.rod([x,.3,.06],[x,-.3,.06],.073,pearl);
  }
  return w.mesh(true);
}
export function sealArt(plan) {
  const root=new T.Group();
  const bell=plan.id==="bell",tide=plan.id==="tide",crown=plan.id==="crown";
  const seal=workshop();
  for(let i=0;i<8;i++){
    const a=i*tau/8, x=2.1*sin(a),z=2.1*cos(a);
    seal.rod([x,.24,z],[x,3.5,z],.028,plan.tint);
    let last=[x,3.5,z];
    for (let j=1;j<=5;j++) {
      const b=j*Math.PI/10, next=polar(a,2.1*cos(b),3.5+sin(b)*1.61);
      seal.rod(last,next,.052,brass);
      last=next;
    }
    seal.stone([x,3.52,z],.116,.32,.116,pearl);
    seal.rod([x,3.67,z],polar(a+tau/16,2.06,3.13),.041,brass);
    seal.rod([x,3.67,z],polar(a-tau/16,2.06,3.13),.041,brass);
  }
  seal.ring(1.96,.18,3.89,brass);
  seal.stone([0,5.12,0],.32,.56,.32,plan.tint);
  const cage=seal.mesh(true);
  root.add(cage);
  const panels=[], sight=new T.Vector3(), point=new T.Vector3();
  function build(q) {
    const floor=workshop();
    if (crown) {
      floor.stone([-11,1,11],.75,1.61,.75,brass);
      floor.rod([-11,.8,11],[-11,.8,0],.105,pearl);
    }
    for (const [i,p] of q.pads.entries()) {
      const plinth=workshop(), lit=workshop(), icon=tablet(p.number);
      const x=p.x-plan.x,z=p.z-plan.z;
      const node=new T.Group();
      node.position.set(x,0,z);
      plinth.post([0,-.06,0],2.46,2.25,.29,night,32);
      plinth.ring(2.07,.045,.247,brass,32);
      plinth.ring(2.21,.045,.247,brass,32);
      for(let j=0;j<24;j++){
        const a=tau*j/24, b=tau*(j+1)/24;
        const accent=j%3===0;
        plinth.face(polar(a,2.055,.25),polar(b-.016,2.055,.25),
          polar((a+b)*.5,1.8,.25),accent ? pearl : 0x785563);
        if (accent) plinth.stone(polar(a,2.14,.255),.072,.063,.072,plan.tint);
      }
      lit.ring(1.7,.23,.26,pearl,32);
      if (bell) {
        lit.post([0,1.26,0],.83,.76,.1,brass,20);
        lit.post([0,1.36,0],.76,.56,.24,pearl,20);
        lit.post([0,1.6,0],.56,.46,.49,0xffc578,20);
        lit.post([0,2.09,0],.49,.48,.08,pearl,20);
        lit.post([0,2.17,0],.46,.26,.2,brass,20);
        lit.stone([0,2.44,0],.18,.25,.18,pearl);
        lit.stone([0,1.18,0],.185,.23,.185,brass);
        for(let j=0;j<8;j++){
          const a=j*tau/8;
          for (const side of [-1,1]) {
            plinth.face(polar(a,.32,.26),polar(a+side*.26,1.05,.41),polar(a,1.54,.28),
              [0x6d375d,plan.tint,pearl]);
          }
          lit.stone(polar(a,.516,1.83),.076,.165,.076,pearl,4);
        }
      } else if(tide) {
        lit.post([0,.235,0],1.62,1.59,.036,0x88ffff,24);
        for(let j=0;j<6;j++){
          const a=j*tau/6;
          const h=j%2?.42:.28;
          lit.stone(polar(a,.73,h+.22),.16,h,.16,pearl);
          plinth.stone(polar(a,1.93,.32),.15,.21,.15,0x89bddd);
        }
        lit.ring(.34,.07,.29,pearl,20);
        lit.ring(1.11,.056,.29,pearl,24);
        const b=q.pads[(i+1)%6];
        floor.rod([x,.09,z],[b.x-plan.x,.09,b.z-plan.z],.064,0x7ae7f2);
      } else {
        for(let j=0;j<6;j++) {
          const a=j*tau/6;
          plinth.rod(polar(a,1,.22),polar(a,.61,1.12),.07,brass);
          plinth.stone(polar(a,.61,1.12),.1,.18,.1,pearl);
        }
        lit.stone([0,1.19,0],.55,1.02,.55,plan.tint);
        lit.ring(.66,.044,1.17,pearl,24);
        lit.rod([0,.83,0],[0,.83,-2.6],.104,pearl);
        for(const s of [-1,1]) lit.rod([0,.83,-2.7],[s*.61,.83,-1.84],.13,pearl);
      }
      const lamp=lit.mesh(true);
      let ray,spark;
      if (crown) {
        ray=new T.Mesh(new T.CylinderGeometry(.086,.086,1,6),new T.MeshBasicMaterial({color:0x96eaff}));
        spark=new T.Mesh(new T.OctahedronGeometry(.27),new T.MeshBasicMaterial({color:pearl}));
        ray.rotation.order="YXZ";
        ray.rotation.x=-Math.PI/2;
        node.add(ray,spark);
      }
      const ripple=new T.Mesh(new T.RingGeometry(1,1.08,32),new T.MeshBasicMaterial({color:pearl,side:T.DoubleSide}));
      ripple.rotation.x=-Math.PI/2;
      node.add(finish(plinth,"stone",3),lamp,icon,ripple);
      root.add(node);
      panels.push({node,lamp,ray,spark,icon,ripple});
    }
    if (!bell) root.add(floor.mesh(true));
  }
  function animate(site,air,cam,t,claimed) {
    const q=site.trial;
    root.visible=site.clear && !claimed && Math.hypot(air.x-plan.x,air.z-plan.z)<114;
    if (!root.visible) return;
    if (!panels.length) build(q);
    cage.visible=!q.solved;
    cage.rotation.y=t*.34;
    cam.getWorldDirection(sight);
    panels.forEach(({node,lamp,ray,spark,icon,ripple},i)=>{
      const note=q.note===i, flash=q.pads[i].flash;
      const live=q.lights[i], color=note?0xffd748:live?aqua:tide?0x393750:0xffad8e;
      lamp.material.color.setHex(color);
      lamp.material.color.multiplyScalar(note?2:live?1.36:1);
      icon.quaternion.copy(cam.quaternion);
      icon.position.y=bell?3.74:tide?2.33:3;
      // Keep a tablet behind the hero from filling the reticle. Use view
      // depth so an overhead or first-person camera works the same way.
      const depth=icon.getWorldPosition(point).sub(cam.position).dot(sight);
      icon.visible=depth>6;
      icon.scale.setScalar(Math.min(1.36,Math.max(0,(depth-6)*.18),depth*.066));
      if (crown) {
        lamp.rotation.y=-q.turns[i]*Math.PI/2;
        ray.visible=i<=q.progress;
        ray.material.color.setHex(live?aqua:0xffab53);
        ray.scale.y=live?11:4;
        ray.rotation.y=lamp.rotation.y;
        spark.visible=ray.visible;
        spark.position.set(0,.81,-(t%1)*ray.scale.y).applyAxisAngle(node.up,lamp.rotation.y);
        ray.position.set(0,.81,-ray.scale.y/2).applyAxisAngle(node.up,lamp.rotation.y);
      } else {
        lamp.position.y=note ? .88+.2*sin(t*11):0;
        lamp.scale.y=tide && !live ? .36 : 1;
        if (tide && !live) lamp.position.y=.17;
      }
      ripple.visible=note || flash>0 || (crown && q.progress===i);
      ripple.scale.setScalar(flash?2+(.52-flash)*3:2.36+.29*sin(t*6));
      ripple.position.y=.29;
    });
  }
  return {root,animate};
}
