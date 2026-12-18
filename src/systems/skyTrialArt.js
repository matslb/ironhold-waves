import * as T from "../vendor/three-0.160.0.module.min.js";
import { workshop } from "./moonArt.js";

const brass=0xffbd5b, pearl=0xfff6bf, night=0x141733, aqua=0x5affde;
const tau=2*Math.PI, {sin,cos}=Math;

// Raised ivory numerals on dark, camera-facing tablets need no font texture.
function tablet(number) {
  const w=workshop(), width=number.length*.51+.28;
  const tile=(r,h,y,color)=>w.quad([-r,h,y],[r,h,y],[r,-h,y],[-r,-h,y],color);
  tile(width/2+.055,.51,0,brass);
  tile(width/2,.46,.02,night);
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
    seal.rod([x,.24,z],[x,3.9,z],.047,plan.tint);
    seal.rod([x,3.9,z],[0,5.2,0],.07,brass);
  }
  seal.ring(2,.2,3.9,brass);
  const cage=seal.mesh(true);
  root.add(cage);
  const panels=[];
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
      plinth.post([0,.04,0],2.4,2.25,.19,night,24);
      plinth.ring(2.07,.16,.247,brass,32);
      lit.ring(1.7,.23,.26,pearl,32);
      if (bell) {
        lit.post([0,1.26,0],.83,.55,.34,brass,12);
        lit.post([0,1.6,0],.55,.4,.77,pearl,12);
        lit.stone([0,2.44,0],.2,.24,.2,brass);
        lit.stone([0,1.12,0],.225,.28,.225,brass);
        for(let j=0;j<6;j++){
          const a=j*tau/6;
          plinth.stone([sin(a)*1.1,.3,cos(a)*1.1],.43,.18,.44,plan.tint);
        }
      } else if(tide) {
        lit.post([0,.235,0],1.62,1.59,.036,0x88ffff,24);
        for(let j=0;j<3;j++)lit.stone([(j-1)*.65,.75,0],.25,j===1?.74:.45,.26,pearl);
        const b=q.pads[(i+1)%6];
        floor.rod([x,.09,z],[b.x-plan.x,.09,b.z-plan.z],.064,0x7ae7f2);
      } else {
        lit.stone([0,1.06,0],.49,1.02,.49,plan.tint);
        lit.rod([0,.83,0],[0,.83,-2.6],.104,pearl);
        for(const s of [-1,1]) lit.rod([0,.83,-2.7],[s*.61,.83,-1.84],.13,pearl);
      }
      const lamp=lit.mesh(true);
      const ray=new T.Mesh(new T.CylinderGeometry(.086,.086,1,6),new T.MeshBasicMaterial({color:0x96eaff}));
      let spark;
      if (crown) {
        spark=new T.Mesh(new T.OctahedronGeometry(.27),new T.MeshBasicMaterial({color:pearl}));
        ray.rotation.order="YXZ";
        ray.rotation.x=-Math.PI/2;
        node.add(ray,spark);
      }
      const ripple=new T.Mesh(new T.RingGeometry(1,1.08,32),new T.MeshBasicMaterial({color:pearl,side:T.DoubleSide}));
      ripple.rotation.x=-Math.PI/2;
      node.add(plinth.mesh(true),lamp,icon,ripple);
      root.add(node);
      panels.push({node,lamp,ray,spark,icon,ripple});
    }
    if (!bell) root.add(floor.mesh(true));
  }
  function animate(site,air,cam,t,claimed) {
    const q=site.trial;
    root.visible=site.clear && !claimed;
    if (!root.visible) return;
    if (!panels.length) build(q);
    cage.visible=!q.solved;
    cage.rotation.y=t*.34;
    panels.forEach(({node,lamp,ray,spark,icon,ripple},i)=>{
      const note=q.note===i, flash=q.pads[i].flash;
      const live=q.lights[i], color=note?0xffd748:live?aqua:tide?0x393750:0xffad8e;
      lamp.material.color.setHex(color);
      lamp.material.color.multiplyScalar(note?2:live?1.36:1);
      icon.quaternion.copy(cam.quaternion);
      icon.position.y=bell?3.45:tide?2.33:3;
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
        if (tide && !live) lamp.scale.y=.36;
        else lamp.scale.y=1;
      }
      ripple.visible=note || flash>0 || (crown && q.progress===i);
      ripple.scale.setScalar(flash?2+(.52-flash)*3:2.36+.29*sin(t*6));
      ripple.position.y=.29;
    });
  }
  return {root,animate};
}
