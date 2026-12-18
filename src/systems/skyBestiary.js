import * as T from "../vendor/three-0.160.0.module.min.js";
import { workshop } from "./moonArt.js";
import { finish } from "./skyStrata.js";

const {sin,cos,PI}=Math, tau=PI*2;
const black=0x17162c, ink=0x312241, bone=0xffedc1, gold=0xffbd53, bronze=0xad5431;
const sides=[-1,1];
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);

// Bake markings into the facets of each moving part. Profiles run along
// the spine from tail to muzzle. The final colour is the countershading.
function sculpt(grain="plume") {
  const w=workshop();
  function loft(rows,coat,belly=coat,n=10) {
    let last;
    for (const [z,x,y,rx,ry] of rows) {
      const ring=Array.from({length:n},(_,i)=>[x+rx*sin(i*tau/n),y+ry*cos(i*tau/n),z]);
      if (last) for(let i=0;i<n;i++) {
        const j=(i+1)%n;
        const color=cos((i+.5)*tau/n)<-.28 ? belly : coat;
        if (last[i][0]!==last[j][0] || last[i][1]!==last[j][1]) w.face(last[i],ring[i],last[j],color);
        if (rx || ry) w.face(last[j],ring[i],ring[j],color);
      }
      last=ring;
    }
  }
  function oval([x,y,z],rx,ry,rz,color,base=color,n=8) {
    loft([[-1,0],[-.68,.73],[0,1],[.68,.73],[1,0]].map(([d,r])=>[z+rz*d,x,y,rx*r,ry*r]),color,base,n);
  }
  // A tapered joint with an arbitrary axis, used for legs, talons and horns.
  function taper(a,b,r,u,color,n=6) {
    const axis=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
    const x=new T.Vector3(0,1,0);
    if (Math.abs(axis.y)>.9) x.set(0,0,1);
    x.cross(axis).normalize();
    const y=new T.Vector3().crossVectors(axis,x);
    const edge=(p,v,i)=>p.map((c,k)=>c+v*(x.getComponent(k)*sin(i*tau/n)+y.getComponent(k)*cos(i*tau/n)));
    for(let i=0;i<n;i++){
      const p=edge(a,r,i), q=edge(a,r,i+1), tip=edge(b,u,i);
      w.face(p,tip,q,color);
      if (u) w.face(q,tip,edge(b,u,i+1),color);
    }
  }
  // A keel down the middle catches the light as a feather or plate turns.
  function blade(a,b,span,color,edge) {
    const p=mix(a,b,.38), l=p.map((x,i)=>x-span[i]), r=p.map((x,i)=>x+span[i]);
    const ridge=new T.Vector3(...b).sub(new T.Vector3(...a)).cross(new T.Vector3(...span)).normalize();
    if(ridge.y<0) ridge.negate();
    const mid=ridge.multiplyScalar(Math.hypot(...span)*.44).add(new T.Vector3(...mix(a,b,.52))).toArray();
    w.face(a,l,mid,color);
    w.face(a,mid,r,color);
    w.face(l,b,mid,[color,edge,color]);
    w.face(mid,b,r,[color,edge,edge]);
  }
  return {...w,loft,oval,taper,blade,grain};
}

function mount(parent,w,x=0,y=0,z=0,glow=false) {
  const node=glow ? w.mesh(true) : finish(w,w.grain,w.grain==="stone" ? 3.3 : 2.4);
  node.position.set(x,y,z);
  if (!glow) {
    node.material.roughness=.66;
    node.material.color.setScalar(w.grain==="stone" ? 1.26 : 1.06);
  }
  parent.add(node);
  return node;
}

const unit=x=>Math.max(0,Math.min(1,x));
function ease(start,end,t) {
  const p=unit((t-start)/(end-start));
  return p*p*(3-2*p);
}

// Keep the support foot planted even as the shoulder rolls or a knee folds.
// The sole is measured in the limb's original, unrotated frame.
function plant(leg,sole,lift=0) {
  leg.updateMatrix();
  const e=leg.matrix.elements;
  leg.position.y=lift-e[1]*sole[0]-e[5]*sole[1]-e[9]*sole[2];
}

// Weapon contacts, movement and attack beats come from the simulation.
// Keep the pose state per rig, never on the shared combat record.
function footing(state,b,t,load) {
  const dt=Math.max(0,t-state.lastTime);
  const moving=b.mode==="patrol" || b.mode==="hunt";
  const speed=b.motion ?? (b.stride!==state.step ? 1 : 0);
  state.gait+=((moving ? unit(speed) : 0)-state.gait)*Math.min(1,dt*12);
  state.lastTime=t;
  state.step=b.stride || 0;
  state.forward=(b.forward ?? 1)*state.gait;
  state.side=(b.lateral || 0)*state.gait;
  state.load=b.mode==="windup" ? load : 0;
  state.travel=unit(b.airtime || 0);
  const recover=b.mode==="rest" ? 1-unit(b.timer/(b.recovery || .87)) : 1;
  const settle=1-ease(.12,.96,recover);
  state.stun=b.stagger ? settle : 0;
  state.landing=b.stagger ? 0 : settle;
  state.impact=1-ease(0,.31,recover);
  state.rebound=sin(PI*unit(recover/.42));
}

