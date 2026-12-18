import { caveSection } from "./caverns.js";

const tau=Math.PI*2;
const sides=[-1,1];

// Each row follows the exact collision cross section. Shape the roof and
// gallery walls outside that line so there is no invisible scenery to hit.
function shell(plan,art,random) {
  const {face,tri,spire}=art;
  const {rock,floor,glow,accent,biome,rooms}=plan;
  let previous;
  for (const [i,s] of plan.sections.entries()) {
    const {x,y,width:w,height:h}=s, d=i*2, z=-d;
    const room=rooms.find(r=>Math.abs(d-r.d)<=r.reach);
    const gallery=room?.kind==="gallery", rift=room?.kind==="rift";
    const terraced=room?.kind==="terrace", basin=room?.kind==="basin";
    const ridge=rift ? room.side*.42 : Math.sin(d*.16)*.17;
    const rim=rift ? .075 : .19;
    const roof=Math.max(9,h)+(rift ? 2.8 : random()*1.5);
    const banks=[];
    for (const side of sides) {
      const edge=x+side*w;
      const shelf=gallery ? .27 : (terraced ? 3 : 1.3)*(.5+random());
      const ledge=basin ? .6 : 1.1+random()*.7;
      const strip=Math.min(w*.43,basin ? 3.8+random() : .62+random()*1.86);
      const points=[
        [edge-side*strip,y,z], [edge,y,z],
        [edge+side*shelf,y+ledge,z],
        [edge+side*(terraced ? .28 : .42+random()*.45),y+ledge+(terraced ? .32 : 1),z],
        [edge+side*shelf,y+Math.max(4.2,h*(gallery ? .81 : .52)),z],
        [x+side*w*(gallery ? .95 : rift ? .73 : .62+random()*.21),y+Math.max(8.6,h*(rift ? .74 : .9)),z],
        [x+w*(ridge+side*rim),y+roof,z]
      ];
      banks.push(points);
      if (previous) {
        const last=previous[side===1 ? 1 : 0];
        for (let j=1;j<points.length;j++) {
          const water=j===1 && (basin || biome==="swamp");
          const hue=water ? 0x236383 : j===3 || (j===5 && terraced) ? floor : rock;
          face(last[j-1],last[j],points[j],points[j-1],hue,water || j===2 || j===4);
        }
        if (d>=6 && !terraced && (room || Math.sin(d*.22+side*2)>.56)) {
          edgeDetail(plan,art,last[1],points[1],side,d,random);
        }
        // Broken veins are flush with the wall and follow every bend.
        if ((rift || random()<.18) && !gallery) {
          const vein=(bank,t)=>bank[2].map((v,k)=>v+(bank[3][k]-v)*t-(k===0 ? side*.04 : 0));
          const thick=.15+random()*.32;
          face(vein(last,.22),vein(last,.44),vein(points,.22+thick),vein(points,.22),glow,true);
        }
      }
      // Clusters leave open stretches of exposed stone in the passes.
      if (d<8 || random()>.23) continue;
      const size=.5+random()*.83;
      const hue=random()<.72 ? glow : accent;
      const count=biome==="briar" ? 1+Math.floor(random()*3) : 3;
      for (let j=0;j<count;j++) {
        const t=size*(1-j*.24), zz=z+.62*(j-1);
        const bank=caveSection(plan,-zz);
        // Sample the outer edge of the footprint too. On a hairpin it
        // can shift more than a metre across a single mushroom cap.
        const outer=at=>{
          const s=caveSection(plan,at);
          return side*s.x+s.width;
        };
        const xx=side*(Math.max(outer(-zz-.45),outer(-zz+.45),side*bank.x+bank.width)+.39);
        const base=bank.y;
        if (biome==="briar") {
          spire(xx,base-.35,zz,.19*t,.14*t,t+.35,0xb68eb2);
          spire(xx,base+t,zz,.73*t,.42*t,.2*t,hue,true,-side*.18,.41);
          spire(xx,base+1.2*t,zz,.72*t,.11,.43*t,0x975987,false,0,.41);
        } else if (biome==="desert" || biome==="meadow") {
          const top=base+t*3.4;
          spire(xx,base-.36,zz,.67,.5,top-base+.36,rock,false,0,.64);
          spire(xx,top,zz,.5,.5,.14,hue,true,0,.64);
          spire(xx,top+.14,zz,.5,.43,t*.7,floor,false,0,.64);
        } else {
          spire(xx,base-.42,zz,.41,.18,2.8*t,biome==="swamp" ? 0x388792 : floor,false,-side*.31);
          spire(xx-side*.31,base+2.8*t-.42,zz,.18,0,.84*t,hue,true,-side*.19);
        }
      }
    }
    const [left,right]=banks;
    if (previous) {
      face(previous[0][0],previous[1][0],right[0],left[0],floor);
      face(previous[0].at(-1),previous[1].at(-1),right.at(-1),left.at(-1),rift ? glow : rock,rift);
    }
    if (!i || i===plan.sections.length-1) {
      const loop=left.concat(right.slice().reverse());
      for (let n=0;n<loop.length;n++) tri(loop[n],loop[(n+1)%loop.length],[x,y+h*.5,z],rock);
    }
    previous=banks;
    // Loose gravel, chips of ore and occasional fallen petals. Leave the
    // intervening ridge untouched wherever the two paths fork.
    for (let j=0;j<3;j++) {
      const at=Math.min(plan.length,d+random()*2);
      const band=caveSection(plan,at);
      const px=band.x+(random()<.5 ? -1 : 1)*band.width*(.32+.63*random());
      if (band.leftRock!=null && px>=band.leftRock && px<=band.rightRock) continue;
      const r=.046+random()*.21, lit=random()<.08;
      spire(px,band.y-.032,-at,r,r*.34,.06+.31*r,lit ? glow : rock,lit,.06,1.45);
    }
  }
}


