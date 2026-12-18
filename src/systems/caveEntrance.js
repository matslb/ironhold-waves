// The valley terrain continues underneath the entrance. Sink the shell into
// the hillside and follow the actual surface with the approach and tunnel floor.
export function carveEntrance(plan, ground, art, random) {
  const {rock, floor, glow, accent, mist}=plan;
  const {tri,face,spire}=art;
  const id=plan.music || plan.id;
  if (plan.raid) {
    // A high, forked standard distinguishes a raid mouth from a rescue.
    for (const side of [-1,1]) {
      const x=side*3.6;
      spire(x,2,0,.26,.17,6.7,0xb98242);
      spire(x,8.7,0,.34,0,1.2,glow,true);
      for (let j=0;j<3;j++) {
        spire(x,7.8-j*.6,0,.29,.26,.22,accent,true);
        tri([x,8-j*.6,0],[x+side*(2.1-j*.39),7.6-j*.6,0],[x,7.4-j*.6,0],j===1 ? glow : floor,j===1);
      }
    }
  }
  const frost=id==="blackice", grove=id==="glowroot";
  const cap=grove ? 0x75b654 : frost ? 0xe2faff : id==="amber" ? 0xe58b50 : 0x54938b;
  const rim=grove ? 0x708977 : frost ? 0x827eaf : id==="amber" ? 0xb95331 : 0x58708a;

  // Open-bottomed contours, from the foot of the left jamb over the arch
  // and down to the right. Their offset ridges break up the silhouette.
  const lip=[[-2.6,-1.5],[-2.55,1.4],[-2.22,2.94],[-1.46,3.86],[-.32,4.32],
    [.88,4.16],[1.91,3.43],[2.43,2.32],[2.6,.97],[2.57,-1.5]]
    .map(([x,y])=>[x,y,1.21+random()*.32]);
  const brow=[[-4,-1.6],[-3.93,1.73],[-3.4,3.4],[-2.08,4.87],[-.54,5.52],
    [1.36,5.19],[2.99,4.44],[3.64,2.89],[4.1,1.25],[4,-1.6]]
    .map(([x,y])=>[x,y,1.78+random()*.41]);
  const ridge=[[-5.32,-1.8],[-5.1,2.17],[-4.17,4.25],[-2.33,5.21],[-.82,6.22],
    [1.62,5.88],[3.25,4.91],[4.74,3.74],[5.26,1.8],[5.35,-1.8]]
    .map(([x,y])=>[x,y+random()*.52,-.55+random()*.94]);
  const back=ridge.map(([x,y])=>[x*.79,y*.72,-2.5-random()*.75]);
  function band(a,b,color,lit=false) {
    for (let i=1;i<a.length;i++) face(a[i-1],a[i],b[i],b[i-1],color,lit);
  }
  function seal(row,center,hue,lit) {
    for (let i=1;i<row.length;i++) tri(row[i-1],row[i],center,hue,lit);
  }
  band(lip,brow,floor);
  band(brow,ridge,rim);
  band(ridge,back,rock);
  seal(back,[.32,-2.4,-3.95],rock,false);

  // A narrowing gallery with its own ambient colour, dark even at noon.
  const throat=lip.map(([x,y])=>[x*.89-.09,y*.9,-.27-random()*.37]);
  const deep=lip.map(([x,y])=>[x*.66+.21,y*.72,-1.79-random()*.26]);
  band(lip,throat,rock,true);
  band(throat,deep,mist,true);
  const bend=deep.map(([x,y])=>[x*.68+.33,y*.76,-2.23]);
  band(deep,bend,0x101323,true);
  seal(bend,[.43,.37,-2.49],0x030512,true);
  const rows=[-2.21,-1.5,-.82,0,.74,1.35].map(z=>[-1,0,1].map(s=>{
    const x=s*(2.3+.36*z);
    return [x,ground(x,z)+.075,z];
  }));
  for (let i=1;i<rows.length;i++) band(rows[i-1],rows[i],i<3 ? 0x090e1c : i===3 ? mist : rock,true);

  // A fractured cap runs over the shoulders and around the back.
  const edge=ridge.slice(1,-1).map(([x,y,z])=>[x*1.02,y+.08,z]);
  const fringe=edge.map(([x,y,z],i)=>[x*.86,y-.42-random()*.32,brow[i+1][2]+.06]);
  band(fringe,edge,cap);
  band(edge,back.slice(1,-1).map(([x,y,z])=>[x,y+.18,z]),cap);
  for (let i=1;i<fringe.length;i++) {
    const [x,y,z]=fringe[i], [px,py,pz]=fringe[i-1];
    tri(fringe[i-1],fringe[i],[(x+px)*.5,(y+py)*.5-random()*.52,(z+pz)*.5+.04],cap);
  }
  // Broken flags mark the approach. Sample each corner separately so a
  // slab never points straight out of a sloping hillside.
  for (let i=0;i<7;i++) {
    const z=1.45+i*.69, w=1.98-i*.13, seam=random()*.85-.43;
    for (const [left,right] of [[-w,seam-.045],[seam+.045,w]]) {
      const corners=[[left+.11,-.3],[right-.13,-.3],[right,.12],[right-.18,.3],[left+.1,.28],[left,-.15]];
      const top=corners.map(([x,d])=>[x,ground(x,z+d)+.09,z+d]);
      const bottom=top.map(([x,y,z])=>[x,y-.24,z]);
      for (let j=0;j<top.length;j++) {
        const k=(j+1)%top.length;
        face(top[j],top[k],bottom[k],bottom[j],rock);
        if (j>0 && k>0) tri(top[0],top[j],top[k],i%3===1 ? rim : floor);
      }
    }
  }

  for (const side of [-1,1]) {
    // Fallen rocks, splinters and luminous flecks lead inward.
    for (let i=0;i<15;i++) {
      const size=.21+random()*.51;
      const x=side*(2.88+random()*2.31), z=random()*3.47-.86;
      spire(x,ground(x,z)-.39,z,size*1.32,size*.76,.38+size*1.25,random()<.5 ? rock : floor,false,-side*.16);
    }
    for (let i=0;i<14;i++) {
      const z=-.9+random()*6.8, x=side*(1.7+random()*.49);
      const r=.044+random()*.092;
      spire(x,ground(x,z)+.035,z,r,r*.45,r*.7,i%3 ? glow : accent,true);
    }
  }
  const decorate={glowroot:fungi,amber:sunstone,undertow:choir,blackice:ice};
  decorate[id](art,plan,ground,random);

  // Pick up a little light in the recess. The same glints wind around the
  // foot of the outcrop to lead players approaching from behind to the path.
  for (const side of [-1,1]) {
    for (let j=0;j<5;j++) {
      const x=side*(1.87-j*.18), z=.62-j*.53;
      const y=ground(x,z)+.06;
      spire(x,y-.14,z,.22,.04,.34+random()*.33,glow,true,side*.08);
      spire(x-side*.16,y-.11,z+.09,.13,0,.35,accent,true,-side*.12);
    }
    for (let j=0;j<12;j++) {
      const z=1.14-random()*2.7, x=side*(.28+random()*1.58);
      const y=.56+random()*2.28, r=.012+random()*.024;
      tri([x-r,y,z],[x+r,y,z],[x,y+r*2,z],j%2 ? glow : accent,true);
    }
    for (let j=0;j<8;j++) {
      const a=j*.2;
      const x=side*4.6*Math.cos(a),z=-3.31*Math.sin(a);
      const y=ground(x,z),r=.54+random()*.4,h=1+random()*1.49;
      spire(x,y-.75,z,r*1.34,r*.74,h,rock,false,-side*.18);
      spire(x-side*.18,y+h-.75,z,r*.76,r*.51,.21,cap);
      if (j%2) spire(x,y+h-.68,z,.19,0,.46,glow,true,side*.16);
    }
  }
}