const flame=0xff672b;
function cinderhorn(root) {
  const red=0x9b3531, mahogany=0x562337, ember=0xff9634;
  const coat=sculpt(), head=sculpt(), eyes=sculpt(), legs=[];
  coat.loft([[-1.82,0,.08,0,0],[-1.47,0,.12,.61,.61],[-.93,0,.09,.82,.76],[-.21,0,.02,.74,.71],
    [.55,0,.12,.92,.94],[1.06,0,.27,.74,.79],[1.46,0,.38,0,0]],mahogany,ink,12);
  coat.taper([0,.28,-1.43],[0,.63,-1.99],.23,.05,bronze);
  head.oval([0,0,.15],.62,.65,.6,red,mahogany);
  head.loft([[.24,0,0,.54,.45],[.65,0,-.09,.41,.43],[.99,0,-.24,.34,.26],[1.12,0,-.22,0,0]],bronze,ink);
  head.oval([0,-.22,1.01],.36,.21,.17,ink,black);
  head.blade([0,.67,.05],[0,.06,.91],[.22,0,0],gold,bone);
  for(const s of sides) {
    // Closely overlapping ridged segments, dark roots and pale horn tips.
    const horn=a=>[s*(.59+.128*a),.12+.8*cos(a)*(1-.095*a),.12-.94*sin(a)*(1-.095*a)];
    head.taper([s*.29,.36,.14],horn(0),.318,.365,ink,9);
    head.oval(horn(0),.365,.363,.369,mahogany,ink,10);
    head.taper([s*.28,.49,.18],[s*.54,1.07,.27],.18,0,flame);
    for(let i=0;i<21;i++) {
      const a=i*.27,r=.368-.015*i;
      head.taper(horn(a-.055),horn(a+.32),r,i===20?0:r*.93,
        i<3 ? ink : i%4===0 ? bronze : i<11 ? ember : i<16 ? gold : bone,9);
    }
    head.oval([s*.382,.096,.64],.181,.141,.138,black);
    eyes.oval([s*.39,.111,.73],.12,.069,.079,0xffd345);
    head.taper([s*.12,.13,.82],[s*.62,.365,.34],.075,.169,ink);
    head.oval([s*.169,-.16,1.15],.068,.057,.042,black);
    head.taper([s*.17,-.447,.42],[s*.154,-.95,.185],.155,0,ink);
    head.taper([s*.29,-.42,.45],[s*.21,-.86,.27],.155,0,bronze);
    head.taper([s*.418,.285,-.07],[s*1.019,.63,-.31],.16,0,red);
    head.taper([s*.39,.39,.21],[s*.9,.59,.82],.18,0,mahogany);
    for(let i=0;i<6;i++) {
      const z=1.02-i*.34, y=.55+.2*cos(i*.84);
      coat.blade([.44*s,y,z],[s*(i<3?1.09:.89),y-.55,z-.53],[.06,.13,.28],i%2 ? red:mahogany,i<3 ? ember:bronze);
      coat.taper([.23*s,y+.11,z],[.28*s,y+.68-.044*i,z-.43],.235,0,i%2?flame:ember);
    }
    for(const front of [false,true]) {
      const limb=sculpt(), bend=front?-.12:-.31;
      limb.oval([0,-.12,.02],.34,.49,.41,red,mahogany);
      limb.taper([0,-.15,.09],[0,-.7,bend],.298,.188,mahogany);
      limb.oval([0,-.67,bend],.21,.21,.205,bronze);
      limb.taper([0,-.62,bend],[0,-1.17,.01],.178,.147,black);
      limb.post([0,-1.09,-.051],.194,.189,.095,ember);
      for(const sign of sides) limb.oval([sign*.102,-1.19,.069],.12,.139,.286,ink,black,6);
      legs.push({node:mount(root,limb,s*.52,1.33,front ? .68 : -.94),s,front,sole:[0,-1.33,.069]});
    }
  }
  const body=mount(root,coat), skull=mount(body,head,0,.49,1.08);
  mount(skull,eyes,0,0,0,true);
  return (b,t,p)=>{
    const {load,step,gait,forward,side,stun,impact,rebound,landing,hit,travel}=p;
    const rush=b.mode==="rush";
    const brace=ease(0,.67,load);
    const shove=ease(.71,1,load);
    const gallop=travel*(b.transport || 0)*19;
    const bound=rush ? sin(gallop) : 0;
    const skid=landing*(1-rebound);
    const dip=rush ? 1 : brace+skid;
    // Scrape a forehoof twice, load the hindquarters, drive the horns forward.
    const scrape=sin(4*PI*ease(.04,.84,load));
    body.position.set(.11*side+.06*sin(step)*gait,
      1.39+.085*cos(2*step)*gait+.027*sin(3*t)+.14*bound-.18*dip-.24*stun,
      -.29*brace+.46*shove+(rush ? .17 : .21*impact));
    body.rotation.set(.18*dip+.09*forward-.24*rebound-.19*hit,.15*side,-.2*side+.16*stun);
    skull.rotation.set(.045*sin(3*t)+.55*dip-.59*rebound+.37*stun-.31*hit,
      -.13*side+.12*scrape+.24*stun*sin(13*t),.06*bound+.15*stun);
    for(const {node,s,front,sole} of legs) {
      const phase=step+(front ? 0 : PI)+(s>0 ? PI : 0);
      const paw=front && s===1 ? scrape : 0;
      const swing=rush ? gallop+(front ? 0 : PI)+s*.34 : phase;
      const reach=sin(swing);
      const up=Math.max(0,cos(swing));
      node.rotation.x=rush ? -.77*reach : -.51*forward*reach
        -.37*paw+(front ? -.35 : .22)*(brace+impact);
      node.rotation.z=.46*side*reach+s*.13*(brace+landing+stun);
      const lift=up*up*(rush ? .29 : .2*gait)+.28*Math.max(0,paw);
      plant(node,sole,lift);
    }
  };
}