// Work inside one two-metre wall segment at a time. Each frieze stays
// flush to the sampled bank, including the outside of a hairpin turn.
function edgeDetail(plan,{face,tri},start,end,side,d,random) {
  const {glow,accent,motif,biome}=plan;
  const point=(u,h,depth=.21)=>[
    start[0]+(end[0]-start[0])*u-side*depth,
    start[1]+(end[1]-start[1])*u+h,start[2]-2*u
  ];
  const strip=(u,v,a,b,hue,depth=.21)=>{
    face(point(u,a,depth),point(v,a,depth),point(v,b,depth),point(u,b,depth),hue,true);
  };
  const wave=t=>.5+.5*Math.cos(.24*t+side*2.5+Math.sin(.15*t));
  const left=wave(d-2), right=wave(d);
  // Low inlays catch the light across the slope without competing with
  // the bright combat circles. Stop well short of the walkable centre.
  if (left>.46 && random()<.6 && plan.sections[d/2].leftRock==null && plan.sections[d/2-1].leftRock==null) {
    const reach=Math.min(plan.sections[d/2].width,plan.sections[d/2-1].width)*(.38+random()*.34);
    const tint=biome==="swamp" ? 0x41bca9 : glow;
    const low=point(.38,.027,.36), mid=point(.24,.027,reach*.61), tip=point(.49,.027,reach);
    tri(low,mid,point(.57,.027,.42),tint,true);
    tri(mid,point(.37,.027,reach*.52),tip,tint,true);
  }
  if (motif==="coin") {
    // Recessed treasury doors, studded brass panels and patinated trim.
    if (left<.29 || random()<.28) return;
    const high=1.9+3.4*left+random()*.45;
    strip(.02,.98,.04,high,0x294e5c);
    strip(.04,.96,.25,.46,glow,.24);
    strip(.03,.09,.48,high,0xc89042,.27);
    strip(.91,.97,.48,high,0xc89042,.27);
    strip(.09,.91,high-.23,high,0xe3a952,.27);
    if (left>.46 && random()>.18) {
      const p=(u,h)=>point(u,high*.53+h,.3);
      face(p(.16,0),p(.5,1.02),p(.84,0),p(.5,-1.02),glow,true);
      tri(p(.16,0),p(.5,1.02),point(.5,high*.53,.57),accent,true);
      tri(p(.84,0),p(.5,-1.02),point(.5,high*.53,.57),accent,true);
    }
  } else if (biome==="briar") {
    // A root mat along the banks, with orchid petals opening over it.
    const high=.45+left*1.4;
    face(point(0,0),point(1,0),point(1,.45+right*1.4),point(0,high),0x426049,true);
    if (left<.36 || random()<.33) return;
    const scale=.52+random()*.48, tilt=random(), centreHeight=high*.65+random()*1.4;
    const centre=point(.5,centreHeight,.56);
    const petal=a=>point(.5+.47*scale*Math.cos(a),centreHeight+1.46*scale*Math.sin(a),.25);
    for (let j=0;j<6;j++) {
      const a=j*tau/6+tilt;
      tri(petal(a-.41),petal(a+.41),centre,j%3 ? glow : accent,true);
    }
    for (let j=0;j<4;j++) {
      const u=random();
      strip(u,u+.014,high+random()*3,8,0x66833a,.16);
    }
  } else if (biome==="desert") {
    // Branches of cooling glass thinning into long incandescent runs.
    const high=.25+3*left**3;
    face(point(0,.12),point(1,.12),point(1,.25+3*right**3),point(0,high),0xdc4521,true);
    if (left>.74) {
      const h=4+random()*5;
      strip(.18,.73,.1,h,glow,.24);
      strip(.27,.41,.06,h*.94,accent,.27);
      strip(.78,.86,0,h*.6,glow,.23);
    }
  } else if (biome==="swamp") {
    // Bands of luminous surf wrapping around the walls, below hanging
    // strips of sailcloth. The two edges crest at different times.
    for (let i=0;i<3;i++) {
      const a=.12+i*.31+.52*left, b=.12+i*.31+.52*right;
      face(point(0,a),point(1,b),point(1,b+.14),point(0,a+.14),i===2 ? glow : 0x38949c,true);
    }
    if (left>.67) {
      const low=1.75+random()*2;
      face(point(.06,7.8),point(.94,7.8),point(.91,low+.67),point(.09,low),0x326b82,true);
      tri(point(.06,low,.3),point(.94,low+.72,.3),point(.73,low-.6,.31),accent,true);
    }
  } else {
    // Tall crystal fans. The bright fracture sits above a shaded facet.
    const high=.4+left*(3+random()*4);
    const tip=point(.5,high,.35), knee=point(.46,high*.39,.54);
    tri(point(0,.04),knee,tip,0x7454b6,true);
    tri(knee,point(1,.04),tip,0x4a7aaa,true);
    tri(point(.27,high*.52,.49),tip,knee,left>.72 ? accent : glow,true);
  }
}