// Glowroot Hollow. Caps grow from both the mossy lintel and the root banks.
function fungi({spire,tri}, {glow,accent}, ground, random) {
  function mushroom(x,y,z,r,hue) {
    const h=r*1.53;
    spire(x,y-.26,z,r*.33,r*.21,h+.26,0xffddab);
    spire(x,y+h-r*.32,z,r*.28,r,.32*r,glow,true);
    spire(x,y+h,z,r,r*.56,.49*r,hue,true);
    spire(x,y+h+r*.49,z,r*.56,.08*r,.11*r,hue,true);
    for (let i=0;i<5;i++) {
      const a=i*1.257;
      spire(x+Math.cos(a)*r*.62,y+h+r*.37,z+Math.sin(a)*r*.62,.106*r,.065*r,.12*r,0xfff9c7,true);
    }
  }
  for (const s of [-1,1]) {
    for (let i=0;i<4;i++) {
      const x=s*(3.33+i*.46), z=1.75-i*.38;
      spire(x,ground(x,z)-.8,z,1.02,.54,3.72-i*.48,0x493535,false,-s*.59);
      spire(x-s*.59,ground(x,z)+2.86-i*.48,z,.67,.42,.24,0x6ab339);
    }
    for (const [dx,z,r] of [[3.23,2.37,.91],[2.53,2.89,.49],[3.83,2.88,.39],[1.97,.44,.44],[1.45,-.56,.2]]) {
      const x=s*dx;
      mushroom(x,ground(x,z)+.11,z,r,r>.6 ? accent : glow);
    }
    // Drooping tendrils with pairs of leaves.
    for (let j=0;j<6;j++) {
      const x=s*(.7+j*.45), y=5.4-.2*j-.045*j*j, h=.52+random()*1.38;
      spire(x,y,2.19,.058,.02,-h,0x3b933c);
      for (let step=.15;step<h;step+=.26) {
        const d=step%.52<.26 ? .23 : -.23;
        tri([x,y-step,2.18],[x+d,y-step-.04,2.28],[x+.73*d,y-step-.29,2.21],0x8fcf47);
      }
    }
  }
  mushroom(-1.21,5.79,.47,.85,glow);
  mushroom(-2.22,5.1,.85,.59,accent);
  mushroom(2.62,4.69,.71,.47,glow);
}