// Both leg segments share one draw call. Solve the hinged knee above the
// hip-to-toe line and map the original three joints onto that triangle.
function spiderLeg(node,knee,foot) {
  const joint=new T.Vector3(...knee), end=new T.Vector3(...foot);
  const thigh=joint.lengthSq(), shin=end.distanceToSquared(joint);
  const normal=new T.Vector3().crossVectors(joint,end).normalize();
  const bind=new T.Matrix4().makeBasis(joint,end,normal).invert();
  node.matrixAutoUpdate=false;
  return (hip,x,lift,z)=>{
    end.set(x,lift-hip,z);
    const length=end.length(), along=(thigh-shin+length*length)/(2*length);
    const bend=Math.sqrt(Math.max(0,thigh-along*along));
    joint.set(0,1,0).addScaledVector(end,-end.y/(length*length)).setLength(bend);
    joint.addScaledVector(end,along/length);
    normal.crossVectors(joint,end).normalize();
    node.position.y=hip;
    node.matrix.makeBasis(joint,end,normal).multiply(bind).setPosition(node.position);
    node.matrixWorldNeedsUpdate=true;
  };
}

function silkspike(root) {
  const shell=0x48215f, amethyst=0x905eb5, jade=0x59d8be, venom=0xc3fa4d;
  const b=sculpt("snow"), eyes=sculpt(), parts=[], abdomen=sculpt("snow");
  b.oval([0,0,.41],.82,.61,.93,shell,ink,12);
  b.oval([0,0,1],.66,.51,.51,black);
  abdomen.oval([0,.36,-.89],.99,.9,1.25,0x653b89,shell,12);
  for(const s of sides) {
    for(let j=0;j<4;j++) {
      const x=[.18,.43,.57,.49][j], y=[.07,.126,.29,-.106][j],z=[1.46,1.35,1.16,1.29][j], r=j ? .098 : .15;
      eyes.oval([s*x,y,z],r,r,.083,venom);
    }
    b.taper([s*.52,.18,1.28],[s*.14,.27,1.44],.135,.061,amethyst);
    b.oval([s*.31,-.25,1.32],.219,.23,.18,shell,black);
    b.taper([s*.34,-.25,1.39],[s*.29,-.48,1.68],.14,.09,bone);
    b.taper([s*.29,-.48,1.68],[s*.12,-.68,1.57],.092,0,venom);
    for(let i=0;i<4;i++) {
      const z=-.24-i*.41,h=1.08-.105*Math.abs(i-1.5);
      abdomen.taper([s*.21,h,z],[s*(.53+i*.113),h+.72,z-.44],.169,0,venom);
      abdomen.oval([s*.308,h+.066,z],.193,.136,.214,amethyst);
      abdomen.taper([s*.21,h,z-.06],[s*.708,.917,z-.312],.067,.077,jade);
      abdomen.oval([s*(.93-.115*Math.abs(i-1.5)),.72,z-.06],.099,.17,.123,i%2 ? jade:venom);
      // Alternating sets of four feet swing through short arcs.
      const limb=sculpt(), f=1.5-i;
      const knee=[s*(1.39-.19*f*f),1.07+.21*cos(f*2),f*.75];
      const foot=[s*(1.81-.11*f*f),-.857,1.08*f];
      limb.taper([0,0,0],knee,.15,.113,shell);
      limb.taper(knee,foot,.168,0,ink);
      limb.taper(knee,mix(knee,foot,.31),.18,.129,amethyst);
      limb.oval(knee,.186,.199,.18,jade);
      limb.taper(mix([0,0,0],knee,.51),mix([0,0,0],knee,.61),.15,.15,amethyst);
      limb.taper(mix(knee,foot,.27),mix(knee,foot,.36),.156,.123,venom);
      limb.taper(knee,[knee[0]*1.21,knee[1]+.45,knee[2]],.113,0,shell);
      const plant=spiderLeg(mount(root,limb,s*.47,.857,f*.39+.18),knee,foot);
      parts.push({plant,sign:s,k:i%2?-s:s,f,x:foot[0],z:foot[2]});
    }
  }
  const head=mount(root,b), back=mount(head,abdomen);
  mount(head,eyes,0,0,0,true);
  return (b,t,p)=>{
    const {load,step,gait,forward,side,travel,stun,impact,landing,hit}=p;
    const vault=b.mode==="leap", spit=b.mode==="spit";
    const draw=spit ? 1-ease(0,.38,travel) : b.move==="spit" ? ease(0,.84,load) : 0;
    const crouch=vault ? 1-ease(0,.19,travel) : b.move==="vault" ? ease(0,.91,load) : 0;
    const tuck=vault ? sin(PI*travel) : 0;
    const splash=b.move==="vault" ? landing : 0;
    const stretch=vault ? ease(.46,.88,travel) : splash;
    const snap=spit ? sin(PI*unit(travel/.41)) : 0;
    const crush=.33*crouch+.29*splash+.22*stun;
    const sway=.095*sin(step)*gait+.11*side-.18*stun;
    head.position.set(sway,.875+.066*cos(step*2)*gait+.036*sin(t*3)-crush+.14*draw,
      -.19*draw+.3*snap+.18*stretch-.18*hit);
    head.rotation.set(-.5*draw+.49*snap+.32*tuck*(travel*2-1)-.23*crouch-.23*splash-.18*stun,
      .24*side+.11*sin(step)*gait,-.16*side-.16*hit);
    back.rotation.x=.74*draw+.048*cos(t*3)+.27*crouch+.47*tuck-.45*snap;
    back.scale.setScalar(1+.14*draw-.13*snap);
    for (const {plant,sign,k,f,x,z} of parts) {
      // Two offset wave gaits sweep the contact points across the ground.
      // Both radial extension and yaw change, so sidesteps don't skid.
      const phase=step+f*.27+(k<0 ? PI : 0);
      const arc=sin(phase);
      const front=f>0;
      const reach=(front ? .76 : -.32)*tuck;
      const spread=.38*crouch+.4*splash-.57*tuck+.21*stun;
      const dx=x+sign*spread+.51*side*arc;
      const dz=z+reach+.57*forward*arc;
      const lift=Math.max(0,cos(phase))*.324*gait+.52*tuck
        +(front ? .38*f*draw : 0);
      const hip=.857-crush+.11*draw+.065*impact;
      plant(hip,dx,lift,dz);
    }
  };
}