// A beam in the transverse plane. The same extrusion makes square
// lintels, slanted ship ribs, and the sides of gem settings.
function beams({face}) {
  return (a,b,z,r,depth,hue,lit=false)=>{
    const dx=b[0]-a[0], dy=b[1]-a[1], scale=r/Math.hypot(dx,dy);
    const corner=(p,side,back)=>[p[0]-dy*scale*side,p[1]+dx*scale*side,z+depth*back];
    const ends=[a,b].map(p=>[corner(p,1,1),corner(p,1,-1),corner(p,-1,-1),corner(p,-1,1)]);
    for (let i=0;i<4;i++) {
      const j=(i+1)%4;
      face(ends[0][i],ends[0][j],ends[1][j],ends[1][i],hue,lit);
    }
    for (const end of ends) face(...end,hue,lit);
  };
}

function landmark(plan,{spire,face},beam,room,random) {
  const {rock,floor,glow,accent,motif,biome}=plan;
  const {kind,d,side}=room;
  const {x,y,width:w,height:h}=caveSection(plan,d);
  const z=-d;
  const court=kind==="court";
  const top=y+h+3;
  const span=w+2;
  const bronze=0xb47b39, timber=0x70433c;
  if (kind==="entry" || kind==="split") return;

  if (kind==="gallery") {
    // A disused haulage trestle disappearing into both walls.
    const deck=y+9.65;
    for (const sign of sides) {
      const end=x+sign*span;
      beam([end,deck-1.7],[x+sign*w*.6,deck],z,.47,.8,timber);
      for (let i=0;i<4;i++) {
        const u=x+sign*w*(i+.5)/4;
        beam([u,deck],[u,deck+1.9],z+1,.11,.11,bronze);
      }
    }
    beam([x-span,deck],[x+span,deck],z,.57,1.6,timber);
    beam([x-span,deck+1.9],[x+span,deck+1.9],z+1,.14,.14,bronze);
    beam([x-span,deck-.25],[x+span,deck-.25],z+1.62,.062,.03,glow,true);
  } else if (kind==="terrace" || kind==="basin") {
    // Shelves rise out of one bank. Their lit lips step up (or down)
    // with the rock beds, framing the open side of the room.
    const length=Math.floor(room.reach*.72);
    const start=2*Math.round((d-length)/2);
    let previous;
    for (let j=0;j<=length;j++) {
      const at=start+2*j;
      const s=caveSection(plan,at), edge=s.x+side*s.width;
      const high=s.y+(kind==="terrace" ? 1.2+6*j/length : 1.15+.2*Math.abs(j-length*.5));
      const row=[
        [edge,s.y,-at], [edge-side*.28,high,-at],
        [edge-side*.36,high+.13,-at], [edge-side*.26,high+.46,-at],
        [edge+side*2,high+.46,-at]
      ];
      if (previous) {
        for (let i=0;i<4;i++) {
          const hue=i===1 ? accent : i===3 ? floor : rock;
          face(previous[i],row[i],row[i+1],previous[i+1],hue,i===1);
        }
      }
      if (!j || j===length) face(row[0],row[3],row[4],[edge+side*2,s.y,-at],rock);
      previous=row;
    }
  } else if (kind==="rift" || (kind==="grotto" && motif!=="bloom")) {
    // Asymmetrical geode overhangs and a second seam across the roof.
    for (let i=0;i<18;i++) {
      const u=(random()-.5)*1.34;
      const at=d+(random()-.5)*room.reach;
      const s=caveSection(plan,at), dx=side*s.width*u;
      const low=s.y+8.9+random()*Math.max(1,s.height*.47-4);
      const tall=s.y+s.height+2-low;
      const r=.52+random()*1.58;
      spire(s.x+dx,s.y+s.height+2,-at,r,r*.48,-tall*.68,rock,false,-dx*.18);
      spire(s.x+dx*.82,low+tall*.32,-at,r*.48,0,-tall*.32,i%3 ? floor : glow,i%3===0,-dx*.1);
    }
  }

  // Give the vaults and final courts a distinct silhouette from the ramp.
  const firstGrove=motif==="bloom" && room===plan.rooms[1];
  if (!court && kind!=="vault" && !firstGrove) return;
  const cy=y+Math.max(12.7,Math.min(14.9,h*.64));
  const radius=Math.min((cy-y-8.45)/1.24,w*.38,court ? 5.2 : 3.8);
  if (motif==="coin" || motif==="star") {
    const mint=motif==="coin";
    const ring=(r,squash,angle,thick,color,lit)=>{
      const point=a=>{
        const dx=r*Math.cos(a), dy=r*squash*Math.sin(a);
        return [x+dx*Math.cos(angle)-dy*Math.sin(angle),cy+dy*Math.cos(angle)+dx*Math.sin(angle)];
      };
      for (let j=0;j<24;j++) {
        const a=j*tau/24;
        beam(point(a),point(a+tau/24),z,thick,thick*1.4,color,lit);
      }
    };
    if (mint) {
      for (const sign of sides) {
        spire(x+sign*radius*.7,top,z,.09,.09,cy+radius*.68-top,bronze);
      }
      ring(radius,1,0,.39,bronze,false);
      ring(radius*.86,1,0,.09,glow,true);
      for (let j=0;j<12;j++) {
        const a=j*tau/12;
        const point=r=>[x+radius*r*Math.cos(a),cy+radius*r*Math.sin(a)];
        beam(point(1),point(1.24),z,.29,.44,bronze);
        if (j%2===0) beam(point(0),point(.91),z,.18,.32,bronze);
      }
    } else {
      ring(radius,1,0,.1,glow,true);
      for (const sign of sides) ring(radius*1.17,.36,sign*.67,.09,accent,true);
    }
    for (const sign of sides) spire(x,cy,z,radius*.32,0,sign*radius*.67,mint ? accent : glow,true);
  } else if (biome==="briar") {
    for (const sign of sides) {
      // Two interlacing boughs with fruit hanging in clusters.
      const start=[x+sign*span,y+8.7], elbow=[x+sign*w*.58,cy+1];
      beam(start,elbow,z,.92,.85,0x693e53);
      beam(elbow,[x-sign*w*.37,cy+radius],z,.52,.52,0x693e53);
      for (let j=0;j<6;j++) {
        const px=x+sign*w*(.09+j*.105), drop=cy-1+random()*2;
        const size=.41+random()*.69;
        spire(px,drop,z,.067,.1,cy+radius-drop,0x598752);
        spire(px,drop,z,.13,size,-size*.84,accent,true);
        spire(px,drop-size*.84,z,size,0,-size*1.3,glow,true);
      }
    }
  } else if (biome==="desert") {
    // Open furnace throat with a white-hot molten glass core.
    const lip=y+9.45;
    spire(x,top,z,span*.64,3.8,lip-top,rock);
    spire(x,lip,z,4,4.32,.85,bronze);
    spire(x,lip,z,3.58,2.15,-.82,glow,true);
    spire(x,lip-.82,z,2.15,.84,-.58,accent,true);
    for (let i=0;i<18;i++) {
      const a=i*tau/18, px=x+Math.cos(a)*4, pz=z+Math.sin(a)*4;
      spire(px,lip+.85,pz,.16,.25,top-lip,glow,true,Math.cos(a)*(span*.64-4));
    }
  } else {
    // The ribs of a wreck hang keel-down over the water.
    for (let j=-3;j<=3;j++) {
      const width=w*(1-.047*j*j);
      const zz=z+j*2, keel=y+8.95+.26*j*j;
      for (const sign of sides) {
        const knee=[x+sign*width*.77,keel+2.8];
        beam([x,keel],knee,zz,.41,.36,timber);
        beam(knee,[x+sign*width,top+2],zz,.32,.35,timber);
      }
      spire(x,keel-.53,zz,.31,.42,.91,j%2 ? bronze : glow,j%2===0);
      if (j<3) {
        const next=y+8.95+.26*(j+1)**2;
        for (const sign of sides) {
          face([x,keel,zz],[x+sign*width*.77,keel+2.8,zz],
            [x+sign*w*(1-.047*(j+1)**2)*.77,next+2.8,zz+2],[x,next,zz+2],0x493542);
        }
      }
    }
  }
}