// Amber Throat. Hot seams run through tiered basalt under a solar seal.
function sunstone({spire,tri,face}, {glow,accent,rock}, ground) {
  for (const s of [-1,1]) {
    for (let i=0;i<5;i++) {
      const x=s*(3.25+i*.42), z=2-i*.57;
      const h=3.57+Math.sin(i*1.63)*.8-i*.36;
      const foot=ground(x,z)-1;
      spire(x,foot,z,.78,.68,h-foot,rock);
      spire(x,h,z,.695,.695,.16,i%2 ? accent : glow,true);
      spire(x,h+.16,z,.71,.66,.52,0xb86036);
      spire(x,h+.68,z,.68,.59,.14,0xffba61);
    }
    for (let i=0;i<4;i++) {
      const x=s*(2.34+.22*i),z=.24+i*.51;
      spire(x,ground(x,z)-.31,z,.39,.15,1.14+i*.29,glow,true,s*.23);
    }
  }
  const center=[0,5.16,2.48];
  const point=(i,r,z)=>[Math.cos(i*Math.PI/6)*r,5.16+Math.sin(i*Math.PI/6)*r,z];
  for (let i=0;i<12;i++) {
    tri([0,5.16,2.21],point(i,.89,2.18),point(i+1,.89,2.18),rock);
    face(point(i,.89,2.18),point(i+1,.89,2.18),point(i+1,1.1,.96),point(i,1.1,.96),0xb86036);
    tri(center,point(i,.46,2.37),point(i+1,.46,2.37),i%2 ? glow : 0xffed81,true);
    face(point(i,.53,2.31),point(i+1,.53,2.31),point(i+1,.67,2.27),point(i,.67,2.27),0xffb338,true);
    tri(point(i-.4,.74,2.26),point(i+.4,.74,2.26),point(i,i%2 ? 1 : 1.36,2.21),i%2 ? accent : glow,true);
  }
}

