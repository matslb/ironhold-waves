import * as T from "../vendor/three-0.160.0.module.min.js";
import { workshop } from "./moonArt.js";
import { distance } from "./skyIsles.js";

const {sin,cos}=Math,tau=Math.PI*2;
const night=0x1a1a3c, pearl=0xfff1bc, venom=0xa9ff4e;
const palettes={
  ice:[0xb7ecff,0x688aca,0x45458d,0xb6fffa],
  fern:[0x9ccd70,0x276464,0x263154,0xffb0bd],
  ember:[0xbc6254,0x633643,0x392540,0xff9a35]
};
function landmark(kind,glow,h) {
  const b=workshop(), veins=workshop(), root=new T.Group();
  if (kind==="fern") {
    // A little colony of bent mushroom parasols with luminous gills.
    for (let i=0;i<3;i++) {
      const k=i ? h*(.5-i*.09) : h, x=i===0?0:i===1?2:-2;
      b.rod([x,-.4,0],[x+.7,k,.6],k*.11,0xefcc88);
      b.post([x+.7,k,.6],.4,k*.59,.65,0xffdeb7,10);
      b.post([x+.7,k+.65,.6],k*.6,k*.14,k*.32,i?0xa94473:0xe46776,10);
      for (let j=0;j<10;j++) {
        const a=j*tau/10;
        veins.stone([x+.7+k*.46*sin(a),k+.8,k*.46*cos(a)+.6],.22,.35,.22,glow);
      }
    }
  } else {
    for(let j=-2;j<=2;j++) {
      const tall=h*(1-.31*Math.abs(j)),x=j*1.3;
      const bottom=[x,-.34,0], tip=[x*1.45,tall,0];
      if (kind==="ice") {
        b.stone([x,tall*.38,0],1.85,tall*.67,1.4,j%2?0x7686ed:0x6bc7e2);
        veins.rod([x,0,1.08],[x,tall,.02],.1,glow);
      } else {
        b.post(bottom,1.35,.87,tall,night,6);
        b.post([x,tall-.34,0],.91,1.01,.32,0xea612e,6);
        veins.stone(tip,.61,1.02,.61,glow);
      }
    }
  }
  root.add(b.mesh(),veins.mesh(true));
  return root;
}

