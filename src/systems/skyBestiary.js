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
      legs.push({node:mount(root,limb,s*.52,1.33,front ? .68 : -.94),sign:s*(front?1:-1)});
    }
  }
  const body=mount(root,coat), skull=mount(body,head,0,.49,1.08);
  mount(skull,eyes,0,0,0,true);
  return (b,t,load,step,walking)=>{
    const rush=b.mode==="rush", brace=rush?1:load;
    body.position.y=1.39+.075*cos(2*step)+.027*sin(3*t)-brace*.15;
    skull.rotation.x=.045*sin(3*t)+.57*brace;
    body.rotation.x=brace*.16;
    for(const {node,sign} of legs) {
      const phase=sign*sin(step)*walking;
      node.rotation.x=phase*(rush ? .54 : .31);
      node.position.y=1.33+.16*Math.max(0,sign*cos(step))*walking;
    }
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
      parts.push({node:mount(root,limb,s*.47,.857,f*.39+.18),sign:s,k:i%2?-s:s});
    }
  }
  const head=mount(root,b), back=mount(head,abdomen);
  mount(head,eyes,0,0,0,true);
  return (_,t,load,step,walking)=>{
    head.position.y=.875+.033*cos(step*2)+.036*sin(t*3)-.17*load;
    head.rotation.x=-load*.41;
    back.rotation.x=load*.82+.048*cos(t*3);
    for(const {node,sign,k} of parts) {
      node.rotation.y=.149*k*sign*sin(step)*walking;
      node.position.y=.857+.177*Math.max(0,k*cos(step))*walking;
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
    limbs.push({s,arm:mount(root,arm,s*1.25,2.76,0),leg:mount(root,leg,s*.6,1.36,0)});
  }
  const chest=mount(root,torso);
  mount(chest,lights,0,0,0,true);
  return (b,t,load,step,walking)=>{
    const slam=b.mode==="rest" ? Math.min(1,Math.max(0,(b.timer-.49)/.38)) : 0;
    chest.position.y=2.13+.07*cos(2*step)+.04*sin(t*2.5)-load*.19-slam*.51;
    chest.rotation.x=.42*slam-.14*load;
    chest.rotation.y=.17*sin(step)*walking;
    for(const {s,arm,leg} of limbs) {
      leg.rotation.x=.29*s*sin(step)*walking;
      leg.position.y=1.36+.21*Math.max(0,s*cos(step))*walking;
      arm.position.y=chest.position.y+.55;
      const wind=load<.85 ? load/.85 : (1-load)/.15;
      arm.rotation.x=-2.42*wind+.27*s*sin(step)*walking-.14*slam;
      arm.rotation.z=.21*s*load;
    }
  };
}

function sunKite(root) {
  const crimson=0xb22937, amber=0xf7802c, mantle=0x712340;
  const body=sculpt(), eyes=sculpt(), wings=[], tail=sculpt();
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
    body.taper([s*.32,-.42,-.15],[s*.48,-.88,-.67],.22,.115,gold);
    for (let i=-1;i<=1;i++) body.taper([s*.48,-.88,-.67],[s*.48+.11*i,-1.19,-.45],.074,0,ink);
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
  return (_,t,load)=>{
    const beat=t*5.7;
    root.rotation.z=sin(t*1.29)*.133;
    fan.rotation.x=.135*sin(beat-.62)+load*.44;
    for(const {s,elbow,wrist} of wings) {
      elbow.rotation.z=s*(.63*sin(beat)+load*.218);
      wrist.rotation.z=s*(.43*sin(beat-.81)-.212);
      wrist.rotation.y=s*(.18*cos(beat)+load*.27);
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
  return (_,t,load)=>{
    for(const {position,rest} of fins) {
      for(let i=0;i<rest.length;i+=3) {
        const x=Math.abs(rest[i]), z=rest[i+2];
        const span=Math.max(0,x-.9), tail=Math.max(0,-z-2.1);
        position.array[i+1]=rest[i+1]+span*(.382*sin(3*t-.46*x+.41*z)+.16*load)+tail*.11*sin(t*3+z);
        position.array[i]=rest[i]+tail*.27*sin(t*2.16+.76*z);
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
  return (_,t,load)=>{
    slit.scale.x=1.06+.105*sin(2*t)-.513*load;
    iris.material.color.setScalar(1+load);
    for(const [j,ring] of hoops.entries()) {
      const sign=j?1:-1, angle=t*sign*(.81+j*.32);
      ring.rotation.set(sign*(.5+.51*sin(angle))*(1-load),.89*cos(angle)*(1-load),angle);
    }
  };
}

const spirits={ram:cinderhorn,spindle:silkspike,brute:rimeback,kite:sunKite,ray:galeRay,eye:tempestEye};
export function beast(type) {
  const root=new T.Group();
  const pose=spirits[type](root);
  const shell=[];
  root.traverse(node=>{if(node.material?.isMeshStandardMaterial) shell.push(node.material);});
  let stride=0, walking=0, lastTime=0;
  return {root,animate(foe,t,charge) {
    const hit=foe.flash>0 ? Math.min(1,foe.flash*11) : 0;
    // If movement stops mid-stride, bring all the feet back to the ground.
    if (foe.stride!==undefined && stride!==foe.stride) walking=1;
    else walking=Math.max(0,walking-Math.max(0,t-lastTime)*8);
    lastTime=t;
    stride=foe.stride || 0;
    pose(foe,t+(foe.phase || 0),charge,stride,walking);
    root.position.z=-.21*hit;
    const chill=foe.slow ? .29 : 0;
    const burn=foe.burning ? .19+.09*sin(t*12) : 0;
    const mark=foe.marked ? .12+.05*sin(t*6) : 0;
    for(const m of shell) m.emissive.setRGB(.034+hit+.264*charge+burn,
      .026+hit*.56+chill*.43+mark,.058+hit*.4+chill+mark);
  }};
}