function rimeback(root) {
  const basalt=0x383b61, frost=0xb4f7ff, slate=0x6079a6, ice=0x68b7e2;
  const torso=sculpt("stone"), lights=sculpt(), limbs=[];
  torso.oval([0,0,0],1.1,1.32,.85,basalt,ink,10);
  torso.oval([0,.55,0],1.58,.92,.96,slate,basalt,10);
  torso.oval([0,1.23,.42],.76,.81,.72,basalt,ink,9);
  torso.oval([0,1.23,.96],.63,.49,.32,black);
  torso.oval([0,.86,1.08],.47,.252,.35,slate,basalt,6);
  lights.stone([0,.32,1.02],.35,.52,.18,frost,6);
  for(const s of sides) {
    torso.taper([0,1.34,1.25],[s*.59,1.67,.94],.128,.196,slate);
    lights.rod([s*.064,1.21,1.275],[s*.433,1.35,1.19],.067,0x5cfff8);
    torso.taper([s*.46,.77,1.21],[s*.55,1.25,1.39],.131,0,bone);
    for(let i=0;i<3;i++) {
      const x=s*(.32+i*.32);
      torso.taper([x,1,-.54],[x*1.23,2.29-.21*i,-.73],.32,0,i===1?frost:ice);
      torso.taper([s*.12,.03-i*.31,.83],[s*(1.21-i*.16),.71-.41*i,.49],.187,.25,i?slate:ice);
    }
    torso.taper([s*.7,.59,.94],[s*.33,.86,.91],.073,.057,gold);
    const arm=sculpt("stone");
    arm.oval([s*.28,.05,0],.85,.81,.86,slate,basalt,8);
    for(let i=0;i<3;i++) {
      const x=s*(.15+.26*i), h=1.72-i*.32;
      arm.taper([x,.39,0],[x*1.84,h,-.41],.35,0,i===1?frost:ice);
    }
    arm.taper([s*.4,0,0],[s*.56,-1.57,.51],.54,.41,ink);
    arm.oval([s*.55,-1.41,.44],.59,.79,.69,slate,basalt,8);
    for (const y of [-1.34,-1.19]) arm.post([s*.56,y,.49],.65,.66,.087,y===-1.34?gold:bronze,8);
    for(let i=-1;i<=1;i++) arm.oval([s*.55+i*.276,-1.82,.872],.214,.391,.317,basalt,black,6);
    for(const dy of [-.13,.22]){
      const start=[s*.19,dy+.11,.79], tip=[s*.68,dy-.21,.718];
      arm.taper(start,tip,.046,.067,ice);
    }
    const leg=sculpt("stone");
    leg.taper([0,0,0],[0,-1.12,0],.446,.35,basalt);
    leg.oval([0,-.64,.17],.417,.452,.45,slate,basalt);
    leg.oval([0,-1.08,.237],.521,.277,.603,ink,black);
    for(let i=-1;i<=1;i++) leg.taper([i*.253,-1.08,.63],[i*.25,-1.25,1.04],.154,0,ice);
    limbs.push({s,arm:mount(root,arm,s*1.25,2.76,0),leg:mount(root,leg,s*.6,1.36,0),sole:[0,-1.36,.237]});
  }
  const chest=mount(root,torso);
  mount(chest,lights,0,0,0,true);
  return (b,t,p)=>{
    const {load,step,gait,forward,side,travel,landing,stun,rebound,hit}=p;
    const stomp=b.move==="stomp", leap=b.mode==="leap";
    const brace=ease(0,.72,load);
    const knee=stomp ? brace*(1-ease(.78,1,load)) : 0;
    const curl=leap ? sin(PI*travel) : 0;
    const ready=leap ? 1-ease(0,.29,travel) : stomp ? knee : brace;
    const strike=leap ? ease(.65,1,travel) : stomp ? ease(.78,1,load) : 0;
    const crush=stun+.78*landing+.18*rebound+strike*.78;
    const wind=stomp ? knee : leap ? 1-strike : brace;
    // Shift the centre of mass over the planted leg for a stomp. For a
    // jumping smash, lift both fists and drive them down just before contact.
    const shift=-.39*knee+.15*side+.112*sin(step)*gait;
    const height=2.13+.117*cos(2*step)*gait+.04*sin(t*2.5)-.35*ready-.47*crush;
    chest.position.set(shift,height,.27*(strike+landing)-.19*hit);
    chest.rotation.set(.42*crush-.21*wind+.11*forward-.28*hit,
      .28*sin(step)*gait-.48*knee+.21*side,.22*knee-.19*side+.22*stun);
    for(const {s,arm,leg,sole} of limbs) {
      const phase=step+(s<0 ? PI : 0), reach=sin(phase);
      const up=Math.max(0,cos(phase));
      const raised=s>0 ? knee : 0;
      leg.rotation.x=-.48*forward*reach-.76*raised+.57*curl;
      leg.rotation.z=.42*side*reach+s*(.24*crush+.13*ready);
      plant(leg,sole,.32*up*up*gait+.75*raised+.32*curl);
      const pull=stomp ? wind*(s>0 ? 1.55 : .49) : wind*(2.83+.12*s);
      arm.position.set(s*1.25+shift,height+.55+.15*wind,
        .37*reach*forward+.46*(strike+landing)+s*.35*knee);
      arm.rotation.x=.49*reach*forward-pull-.28*(strike+landing)+.16*stun;
      arm.rotation.z=s*(.28*wind+.2*crush+.09)+.21*side+.41*hit;
    }
  };
}

