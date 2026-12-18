import * as T from "../vendor/three-0.160.0.module.min.js";
import { workshop } from "./moonArt.js";
import { finish } from "./skyStrata.js";
import { sealArt } from "./skyTrialArt.js";

const {sin,cos,PI}=Math, tau=2*PI;
const stone=0x4b5076, slate=0x272f4c, bronze=0x9f6040, gold=0xe9b760, pearl=0xffefbc;
const polar=(a,r,h)=>[r*sin(a),h,r*cos(a)];

// The compass in the paving leads to an actual cast bell. Each sanctuary's
// metalwork repeats the flower, falling water or lightning of the surrounding rock.
function chime(plan) {
  const body=workshop(), lit=workshop();
  const rose=plan.id==="bell", tide=plan.id==="tide";
  const tint=plan.tint, enamel=rose?0x982955:tide?0x206788:0x563588;
  const profile=[[.87,0],[.92,.12],[.8,.23],[.61,.48],[.55,1.03],[.46,1.24],[.22,1.33]];
  const n=24;
  for(let i=0;i<n;i++) {
    const a=tau*i/n, b=a+tau/n;
    for(let j=1;j<profile.length;j++) {
      const [r,y]=profile[j-1],[s,h]=profile[j];
      body.quad(polar(a,r,y),polar(b,r,y),polar(b,s,h),polar(a,s,h),j===4 ? enamel : j===2 ? bronze : gold);
    }
    if (i%3) continue;
    const p=polar(a,.64,.49), top=polar(a,.59,1);
    for (const sign of [-1,1]) {
      const mid=polar(a+sign*.18,.62,.72);
      lit.face(p,mid,top,[gold,tint,pearl]);
      body.rod(polar(a,.82,.2),polar(a+sign*.25,.61,.48),.026,pearl);
    }
    const h=rose ? .53 : tide ? .48+.22*cos(a*2) : .35;
    body.rod(polar(a,.8,.03),polar(a,.78,-h),.022,bronze);
    lit.stone(polar(a,.78,-h),.085,.17,.085,tint);
  }
  body.post([0,1.3,0],.25,.21,.12,bronze,12);
  for(let i=0;i<16;i++) {
    const eye=a=>[sin(a)*.26,1.6+.26*cos(a),0];
    body.rod(eye(i*PI/8),eye((i+1)*PI/8),.052,gold);
  }
  body.rod([0,.6,0],[0,-.27,0],.063,bronze);
  lit.stone([0,-.33,0],.19,.24,.19,pearl,10);
  const bell=new T.Group();
  bell.add(body.mesh(),lit.mesh(true));
  return bell;
}

function fountain() {
  const water=workshop();
  water.post([0,.135,0],2.45,2.45,.028,0x18818b,40);
  for (let i=0;i<3;i++) {
    for(let j=0;j<17;j++) {
      const edge=(k,r)=>polar(k*.2+i*tau/3,.14+k*.125+r,.17+.001*k);
      water.quad(edge(j,0),edge(j,.11),edge(j+1,.11),edge(j+1,0),j%3?0x46ecd7:0xc3fff7);
    }
  }
  return water.mesh(true);
}

export function furnish(view,plan) {
  const {root,animate}=view;
  const wild=!!plan.pack;
  const tint=wild ? 0x79ffe4 : plan.tint;
  const masonry=workshop(), metal=workshop(), inlay=workshop();
  const outer=wild ? 3.23 : 4.14;
  masonry.post([0,-.16,0],outer+.24,outer,.225,slate,48);
  masonry.post([0,.06,0],outer,outer-.15,.07,stone,48);
  metal.ring(outer-.29,.066,.136,gold,48);
  metal.ring(2.43,.058,.142,bronze,48);
  for (let i=0;i<24;i++) {
    const a=i*tau/24, b=a+tau/24;
    const at=(angle,r)=>polar(angle,r,.15);
    masonry.quad(at(a,2.52),at(b-.01,2.52),at(b-.01,outer-.33),at(a,outer-.33),i%2?0x59627b:0x707996);
    const mid=(a+b)/2, k=i%3===0;
    metal.face(polar(a+.035,outer-.36,.157),polar(b-.035,outer-.36,.157),polar(mid,k ? 2.4 : outer-.65,.157),k?gold:bronze);
    if (k) inlay.stone(polar(mid,outer-.47,.16),.093,.054,.093,tint);
  }
  if (!wild) {
    masonry.post([0,.12,0],1.75,1.45,.18,slate,16);
    metal.ring(1.24,.13,.312,gold,32);
    inlay.ring(1.14,.065,.315,tint,32);
    for (let i=0;i<8;i++) {
      const a=tau*i/8;
      metal.face(polar(a-.32,1,.32),polar(a+.32,1,.32),polar(a,.1,.32),i%2 ? pearl : bronze);
    }
  }
  const marker=wild ? fountain() : chime(plan);
  const glints=workshop();
  for(let i=0;i<26;i++){
    const r=.025+.03*sin(i*1.5)**2;
    glints.stone(polar(i*2.4,1.25+.8*sin(i),.45+(i%9)*.32),r,r*2,r,i%3?tint:pearl);
  }
  const dust=glints.mesh(true);
  const seal=wild ? null : sealArt(plan);
  if(seal) root.add(seal.root);
  const plate=finish(masonry,"stone",4);
  plate.receiveShadow=true;
  const details=new T.Group();
  details.add(metal.mesh(),inlay.mesh(true),marker,dust);
  root.add(plate,details);
  const beacon=new T.Mesh(new T.CylinderGeometry(.17,.7,40,12),new T.MeshBasicMaterial({
    color:tint,transparent:true,opacity:.29,depthWrite:false,blending:T.AdditiveBlending
  }));
  beacon.position.y=20;
  root.add(beacon);
  view.animate=(site,air,cam,t,claimed)=>{
    animate(site,air,cam,t,claimed);
    const near=Math.hypot(plan.x-air.x,plan.z-air.z)<114;
    details.visible=near;
    const active=wild ? site.clear && !site.harvested : !claimed;
    beacon.visible=active && (!site.active || (wild && !air.foot));
    marker.visible=dust.visible=active && near;
    marker.rotation.y=t*(wild ? .45 : .67);
    if (!wild) {
      marker.position.y=1.92+.19*sin(t*2);
      marker.rotation.z=.12*sin(t*2.8);
      seal.animate(site,air,cam,t,claimed);
    }
    dust.rotation.y=-.52*t;
    dust.position.y=.17+.16*sin(t*2.4);
  };
  return view;
}