export function roost(plan) {
  const root=new T.Group(), w=workshop(), light=workshop(), landmarks=[];
  root.position.set(plan.x,plan.y,plan.z);
  const {rim,biome}=plan,[crest,ground,rock,glow]=palettes[biome];
  const rand=i=>.5+.5*sin(i*593.29+plan.z);
  const pos=(i,k,y)=>[sin(i*tau/rim.length)*rim[i%rim.length]*k,y,cos(i*tau/rim.length)*rim[i%rim.length]*k];
  for(let i=0;i<rim.length;i++){
    const top=k=>pos(k,1,0),lip=k=>pos(k,1.015,-1.2),mid=k=>pos(k,.84,-6-rand(k%rim.length)*3);
    const low=k=>pos(k,.58,-13-rand(k%rim.length)*6);
    const j=i+1;
    w.face([0,0,0],top(j),top(i),[ground,i%3?crest:ground,crest]);
    w.quad(top(i),top(j),lip(j),lip(i),crest);
    w.quad(lip(i),lip(j),mid(j),mid(i),i%2?ground:rock);
    w.quad(mid(i),mid(j),low(j),low(i),rock);
    w.face(low(i),low(j),[0,-23,0],[rock,night,night]);
    const p=pos(i,.7,-9);
    w.stone(p,2,5+rand(i)*3,2,rock);
    light.stone(pos(i,.71,-13),.43,4*rand(i)+1,.5,glow);
    if(i%4===1) {
      const k=pos(i,1.13,-10-rand(i)*7);
      w.stone(k,1.6,2.6,1.46,rock); light.stone([k[0],k[1]+2,k[2]],.41,.86,.41,glow);
    }
    for(let k=0;k<4;k++) {
      const spot=pos(i,.82+rand(i+k*27)*.17,.04);
      w.stone(spot,.23,.19+rand(k*6+i)*.64,.25,k===0?glow:ground,4);
    }
    if (rim[i]>plan.radius*.74 && i%6===2) {
      const piece=landmark(biome,glow,4+rand(i)*6);
      piece.position.set(...pos(i,.976,0));
      piece.rotation.y=tau*i/rim.length;
      landmarks.push({piece,x:piece.position.x+plan.x,z:piece.position.z+plan.z});
      root.add(piece);
    }
  }
  // Low drifts and clustered flowers leave the walking surface open.
  for (let i=0;i<93;i++) {
    const r=4+.64*(rim[i%rim.length]-5)*rand(i*9);
    const x=r*sin(i*tau/rim.length),z=r*cos(i*tau/rim.length);
    w.face([x-1,.025,z],[x+1.3,.025,z-.8],[x+1.65,.025,z+.4],[ground,crest,ground]);
    if (i%3===0) for (let j=-1;j<=1;j++) {
      const k=.34+.27*rand(i+j);
      w.face([x-.1,.02,z],[x+.1,.02,z],[x+j*.4,k,z+.18],[ground,ground,glow]);
      if (j===1) light.stone([x+.4,k,z+.18],.082,.096,.084,glow,4);
    }
  }
  w.post([0,0,0],3.35,3.1,.15,night,20);
  light.ring(2.89,.17,.17,glow,20);
  const spring=workshop();
  spring.post([0,.16,0],2.83,2.8,.03,0x44edd6,20);
  for(let i=0;i<9;i++) spring.stone([sin(i*2.4)*2.1,.92+i*.26,cos(i*2.4)*2.1],.135,.4,.135,pearl);
  const water=spring.mesh(true);
  root.add(w.mesh(),light.mesh(true),water);
  function animate(site,air,cam,t) {
    water.visible=site.clear && !site.harvested;
    water.rotation.y=.48*t;
  }
  return {root,landmarks,animate};
}