function sunKite(root) {
  const crimson=0xb22937, amber=0xf7802c, mantle=0x712340;
  const body=sculpt(), eyes=sculpt(), wings=[], tail=sculpt(), claws=sculpt();
  body.loft([[-2.12,0,.11,0,0],[-1.57,0,0,.36,.38],[-.4,0,.05,1,.84],[.31,0,.02,1.05,.97],
    [1.21,0,.21,.61,.567],[1.63,0,.31,0,0]],crimson,amber,12);
  body.oval([0,.46,1.33],.649,.62,.632,bone,gold,12);
  body.taper([0,.47,1.71],[0,.37,2.27],.317,.141,gold,8);
  body.taper([0,.37,2.24],[0,.077,2.34],.146,0,bronze);
  for (const s of sides) {
    body.oval([s*.404,.549,1.765],.194,.207,.14,ink);
    eyes.oval([s*.42,.555,1.845],.132,.134,.091,0xffe33e);
    eyes.oval([s*.404,.56,1.919],.061,.087,.032,black);
    body.taper([s*.174,.554,1.985],[s*.606,.811,1.52],.088,.147,crimson);
    for(let i=0;i<4;i++) {
      body.taper([s*.29,.838-i*.199,1.22],[s*(.572+.146*i),1.32-i*.273,.218],.208,0,i%2?gold:bone);
      body.blade([s*.38,.08-i*.18,1.3],[s*(.849-.142*i),-.39-i*.12,.42],[.18,.11,0],gold,bone);
    }
    claws.taper([s*.32,0,0],[s*.48,-.46,-.52],.22,.115,gold);
    for (let i=-1;i<=1;i++) claws.taper([s*.48,-.46,-.52],[s*.48+.11*i,-.77,-.3],.074,0,ink);
    for(let i=0;i<4;i++) {
      const x=s*(.32+i*.42);
      tail.blade([0,0,.11],[x,.27,-2.3-i*.38],[.46,0,.082*s],i%2?mantle:crimson,i>1?gold:flame);
    }
    body.taper([s*.491,-.064,1.306],[0,-.47,1.338],.051,.053,gold);
    if (s>0) eyes.stone([0,-.48,1.344],.146,.24,.147,0xffdf64);
    // A raised elbow and a second, folding wrist move the primaries last.
    const arm=sculpt(), tips=sculpt();
    arm.taper([0,0,.57],[s*1.88,.26,.87],.384,.209,mantle);
    arm.taper([0,.116,.898],[s*1.88,.316,1.049],.108,.067,gold);
    for(let i=0;i<7;i++) {
      const u=i/6, x=s*1.86*u;
      arm.blade([x,.26*u,.56+.31*u],[x*1.41+s*.314,.17*u,-1.31-.63*u],
        [.54,0,.08*s],i%2?mantle:crimson,i<2?gold:flame);
      arm.blade([x,.23+.26*u,.62+.29*u],[x+s*.336,.27*u,-.657],[.396,0,.064*s],amber,gold);
    }
    for(let i=0;i<8;i++) {
      const u=i/7;
      const end=[s*(3.16-1.62*u*u),.16-.515*u,.3-3.4*u];
      tips.blade([0,0,.5-.85*u],end,[s*.31,0,.51],i%2?crimson:mantle,gold);
      tips.blade([0,.14,.59-.51*u],[end[0]*.71,.072,end[2]*.618],[s*.221,0,.34],crimson,amber);
    }
    const elbow=mount(root,arm,.643*s,.17,.15);
    wings.push({s,elbow,wrist:mount(elbow,tips,1.8*s,.24,.25)});
  }
  mount(root,body);mount(root,eyes,0,0,0,true);
  const fan=mount(root,tail,0,.059,-1.24);
  const feet=mount(root,claws,0,-.42,-.15);
  return (b,t,p)=>{
    const {load,kick,burst,hit}=p;
    const beat=t*5.7, bank=b.bank || 0;
    const fold=ease(0,.62,load)*(1-ease(.74,1,load));
    const flare=ease(.74,1,load)+kick;
    const open=1-fold-flare*.78;
    const sweep=b.volley%2 ? .41 : .82;
    // Pull the primaries tight for a dive. The talons spear forward just
    // as the wings flare, then a hard downstroke pulls the bird clear.
    feet.rotation.x=-1.6*flare-.23*sin(beat-.21)*open+.35*fold;
    fan.rotation.set(.17*sin(beat-.62)+.37*fold-.41*burst,.56*bank,.18*hit);
    fan.scale.x=1-.48*fold+.41*flare;
    for(const {s,elbow,wrist} of wings) {
      const stroke=.63*sin(beat+.17*s*bank)*open+.72*flare-1.14*burst;
      elbow.rotation.set(.16*cos(beat)*open+.23*fold,s*(.36*fold+.07*hit),s*(stroke+.24*fold)-.23*bank);
      wrist.rotation.z=s*(.51*sin(beat-.81)*open-.19-.48*fold-.26*flare+.37*burst);
      wrist.rotation.y=s*(.19*cos(beat)*open+sweep*fold-.23*burst)+.27*bank;
    }
  };
}