// Drowned Choir. A bronze bell hangs between two salt-worn piers.
function choir({spire}, {glow,accent}, ground) {
  const brass=0xe99a45, patina=0x358886;
  for (const s of [-1,1]) {
    const x=s*3.54, z=1.69, y=ground(x,z);
    spire(x,y-.65,z,1.12,.94,1.53,0x647698);
    spire(x,y+.88,z,.75,.65,3.03,patina);
    spire(x,y+3.91,z,.9,1.04,.35,0x6a83a4);
    spire(x,y+4.26,z,1.08,.71,.38,0x405378);
    for (const h of [.71,1.12,3.63,4.18]) spire(x,y+h,z,h===4.18 ? 1.08 : .86,.88,.12,brass);
    for (let i=-1;i<=1;i++) {
      const dx=x+i*.34;
      spire(dx,y+1.33,z+.68,.068,.068,1.67-Math.abs(i)*.5,glow,true);
      spire(dx,y+4.62,z,.23,.14,.64-Math.abs(i)*.28,brass);
    }
  }
  spire(0,4.88,2.18,.132,.132,1.02,brass);
  spire(0,5.53,1.9,.79,.54,.59,patina);
  spire(0,5.47,1.9,.8,.8,.09,accent,true);
  spire(0,3.19,1.92,.19,.18,.32,accent,true);
  spire(0,3.51,1.92,.93,.55,.52,brass);
  spire(0,4.03,1.92,.55,.44,.92,0xc27636);
  spire(0,4.95,1.92,.44,.23,.27,brass);
  for (const [h,r] of [[3.53,.97],[3.79,.77],[4.76,.5]]) spire(0,h,1.92,r,r,.083,accent,true);
}

// Blackice Chasm. Split crystal blades catch different colours on each facet.
function ice({spire,tri,face}, {glow,accent}, ground, random) {
  function blade(x,y,z,r,h,lean) {
    const ring=(t,scale)=>Array.from({length:5},(_,i)=>{
      const a=i*Math.PI*.4;
      return [x+t*lean+Math.cos(a)*r*scale,y+h*t,z+Math.sin(a)*r*scale];
    });
    const foot=ring(0,1),top=ring(.73,.79),tip=[x+lean,y+h,z];
    for (let i=0;i<5;i++) {
      const j=(i+1)%5;
      face(foot[i],foot[j],top[j],top[i],[0x4c62ba,glow,0x709bff,0x4d54a3,glow][i],true);
      tri(top[i],top[j],tip,i%2 ? accent : 0xe3fbff,true);
    }
  }
  for (const s of [-1,1]) {
    for (const [dx,z,r,h,tilt] of [[3.23,1.95,.64,4.8,.57],[3.9,1.23,.77,3.74,1.14],
        [2.43,2.25,.46,2.66,.48],[3.65,2.56,.39,2.34,.8],[1.94,.24,.26,1.74,.33]]) {
      blade(dx*s,ground(dx*s,z)-.44,z,r,h,s*tilt);
    }
    blade(1.35*s,4.59,.39,.69,2.85,.78*s);
    for (let i=0;i<8;i++) {
      const x=.1+i*.32;
      spire(x*s,4.79-x*x*.25,1.83,.1+random()*.15,0,-.57-random()*.91,accent,true);
    }
  }
  blade(0,4.92,.41,.87,3.28,.14);
}