export function prowler(type) {
  const root=new T.Group(),body=workshop(), torso=new T.Group(),legs=[];
  const ram=type==="ram", spider=type==="spindle";
  const tint=ram?0xff8735:spider?venom:0x89fdff;
  const coat=ram?0x7f2431:spider?0x582b77:0x50549a;
  const height=ram?1.26:spider ? .88 : 1.65;
  if (ram) {
    body.stone([0,0,-.26],1.05,.98,1.69,coat,8);
    body.stone([0,.31,.97],.77,.86,.95,night,8);
    for(let i=0;i<5;i++) body.stone([0,.78,i*.44-1.5],.25,.6+i*.072,.32,i%2?0xf94924:tint);
    for (const s of [-1,1]) {
      for(let i=0;i<9;i++){
        const horn=a=>[s*(.5+a*.125),.51+.69*sin(a),.99+.79*cos(a)];
        body.rod(horn(i*.59),horn((i+1)*.59),.28-i*.022,i%3?0xffb550:pearl);
      }
      body.stone([.42*s,.43,1.59],.19,.12,.13,pearl);
    }
  } else if (spider) {
    body.stone([0,.49,-.66],.95,.99,1.22,coat,8);
    body.stone([0,.04,.7],.84,.56,.77,night,8);
    for (let j=-2;j<=2;j++) {
      body.stone([j*.27,.14,1.4-Math.abs(j)*.13],.11,.14,.15,tint);
      body.stone([j*.28,1.17-.08*j*j,-.8],.22,.69,.18,tint);
    }
    for(const s of [-1,1]) body.rod([s*.53,.07,1.2],[s*.32,-.54,1.58],.105,pearl);
  } else {
    body.stone([0,.46,0],1.47,1.84,1.02,coat,8);
    body.stone([0,1.95,.37],.98,.93,.77,night,6);
    body.stone([0,2.04,1.09],.58,.18,.23,tint);
    body.stone([0,.71,1.02],.43,.76,.23,tint);
    for(const s of [-1,1]){
      body.stone([s*1.43,.94,0],.89,1.04,1.04,0x7998c7);
      body.stone([s*1.75,-.34,.34],.68,1.14,.88,night);
      body.stone([s*1.46,1.86,0],.48,1.21,.63,tint);
    }
  }
  const count=spider?3:ram?2:1;
  for (const s of [-1,1]) for(let i=0;i<count;i++){
    const limb=workshop(), z=(i-(count-1)/2)*(ram?1.44:.68);
    if (spider) {
      const knee=[s*1.12,1.03,z*.3];
      limb.rod([0,0,0],knee,.145,coat);
      limb.rod(knee,[s*1.84,-height,z*.87],.108,night);
      limb.stone(knee,.18,.21,.18,tint);
    } else {
      const width=ram ? .23 : .46;
      limb.post([0,-height,0],width,width*1.28,height,night,6);
      limb.stone([0,-height*.73,.1],width*1.32,.2,width*1.37,tint);
    }
    const leg=limb.mesh(true);
    leg.position.set(s*(spider ? .42 : .56),height,z);
    legs.push({leg,offset:i*Math.PI+(s>0?Math.PI:0)});
    root.add(leg);
  }
  const skin=body.mesh(true);
  torso.add(skin); root.add(torso);
  const warning=new T.Mesh(ram?new T.PlaneGeometry(3.6,14):new T.RingGeometry(.91,1,48),
    new T.MeshBasicMaterial({color:0xff4838,transparent:true,opacity:.68,side:T.DoubleSide,depthWrite:false}));
  warning.rotation.x=-Math.PI/2;
  const hp=new T.Mesh(new T.PlaneGeometry(2.5,.14),new T.MeshBasicMaterial({color:0xff7362}));
  const bar=new T.Mesh(new T.PlaneGeometry(2.68,.28),new T.MeshBasicMaterial({color:night}));
  hp.position.z=.01;bar.add(hp);bar.position.y=ram?3.23:spider?3.13:5.1;
  const shadow=new T.Mesh(new T.CircleGeometry(1.32,14),new T.MeshBasicMaterial({
    color:night,transparent:true,opacity:.32,depthWrite:false
  }));
  shadow.rotation.x=-Math.PI/2;
  shadow.position.y=.06;
  root.add(warning,bar,shadow);
  function animate(b,t,air,cam) {
    root.visible=b.hp>0;
    if (!root.visible) return;
    root.position.set(b.x,b.y,b.z);
    root.rotation.y=b.heading;
    const wind=b.mode==="windup", charge=wind ? 1-b.timer/b.windup:0;
    torso.position.y=height+.067*sin(2*b.stride)+.03*sin(t*4)-charge*.35;
    torso.rotation.x=ram?charge*.43:spider?-.31*charge:charge*-.5;
    skin.material.color.setScalar(b.flash?3.3:1+charge*.52);
    for (const {leg,offset} of legs) leg.rotation.x=.39*sin(b.stride+offset);
    warning.visible=wind;
    if (wind) {
      warning.material.opacity=.47+.45*charge;
      if (ram) warning.position.set(0,.15,7);
      else {
        warning.position.set(0,.21,spider?distance(b,b.aim):0);
        warning.scale.setScalar(b.radius);
      }
    }
    bar.visible=air.foot || distance(b,air)<22;
    bar.quaternion.copy(root.quaternion).invert().multiply(cam.quaternion);
    hp.material.color.setHex(air.target===b?0xffd45b:0xff7e84);
    hp.scale.x=b.hp/b.health;
    hp.position.x=1.25*(hp.scale.x-1);
  }
  return {root,animate};
}