function galeRay(root) {
  const sea=0x38dcd8, indigo=0x25468a, turquoise=0x118ba9, pearl=0xbaffed;
  const w=sculpt("snow"), glow=sculpt();
  w.loft([[-2.58,0,0,0,0],[-1.74,0,0,.61,.31],[-.78,0,0,1.2,.623],[.76,0,.033,1.58,.658],
    [1.57,0,.064,1.15,.38],[1.76,0,.06,.03,.08]],indigo,pearl,12);
  for(const s of sides) {
    w.oval([s*1.16,.11,1.12],.363,.317,.392,ink);
    glow.oval([s*1.19,.204,1.389],.223,.155,.146,0xffdc6e);
    glow.oval([s*1.22,.225,1.509],.059,.083,.053,ink);
    w.taper([s*.427,.491,1.329],[s*.815,.909,.531],.17,0,gold);
    // Cephalic fins roll forward either side of the mouth.
    const path=u=>[s*(.68+.56*sin(u*PI)+.36*u),.132-.33*sin(u*4),1.42+u*1.59];
    for(let i=0;i<6;i++) w.taper(path(i/6),path((i+1)/6),.29-i*.044,.29-(i+1)*.044,i>3?gold:turquoise);
    for(let i=0;i<3;i++) w.taper([s*.31,-.59,.73-.27*i],[s*1.03,-.39,.91-.27*i],.042,.064,indigo);
    // Joined spanwise spars form a continuous membrane with a pale underside.
    const fin=(u,v,under=false)=>{
      const depth=.38*(1-u)*sin(v*PI);
      return [s*(.56+u*6),.14+.51*u*u+(under?-depth:depth),1.42-1.33*u-v*(3.4*(1-u)+1.43*sin(u*PI))];
    };
    for(let i=0;i<10;i++) {
      const u=i/10,next=(i+1)/10;
      for(let k=0;k<6;k++) {
        const v=k/6,tail=(k+1)/6;
        for(const under of [false,true]) {
          const tint=under ? (k>4?turquoise:pearl) : [sea,turquoise,indigo,indigo,turquoise,sea][k];
          w.quad(fin(u,v,under),fin(next,v,under),fin(next,tail,under),fin(u,tail,under),tint);
        }
      }
      w.rod(fin(u,0),fin(next,0),.054,gold,4);
      w.rod(fin(u,1),fin(next,1),.042,turquoise,4);
      if(i>0 && i<9) {
        const p=fin(u,.45+.07*cos(i*2)),r=.156+.059*cos(i);
        glow.stone(p,r,.088,r*1.58,pearl);
      }
    }
  }
  for(let i=0;i<13;i++) {
    const k=i*.39;
    w.taper([0,.08,-1.98-k],[0,.08,-2.37-k],.17-.009*i,.161-.009*i,i%2?indigo:turquoise);
  }
  w.blade([0,.08,-6.03],[0,.08,-7.67],[.48,0,0],sea,gold);
  for(let i=0;i<7;i++) glow.stone([0,.61-.054*i,1.12-.44*i],.11,.21,.29,sea);
  // The wave travels towards each wingtip, then along the trailing barb.
  const fins=[mount(root,w),mount(root,glow,0,0,0,true)].map(mesh=>{
    const position=mesh.geometry.attributes.position;
    position.setUsage(T.DynamicDrawUsage);
    return {position,rest:position.array.slice()};
  });
  return (b,t,p)=>{
    const {load,kick,burst,hit}=p;
    const bank=b.bank || 0, gather=ease(0,.69,load)*(1-ease(.8,1,load));
    const snap=ease(.8,1,load)+kick;
    // Curl both lobes into a cup, then flatten the membrane and send a
    // wave down the barb. Split current coils the fins in opposite directions.
    for(const {position,rest} of fins) {
      for(let i=0;i<rest.length;i+=3) {
        const x=Math.abs(rest[i]), s=rest[i]<0 ? -1 : 1, z=rest[i+2];
        const span=Math.max(0,x-.9), tail=Math.max(0,-z-2.1);
        const flow=sin(3.65*t-.49*x+.41*z+s*bank*.32);
        const fold=gather*(b.volley%2 ? s : 1);
        const wave=.41*flow*(1-.79*gather-.8*snap)+.114*span*fold-.41*burst;
        const flick=tail ? sin(t*3+z) : 0;
        const curl=tail ? .22*flick+.51*sin(t*4+.88*z)*snap : 0;
        position.array[i]=rest[i]-s*span*(.42*wave*wave+.16*gather)+tail*(curl+.42*bank);
        position.array[i+1]=rest[i+1]+span*(wave+.08*s*bank)+tail*(.17*flick+.42*gather-.26*burst);
        position.array[i+2]=z-span*(.39*gather+.12*hit)+tail*.27*curl*curl;
      }
      position.needsUpdate=true;
    }
  };
}