// The back wall is visible straight ahead during the fight, below the
// overhanging landmark. Keep these reliefs within the stone at the map edge.
function courtWall(plan,{tri,spire},beam,random) {
  const {motif,glow,accent,floor,length}=plan;
  const {x,y,width:w,height:h}=plan.sections.at(-1);
  const z=.18-length, high=Math.min(10,h*.72);
  for (const sign of sides) {
    const u=x+sign*w*.54;
    if (motif==="coin") {
      // Inlaid brass shutters and stacked bullion in the old vault.
      for (let i=0;i<6;i++) {
        const px=u+sign*(i-2.5)*.84;
        const top=y+high-i*.62;
        beam([px,y],[px,top],z,.4,.18,0x976037);
        beam([px-.39,top],[px+.39,top],z,.08,.2,glow,true);
        for (let j=0;j<3;j++) {
          const py=y+1.03+j*.89;
          beam([px-.36,py],[px+.36,py],z+.17,.34,.11,j===i%4 ? accent : 0xcc903a,j===i%4);
        }
      }
    } else if (motif==="bloom") {
      // Petal fans on vines climbing the orchard wall.
      const centre=[u,y+high*.56];
      beam([u-sign*2,y],centre,z,.25,.21,0x668542);
      for (let j=0;j<9;j++) {
        const tip=a=>[u+Math.cos(a)*2.65,centre[1]+Math.sin(a)*3.6,z];
        const a=j*tau/9;
        tri(tip(a-.21),tip(a+.21),[...centre,z+.42],j%3 ? glow : accent,true);
      }
    } else if (motif==="kiln") {
      // Glowing glass runs down the channels behind the forge.
      for (let i=-3;i<=3;i++) {
        const px=u+i*.73;
        beam([px,y],[px,y+high-Math.abs(i)*1.4],z,.34,.16,floor);
        beam([px,y],[px,y+high-Math.abs(i)*1.4],z+.17,.16,.04,i ? glow : accent,true);
      }
    } else if (motif==="tide") {
      // Anchors and chain under the keel.
      for (let i=0;i<h-high;i++) spire(u,y+high+i,z,.24,.24,.92,0xae8455,false,0,.5);
      beam([u,y+1.5],[u,y+high],z,.21,.17,0x5a9b98);
      beam([u-1.8,y+high-.9],[u+1.8,y+high-.9],z,.21,.18,accent,true);
      for (const s of sides) {
        beam([u,y+1.5],[u+s*2.5,y+3.4],z,.28,.17,0x5a9b98);
        tri([u+s*1.34,y+3.1,z],[u+s*2.6,y+2.9,z],[u+s*2.72,y+4.42,z],glow,true);
      }
    } else {
      // A star chart, cut into the basalt in two halves.
      let previous;
      for (let i=0;i<8;i++) {
        const p=[u+sign*w*(i-3.5)*.085,y+2+random()*(high-2)];
        if (previous) beam(previous,p,z,.048,.06,glow,true);
        const size=.18+random()*.27;
        for (const s of sides) spire(...p,z,size,0,s*size*1.8,accent,true,0,.46);
        previous=p;
      }
    }
  }
}

export function carveScenery(plan,art,random) {
  shell(plan,art,random);
  const beam=beams(art);
  for (const room of plan.rooms) landmark(plan,art,beam,room,random);
  if (plan.raid) courtWall(plan,art,beam,random);
}
