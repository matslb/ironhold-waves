// A cutaway set built with the valley's timber, masonry, brass and ink pass.
// The open floor is a rectangle. Both work surfaces are along the far wall.
export function roomArt(door, { THREE, materials: m, architecture: art, makeBox, makeCylinder, makeSphere, makeCone }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x102133);
  const camera = new THREE.PerspectiveCamera(39, 1, .25, 74);
  const house = new THREE.Group();
  scene.add(house, new THREE.HemisphereLight(0xfff1d2,0x927061,1.9));
  const sunlight = new THREE.DirectionalLight(0xffe0a1,3.1);
  sunlight.position.set(-5,10,4);
  scene.add(sunlight);
  const { trade, biome } = door;
  const great = door.id === "keep" || door.id === "church";
  const mill = door.id === "mill";
  const dark = m.darkLeather, brass = m.gold, oak = m.wood;
  const cloth = ({ mountain:m.blue, desert:m.cityRoof, swamp:m.cactus, briar:m.briarLeaf })[biome]
    || (trade === "chapel" || trade === "lookout" ? m.blue : m.cityBannerRed);
  const plaster = great ? m.cityWall : biome === "desert" ? m.adobe : biome === "mountain" ? m.mountainPlaster : m.plaster;
  const floor = great ? m.cityWall : m.paleWood;
  const add = obj => { house.add(obj); return obj; };
  const box = (...a) => add(makeBox(...a));
  const round = (...a) => add(makeCylinder(...a));
  const cone = (...a) => add(makeCone(...a));
  const ball = (...a) => add(makeSphere(...a));
  const gold = art.glass;
  box(15.8,.55,10.75,dark,0,-.33,0);
  for (let i=0;i<13;i++) {
    const z = i*.8-4.8, split = i%2 ? -2 : 2;
    box(7.74+split,.11,.785,floor,-3.88+split/2,-.055,z);
    box(7.74-split,.11,.785,floor,3.88+split/2,-.055,z);
  }
  // Recessed windows with a rising sun, leadwork and deep projecting sills.
  const height = great ? 7.4 : 6.4;
  box(15.8,height,.39,plaster,0,height/2,-5.12);
  for (const x of [-7.47,-2.37,2.37,7.47]) box(.34,height,.45,dark,x,height/2,-4.85);
  for (const y of [.26,1.65,height-.22]) box(15.9,.35,.45,dark,0,y,-4.8);
  const flames=[], wheels=[];
  function sideAisle(side) {
    const x=side*6.68;
    if (trade==="chapel") {
      // Fluted sandstone pillars and votive stands, behind the walking bounds.
      for (const z of [-2.95,1.57]) {
        round(.39,.49,5.34,8,m.cityWall,x,2.67,z);
        for (const y of [.17,.56,4.78,5.38]) round(.63,.61,.29,8,oak,x,y,z);
        for (const y of [.79,4.55]) round(.51,.54,.15,8,brass,x,y,z);
      }
      for (const z of [-.89,.07,2.95]) {
        round(.18,.44,1.34,8,brass,x,.67,z);
        round(.47,.21,.31,8,brass,x,1.45,z);
        round(.21,.22,.68,8,art.frost,x,1.91,z);
        flames.push(cone(.13,.45,6,gold,x,2.45,z));
      }
      return;
    }
    if (trade==="archive") {
      // Book spines face the aisle. Brass bands pick out the shelf edges.
      box(.18,4.3,4.98,dark,side*7.27,2.15,-1.09);
      for (const z of [-3.55,1.37]) box(1.18,4.53,.21,oak,x,2.25,z);
      for (let i=0;i<=4;i++) {
        box(1.24,.16,5.18,oak,x,.23+i*1.05,-1.09);
        box(.09,.06,5.18,brass,side*6.05,.26+i*1.05,-1.09);
        if (i===4) continue;
        for (let j=0;j<11;j++) {
          const height=.56+.29*Math.abs(Math.sin(43*i+7*j+side));
          const dye=[m.blue,m.cityBannerRed,m.thatch,m.cactus,m.paleWood][(i*3+j*7)%5];
          box(.84,height,.385,dye,x,.31+i*1.05+height/2,j*.415-3.17);
        }
      }
      return;
    }
    if (trade==="garden") {
      for (const z of [-2.18,.09,2.41]) {
        round(.72,.48,.91,8,m.adobe,x,.46,z);
        round(.78,.76,.14,8,brass,x,.89,z);
        for (let i=-2;i<=2;i++) {
          const tone=i%2?m.broadleaf:m.cactus;
          cone(.29,1.67,5,tone,x+i*.22,1.56,z+.32*Math.cos(i*4)).rotation.z=-.44*i;
          ball(.2,z<0?m.flower:z>1?brass:art.frost,x+i*.29,2.29-.16*Math.abs(i),z+.28*Math.cos(i*4));
        }
        round(.038,.038,1.4,5,dark,x,4.16,z-.6);
        round(.49,.28,.59,8,oak,x,3.22,z-.6);
        for (const dx of [-.29,.05,.38]) cone(.35,1.02,6,m.broadleaf,x+dx,3.65,z-.6).rotation.z=-dx;
      }
      box(.19,.17,5.75,dark,x,4.79,-.73);
      return;
    }
    if (trade==="hearth") {
      // Low oak bunks with woven wool covers.
      box(1.51,.59,3.87,oak,x,.34,.68);
      for (const z of [-1.29,2.65]) box(1.65,z<0?1.58:.92,.2,dark,x,z<0?.79:.46,z);
      box(1.44,.32,3.56,m.plaster,x,.78,.68);
      box(1.13,.3,.72,art.frost,x,1.09,-.68);
      box(1.49,.18,2.52,cloth,x,.98,1.19);
      for (const z of [.03,.26,2.22]) box(1.5,.05,.085,brass,x,1.08,z);
      box(.49,.05,.49,m.thatch,x,1.08,1.13).rotation.y=.785;
      return;
    }
    if (mill) {
      const wheel=new THREE.Group();
      wheel.position.set(x,2.43,-1.67);
      wheel.rotation.y=-side*1.09;
      add(wheel);
      const rotor=new THREE.Group();
      wheel.add(rotor);
      wheels.push(rotor);
      art.disc(rotor,0,0,0,1.64,oak,.19);
      art.disc(rotor,0,0,.16,1.32,dark,.19);
      for (let i=0;i<12;i++) {
        const a=i*Math.PI/6;
        const tooth=makeBox(.47,.38,.34,m.paleWood,1.77*Math.cos(a),1.77*Math.sin(a),0);
        tooth.rotation.z=a;
        rotor.add(tooth);
        if (i<6) {
          const bar=makeBox(3,.15,.13,oak,0,0,.27);
          bar.rotation.z=a;
          rotor.add(bar);
        }
      }
      art.disc(rotor,0,0,.35,.43,brass,.32);
    } else {
      box(1.52,2.9,.25,dark,x,2.81,-2.26);
      box(1.35,2.64,.09,m.paleWood,x,2.81,-2.07);
      for (let j=0;j<8;j++) box(.31,.22,.1,cloth,x+.43*Math.sin(j),1.82+j*.29,-2).rotation.z=.65;
    }
    for (const z of [1,2.46]) {
      round(.54,.49,1.48,10,oak,x,.74,z);
      for (const y of [.2,1.16,1.42]) round(.565,.565,.09,10,dark,x,y,z);
    }
  }
  for (const side of [-1,1]) {
    const x = side*7.58;
    box(.35,4.6,6.4,plaster,x,2.26,-1.92);
    box(.45,.27,6.53,oak,x,4.6,-1.92);
    box(.41,1.5,4.08,oak,x,.74,3.24);
    box(.48,.19,4.2,dark,x,1.55,3.24);
    for (const z of [-4.8,1.23,5.03]) {
      const h = z>3 ? 2.12 : 4.95;
      box(.52,h,.52,dark,x,h/2,z);
      box(.56,.18,.56,brass,x,h-.16,z);
      if (z>3) ball(.21,brass,x,h+.14,z);
    }
    box(6.4,.33,.34,oak,side*4.54,.05,5.19);
    const wx = side*4.88;
    box(2.43,2.61,.2,dark,wx,3.81,-4.86);
    box(2.17,2.36,.14,art.blue,wx,3.82,-4.7);
    art.disc(house,wx,4.14,-4.59,.59,gold);
    for (const d of [-.37,.37]) box(.075,2.48,.11,dark,wx+d,3.82,-4.47);
    for (const y of [3.48,4.52]) box(2.29,.07,.11,dark,wx,y,-4.47);
    box(2.76,.19,.68,oak,wx,2.5,-4.61);
    box(2.79,.19,.51,dark,wx,5.16,-4.69);
    box(2,.24,.28,oak,side*6.69,height-1.1,-4.6).rotation.z=side*.78;
    art.lantern(house,side*2.39,4.48,-4.36);
    if (trade==="chapel") {
      art.disc(house,wx,5.27,-4.59,1.19,dark);
      art.disc(house,wx,5.27,-4.51,1.09,art.blue);
      for (let i=0;i<8;i++) {
        const a=i*Math.PI/4;
        box(.38,.38,.09,i%2?m.cityBannerRed:gold,wx+.72*Math.cos(a),5.27+.72*Math.sin(a),-4.43).rotation.z=a+.78;
      }
      art.disc(house,wx,5.27,-4.4,.36,gold);
    }
    sideAisle(side);
  }
  // A woven runner points to the door and repeats the Suncrest diamond.
  box(5.34,.04,8.71,dark,0,.02,.65);
  box(5.17,.04,8.53,cloth,0,.048,.65);
  for (const x of [-2.41,-2.22,2.22,2.41]) box(.07,.013,8.51,brass,x,.071,.65);
  for (const z of [-2.75,3.98]) for (let i=-3;i<=3;i++)
    box(.32,.02,.32,brass,i*.57,.076,z).rotation.y=Math.PI/4;
  for (const [i,mat] of [brass,dark,cloth,brass].entries())
    box(2.36-i*.56,.014,2.36-i*.56,mat,0,.078+i*.016,.56).rotation.y=Math.PI/4;
  box(2.74,.13,.8,m.paleWood,0,.02,5.26);
  box(2.66,.13,.3,brass,0,.03,5.76);
  // The hearth occupies the centre bay. The great houses have a high dais.
  box(3.17,height,.42,m.stone,0,height/2,-4.45);
  box(2.97,2.67,.73,m.darkStone,0,1.33,-4.12);
  box(2.16,1.89,.28,m.charcoal,0,1.05,-3.67);
  for (const x of [-1.31,1.31]) for(let j=0;j<4;j++)
    box(.53,.58,.69,m.cityWall,x,.31+j*.6,-3.63);
  box(3.66,.32,1.26,oak,0,2.62,-3.91);
  box(3.17,.19,1.67,m.darkStone,0,.11,-3.35);
  for (const x of [-.62,.12,.69]) round(.15,.16,1.31,7,oak,x,.31,-3.23).rotation.z=1.3;
  for (let i=-2;i<=2;i++) {
    const h = 1.27-Math.abs(i)*.21;
    flames.push(cone(.29,h,5,i%2?brass:gold,i*.31,.39+h/2,-3.22+(i%2)*.16));
  }
  const fire = new THREE.PointLight(0xff952f,15,8,1.7);
  fire.position.set(0,1.04,-2.83);
  add(fire);
  const crest = new THREE.Group();
  crest.position.set(0,4.39,-4.12);
  crest.rotation.y = Math.PI;
  add(crest);
  art.disc(crest,0,0,0,1.16,cloth,.18);
  art.sun(crest,0,0,-.15,.95);
  for (const side of [-1,1]) {
    const x = side*4.43;
    for (const dx of [-1.39,1.39]) for (const z of [-3.98,-2.87])
      box(.22,1.41,.22,dark,x+dx,.7,z);
    box(3.46,.25,1.84,oak,x,1.45,-3.4);
    box(3.63,.15,1.93,m.paleWood,x,1.62,-3.4);
    box(1.4,.7,.08,cloth,x,1.21,-2.44);
    box(.32,.32,.09,brass,x,1.25,-2.38).rotation.z=.785;
    const lantern = new THREE.PointLight(side>0?0x79dcff:0xffcd71,5,5);
    lantern.position.set(x,2.46,-2.37);
    add(lantern);
  }
  // The right bay is the printing press, complete with rollers and a block.
  for (const x of [3.58,5.36]) box(.2,1.59,.27,dark,x,2.45,-3.82);
  box(2.34,.23,.41,oak,4.47,3.22,-3.82);
  round(.13,.14,1.07,8,brass,4.47,2.95,-3.67);
  box(1.25,.13,.14,brass,4.47,3.48,-3.67).rotation.z=.22;
  const platen = box(1.48,.18,.92,dark,4.47,2.49,-3.44);
  box(1.96,.055,1.23,m.plaster,4.47,1.74,-3.13);
  for (let i=0;i<5;i++) box(.22,.06,.12,cloth,3.87+i*.29,1.76,-3+.19*Math.sin(i*1.56));
  for (const x of [3.42,5.51]) round(.13,.13,1.46,8,m.plaster,x,1.85,-3.15).rotation.x=Math.PI/2;

  function bottle(x,z,mat,h) {
    round(.18,.23,h,7,mat,x,1.72+h/2,z);
    round(.09,.09,.22,7,mat,x,1.79+h,z);
    round(.08,.08,.09,7,oak,x,1.95+h,z);
  }
  if (trade === "garden") {
    for (let i=0;i<4;i++) bottle(-5.65+i*.55,-2.98,[art.blue,m.cactus,cloth,brass][i],.43+i*.08);
    for (let i=0;i<7;i++) cone(.29,1.24,5,m.broadleaf,-3.42+.4*Math.sin(i),2.37,-3.71+.36*Math.cos(i)).rotation.z=.63*Math.sin(i);
    round(.49,.34,.51,8,m.adobe,-3.42,1.93,-3.71);
  } else if (trade === "archive") {
    for (let i=0;i<6;i++) {
      box(1.2,.16,.8,[cloth,oak,m.blue][i%3],-5.32,1.78+i*.18,-3.28).rotation.y=.11*i;
    }
    for (const side of [-1,1]) box(.81,.11,1,m.plaster,-3.84+side*.38,1.86,-3.11).rotation.z=.27*side;
  } else if (trade === "chapel") {
    for (let j=-2;j<=2;j++) {
      const x = -4.46+j*.56, h = 1.38-Math.abs(j)*.35;
      round(.17,.19,h,8,m.plaster,x,1.7+h/2,-3.26);
      flames.push(cone(.103,.29,5,gold,x,1.84+h,-3.26));
    }
  } else if (trade === "hearth") {
    round(.85,.71,.13,12,m.stone,-4.5,1.78,-3.12);
    for (let i=-1;i<=1;i++) ball(.45,m.thatch,-4.5+.42*i,2.04,-3.1+i*.24).scale.set(1,.63,.8);
    bottle(-5.76,-3.46,m.adobe,.74);
    bottle(-3.18,-3.46,art.blue,.51);
  } else {
    round(.23,.48,.67,8,dark,-4.5,2.02,-3.18);
    for (const i of [-1,0,1]) round(.39,.39,.78,10,i?brass:oak,-4.5+i*.67,2.58+i*.24,-3.21).rotation.z=-1.22;
    ball(.32,art.blue,-3.46,2.96,-3.21);
  }
  if (mill) {
    for (let i=0;i<8;i++) {
      const y = 4.34 + Math.sin(i*Math.PI/4)*1.32;
      box(.35,.55,.18,brass,Math.cos(i*Math.PI/4)*1.32,y,-4.1).rotation.z=i*Math.PI/4;
    }
  }
  const shadow = round(.78,.79,.028,12,m.darkStone,0,.14,0);
  shadow.scale.z=.61;
  const marks = [-4.43,4.43].map((x,i) => {
    const badge = new THREE.Group();
    badge.position.set(x,4.08,-2.74);
    badge.rotation.y=Math.PI;
    art.disc(badge,0,0,0,.42,brass,.14);
    art.disc(badge,0,0,-.08,.354,m.cityRoof,.08);
    if (i===0) badge.add(makeBox(.09,.41,.12,gold,0,0,-.16));
    else for (const u of [-.095,.095]) badge.add(makeBox(.08,.41,.12,gold,u,0,-.16));
    return add(badge);
  });
  function draw(actor, time, beat, aspect) {
    camera.aspect = aspect;
    const d = Math.max(great ? 25.9 : 23.3, 27/aspect);
    camera.position.set(0,d*.55+.92,d*.84);
    camera.lookAt(0,1.66,0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    shadow.position.x = actor.x;
    shadow.position.z = actor.z;
    for (let i=0;i<marks.length;i++) marks[i].position.y=4.16+.085*Math.sin(2.1*time+i);
    for (let i=0;i<flames.length;i++) flames[i].scale.y=1+.16*Math.sin(time*8+i*3);
    fire.intensity=15+2*Math.sin(6*time);
    platen.position.y=2.49-.56*beat;
    crest.rotation.z=mill ? .22*time : 0;
    wheels.forEach((gear,i)=>{gear.rotation.z=(i?1:-1)*.35*time;});
  }
  return { scene, camera, draw };
}