function tempestEye(root) {
  const body=sculpt("stone"), pupil=sculpt(), glass=sculpt(), hoops=[];
  const pink=0xff497d, brass=0xee9a52;
  body.oval([0,0,0],2.91,2.91,2.68,0x4b235a,0x321a4b,20);
  body.oval([0,0,1.89],2.26,2.26,1.16,black,black,24);
  for(let i=0;i<32;i++){
    const point=(k,r,z)=>[sin(k*tau/32)*r,cos(k*tau/32)*r,z];
    body.rod(point(i,2.21,2.19),point(i+1,2.21,2.19),.17,i%2?gold:brass,7);
    if(i%2===0) body.taper(point(i,2.02,2.08),point(i,3.02,1.19),.229,0,i%4?gold:brass);
    // The cornea is made of slivers of rose glass with an amber inner ring.
    const a=point(i,1.92,2.53), b=point(i+1,1.92,2.53);
    body.quad(a,b,point(i+1,2.21,2.19),point(i,2.21,2.19),ink);
    const c=point(i+1,1,3.23),d=point(i,1,3.23);
    glass.face(a,b,c,[0x651054,pink,i%2?pink:brass]);
    glass.face(c,d,a,[pink,gold,pink]);
    glass.face(c,d,[0,0,3.64],[pink,brass,gold]);
  }
  pupil.oval([0,0,3.27],.589,1.52,.487,black,black,16);
  pupil.oval([-.203,.673,3.656],.138,.166,.061,bone);
  mount(root,body);
  const iris=mount(root,glass,0,0,0,true), slit=mount(root,pupil,0,0,0,true);
  for(let i=0;i<2;i++) {
    const ring=sculpt("snow"), r=3.61+i*.86;
    for(let j=0;j<48;j++){
      const p=(k,radius)=>[sin(k*tau/48)*radius,cos(k*tau/48)*radius,0];
      ring.rod(p(j,r),p(j+1,r),.146,i?brass:gold,6);
      ring.rod(p(j,r+.319),p(j+1,r+.319),.047,i?gold:pink,5);
      if(j%4===0) {
        ring.taper(p(j,r-.211),p(j,r+.92),.261,0,i?gold:pink,6);
        ring.stone(p(j,r),.26,.26,.39,i?pink:gold);
      }
    }
    hoops.push(mount(root,ring));
  }
  return (b,t,p)=>{
    const {load,kick,burst,hit}=p;
    const focus=ease(.08,.92,load)+kick;
    // The slit lines up with the incoming fan or column. Hold its direction
    // through release, then turn a quarter revolution while the rings reopen.
    const turn=(b.volley || 0)-kick;
    slit.rotation.z=PI*.5*(turn+1);
    slit.scale.set(1.04+.105*sin(2*t)-.63*focus+.49*burst,.97+.18*focus-.19*hit,1);
    iris.material.color.setScalar(1+1.27*focus+1.36*burst);
    iris.rotation.z=-t*.53-PI*focus;
    for(let j=0;j<hoops.length;j++) {
      const ring=hoops[j], sign=j?1:-1, angle=t*sign*(.81+j*.32);
      const open=1-focus+.41*burst;
      ring.position.z=sign*(.94*focus-1.31*burst);
      ring.rotation.set(sign*(.53+.53*sin(angle))*open,.96*cos(angle)*open+.28*hit,
        angle+sign*(1.72*focus-1.1*burst));
      ring.scale.setScalar(1-.13*focus+.22*burst);
    }
  };
}

const spirits={ram:cinderhorn,spindle:silkspike,brute:rimeback,kite:sunKite,ray:galeRay,eye:tempestEye};
export function beast(type) {
  const root=new T.Group();
  const pose=spirits[type](root);
  const shell=[];
  root.traverse(node=>{if(node.material?.isMeshStandardMaterial) shell.push(node.material);});
  const ground=type==="ram" || type==="spindle" || type==="brute";
  const state={step:0,gait:0,lastTime:0,kick:0,burst:0};
  return {root,animate(foe,t,charge) {
    const hit=foe.flash>0 ? Math.min(1,foe.flash*11) : 0;
    state.hit=hit;
    if (ground) footing(state,foe,t,charge);
    else {
      // Breaking a guard resets its cooldown without firing a volley.
      if (foe.wait>state.wait || state.wait===undefined) state.fired=foe.volley!==state.volley;
      state.volley=foe.volley;
      state.wait=foe.wait;
      const after=state.fired && foe.volley && foe.period ? unit((foe.period-foe.wait)/.5) : 1;
      state.load=charge;
      state.kick=1-ease(0,1,after);
      state.burst=sin(PI*unit(after/.66));
    }
    pose(foe,t+(foe.phase || 0),state);
    root.position.z=-.21*hit-.58*state.burst;
    const chill=foe.slow ? .29 : 0;
    const burn=foe.burning ? .19+.09*sin(t*12) : 0;
    const mark=foe.marked ? .12+.05*sin(t*6) : 0;
    for(const m of shell) m.emissive.setRGB(.034+hit+.264*charge+burn,
      .026+hit*.56+chill*.43+mark,.058+hit*.4+chill+mark);
  }};
}
