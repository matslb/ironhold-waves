import { buildStaticWorldBatches } from "./staticWorldBatch.js";

const tau = 2 * Math.PI;
const themes = {
  tide: {
    stone: 0x4e7487, edge: 0xa2cbd1, ink: 0x1c344e, enamel: 0x168080, glow: 0x77f9d9,
    tile: "#516879", joint: "#162d43", inlay: "#36bca9", field: "#16475c"
  },
  sun: {
    stone: 0xc76539, edge: 0xf6b05b, ink: 0x652d38, enamel: 0xb1282c, glow: 0xffb332,
    tile: "#b76f51", joint: "#5a303c", inlay: "#f8cf75", field: "#992e2a"
  },
  frost: {
    stone: 0x63759c, edge: 0xcadcf9, ink: 0x2c3050, enamel: 0x2966a8, glow: 0x72efff,
    tile: "#7e90ad", joint: "#303453", inlay: "#92ffff", field: "#303976"
  }
};

// One continuous floor print, including recesses and the shadows at each
// wall. The thresholds echo the enamel set into the lintels.
function paving(THREE, plan) {
  const { width, depth, theme } = plan;
  const t = themes[theme];
  const paper = document.createElement("canvas");
  paper.width = paper.height = 1024;
  const g = paper.getContext("2d");
  g.scale(paper.width / width, paper.height / depth);
  g.translate(width / 2, depth);
  const brass = "#e6ab5c";
  function polygon(colour, ...points) {
    g.fillStyle = colour;
    g.beginPath();
    for (const [x,z] of points) g.lineTo(x,z);
    g.closePath();
    g.fill();
  }
  function ring(r, weight, colour) {
    g.beginPath();
    g.lineWidth = weight;
    g.strokeStyle = colour;
    g.arc(0, 0, r, 0, tau);
    g.stroke();
  }
  g.fillStyle = t.joint;
  g.fillRect(-width / 2, -depth, width, depth);
  for (let row = 0; row < depth; row++) {
    for (let i = -1; i < width / 1.5; i++) {
      const x = i * 1.5 + (row % 2) * .75 - width / 2;
      const z = row - depth;
      g.fillStyle = t.tile;
      g.fillRect(x, z, 1.462, .962);
      g.fillStyle = "rgba(5, 12, 38, " + (.09 + .08 * Math.sin(row * 93 + i * 13)) + ")";
      g.fillRect(x, z, 1.462, .962);
      g.fillStyle = "#fff7dc42";
      g.fillRect(x, z, 1.462, .043);
    }
  }

  for (const {x,z,w,d} of plan.walls) {
    g.save();
    g.translate(x,z);
    if (w < d) g.rotate(Math.PI / 2);
    const l = Math.max(w,d), inset = Math.min(w,d) / 2;
    g.translate(-l/2,0);
    for (const side of [-1,1]) {
      g.save();
      g.scale(1,side);
      g.translate(0,inset);
      const tide = theme === "tide";
      for (const [colour,r] of [["#0d132335",1.15],["#0b10174e",.78],[t.joint,.56],[brass,.47],[t.field,.412]]) {
        g.fillStyle = colour;
        g.fillRect(0,0,l,r);
      }
      for (let i = .3; i < l; i += .42) {
        if (tide) {
          // Light breaking across the grated drains.
          g.fillStyle = i % 1 < .3 ? t.inlay : "#168ea1";
          g.fillRect(i - .24,.05,.29,.17);
          g.fillStyle = t.joint;
          g.fillRect(i,0,.08,.45);
        } else {
          polygon(t.inlay, [i-.15,.03],[i,.32],[i+.15,.03]);
        }
      }
      g.restore();
    }
    g.restore();
  }
  for (const {x,z,width: span,acrossX} of plan.arches) {
    g.save();
    g.translate(x,z);
    if (!acrossX) g.rotate(x > 0 ? -Math.PI / 2 : Math.PI / 2);
    g.fillStyle = t.field;
    g.fillRect(-span/2,-.54,span,1.08);
    for (const side of [-1,1]) {
      g.fillStyle = brass;
      g.fillRect(-span/2,side*.46-.04,span,.08);
    }
    for (let i = -1; i < 2; i++) polygon(i ? brass : t.inlay,
      [i-.43,0],[i,-.32],[i+.43,0],[i,.32]);
    g.restore();
  }
  function seal({x,z}, radius) {
    g.save();
    g.translate(x,z);
    g.scale(radius,radius);
    ring(.5,1,t.joint);
    ring(.86,.18,t.field);
    ring(.965,.032,brass);
    ring(.75,.026,brass);
    const rays = theme === "frost" ? 6 : theme === "sun" ? 12 : 8;
    for (let i=0; i<rays; i++) {
      g.rotate(tau/rays);
      polygon(t.inlay, [0,-.986],[.062,-.865],[0,-.77],[-.062,-.865]);
      polygon(t.field, [0,-.73],[.22,-.22],[0,-.32],[-.22,-.22]);
      polygon(i % 2 ? brass : t.inlay, [0,-.73],[0,-.32],[-.22,-.22]);
    }
    ring(.29,.045,brass);
    g.restore();
  }
  seal(plan.altar,2.7);
  for (const rune of plan.runes) seal(rune,1.77);
  seal(plan.chest,1.66);
  const map = new THREE.CanvasTexture(paper);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(width,depth),
    new THREE.MeshStandardMaterial({ map, roughness: .87 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0,.018,-depth / 2);
  floor.receiveShadow = true;
  return floor;
}

export function buildDelve({ THREE, materials, box, cylinder, cone, group, plan }) {
  const {theme,width,depth} = plan;
  const tide = theme === "tide", sun = theme === "sun", frost = theme === "frost";
  const t = themes[theme];
  const floor = paving(THREE, plan);
  const stone = new THREE.MeshStandardMaterial({ color: t.stone, map: materials.stone.map, roughness: .89 });
  const ink = new THREE.MeshStandardMaterial({ color: t.ink, map: materials.darkStone.map });
  const edge = new THREE.MeshStandardMaterial({ color: t.edge, flatShading: true });
  const enamel = new THREE.MeshStandardMaterial({ color: t.enamel, flatShading: true });
  const brass = new THREE.MeshStandardMaterial({ color: 0xeca349, emissive: 0x482519, flatShading: true });
  const light = new THREE.MeshBasicMaterial({ color: t.glow });
  const glint = new THREE.MeshBasicMaterial({ color: 0xffe8a0 });
  group.add(floor);

  // Fan the narrow approach out to the full arch on the level apron.
  // The road ends under the last course of flags.
  for (let row = 0; row < 4; row++) {
    const span = 5.9 - .78 * row, count = 5 - Math.floor((row+1)/2);
    const w = span / count;
    for (let i = 0; i < count; i++) {
      const x = (i - (count-1)/2) * w;
      group.add(box(w-.035,.12,.785,stone,x,-.03,.41+row*.82));
    }
    for (const side of [-1,1]) {
      group.add(box(.15,.13,.76,row === 0 ? brass : edge,side*(span/2-.12),-.026,.41+row*.82));
    }
  }

  function at(parent, x, y, z, turn = 0) {
    const piece = new THREE.Group();
    piece.position.set(x,y,z);
    piece.rotation.y = turn;
    parent.add(piece);
    return piece;
  }
  function disc(parent, x,y,z, r,d, mat, n = 12) {
    const piece = cylinder(r,r,d,n,mat,x,y,z);
    piece.rotation.x = Math.PI / 2;
    parent.add(piece);
    return piece;
  }
  function beam(parent, x,y, a,b, z, w, d, mat) {
    const bar = box(Math.hypot(a-x,b-y),w,d,mat,(x+a)/2,(y+b)/2,z);
    bar.rotation.z = Math.atan2(b-y,a-x);
    parent.add(bar);
  }
  function bell(parent,x,y,z) {
    parent.add(cylinder(.25,.46,.62,10,brass,x,y,z),
      cylinder(.44,.61,.16,10,brass,x,y-.37,z),
      cylinder(.12,.09,.30,8,glint,x,y-.48,z),
      cylinder(.066,.09,.44,8,ink,x,y+.51,z));
  }

  // The long walls are broken into blind bays. Their capitals carry the
  // vault, while the working parts and frost stay above the walkable space.
  const ceiling = 6.5;
  for (const {x,z,w,d} of plan.walls) {
    const wall = at(group,x,0,z,w < d ? Math.PI/2 : 0);
    const length = Math.max(w,d), thickness = Math.min(w,d);
    const count = Math.ceil(length / 6.4), span = length / count;
    const lip = w < d ? .025 : 0;
    wall.add(box(length,.87,thickness+.12+lip,ink,0,.07,0),
      box(length,.12,thickness+.15+lip,edge,0,.53,0),
      box(length,.64,thickness+.08+lip,ink,0,4.93,0),
      box(length,.66,thickness+.21+lip,edge,0,ceiling-.29,0));
    for (let i=0; i<count; i++) {
      const u = (i+.5)*span - length/2;
      wall.add(box(span,ceiling,thickness,stone,u,ceiling/2,0));
      if (span < 2) continue;
      if (tide) {
        const pipe = cylinder(.19,.19,span,8,brass,u,4.89,0);
        pipe.rotation.z = Math.PI/2;
        pipe.scale.z = (thickness+.28) / .38;
        wall.add(pipe,box(.54,6.1,thickness+.26,ink,u,3.10,0),
          box(.21,4.22,thickness+.3,enamel,u,2.67,0),
          box(.059,2.34,thickness+.32,light,u,2.88,0),
          box(.78,.27,thickness+.34,brass,u,4.54,0));
      } else if (sun && i%2) {
        wall.add(box(.68,5.04,thickness+.14,edge,u,2.72,0),
          box(.41,4.73,thickness+.17,ink,u,2.61,0),
          box(1.12,.32,thickness+.22,brass,u,4.7,0));
      } else if (sun) {
        const cloth = box(1.1,1.1,thickness+.075,enamel,u,1.99,0);
        cloth.rotation.z = Math.PI/4;
        wall.add(cloth,box(1.56,2.7,thickness+.08,enamel,u,3.34,0),
          box(1.97,.12,thickness+.18,brass,u,4.56,0),
          box(.092,1.77,thickness+.105,brass,u,3.56,0));
        disc(wall,u,2.56,0,.47,thickness+.12,brass);
        disc(wall,u,2.56,0,.26,thickness+.15,ink);
      } else if (i%2) {
        wall.add(box(.34,5.14,thickness+.08,enamel,u,2.59,0));
        for (let j=-2; j<=2; j++) {
          const tooth = cone(.32,1.7-.41*Math.abs(j),5,edge,u+j*.44,4.38,0);
          tooth.rotation.z = Math.PI;
          tooth.scale.z = (thickness+1.15)/.64;
          wall.add(tooth);
        }
      } else {
        wall.add(box(.84,6.4,thickness+.1,ink,u,3.21,0));
        for (const side of [-1,1]) {
          beam(wall,u,2.82,u+side*span*.39,4.82,0,.32,thickness+.15,edge);
          const tooth = cone(.32,1.27 + side*.38,5,edge,u+side*.58,4.15,0);
          tooth.rotation.z = Math.PI;
          tooth.scale.z = (thickness+.7)/.64;
          wall.add(tooth);
        }
        const shard = box(.55,.55,thickness+.22,light,u,2.75,0);
        shard.rotation.z = Math.PI/4;
        wall.add(shard);
      }
    }
  }

  // Parallel roofs with a clerestory down each ridge. The temple has
  // terraces, the waterworks barrel vaults, the shrine steep snow lines.
  const bay = width / 3;
  for (const centre of [-bay,0,bay]) {
    const crown = at(group,centre,ceiling,-depth/2);
    const half = bay/2, rise = frost ? 4 : tide ? 2.8 : 1.65;
    const profile = sun
      ? [[0,0],[half*.36,0],[half*.36,.65],[half*.65,.65],[half*.65,rise]]
      : tide ? [[0,0],[half*.26,rise*.67],[half*.55,rise*.93],[half*.78,rise]]
      : [[0,0],[half*.82,rise]];
    const rail = half-profile.at(-1)[0];
    for (const side of [-1,1]) {
      for (let j=1; j<profile.length; j++) {
        const [x,y] = profile[j-1], [a,b] = profile[j];
        const u = (x-half)*side, v = (a-half)*side;
        beam(crown,u,y,v,b,0,.49,depth+.65,frost ? edge : sun ? stone : ink);
        for (const end of [-1,1]) {
          beam(crown,u,y,v,b,end*(depth/2+.35),.59,.31,sun ? brass : frost ? ink : edge);
        }
      }
      crown.add(box(.45,.6,depth+.9,brass,rail*side,rise,0));
    }
    for (let i=0; i<=6; i++) {
      const z = depth * (i/6-.5);
      crown.add(box(bay,.49,.52,ink,0,-.21,z),
        box(rail*2,.235,.25,ink,0,rise-.16,z));
      if (i===0 || i===6) {
        // Louvered gable vents at both ends.
        for (let k=1;k<5;k++) {
          const fraction = sun ? (k < 2 ? .7 : .36) : frost ? 1-k*.16 : 1-k*.09;
          crown.add(box(bay*fraction,.24,.35,stone,0,rise*k/5,z));
        }
      }
    }
  }

  // End posts give each building a different profile from the hillside.
  for (const x of [-width/2,width/2]) {
    for (const z of [0,-depth]) {
      const tower = at(group,x*.98,0,z ? z+.36 : -.36);
      if (sun) {
        tower.add(box(1.62,7.31,1.62,edge,0,3.42,0),box(1.8,.26,1.8,ink,0,7.22,0));
        const finial = cone(1.34,1.87,4,brass,0,8.26,0);
        finial.rotation.y = Math.PI/4;
        tower.add(finial);
      } else if (frost) {
        for (let i=0;i<4;i++) {
          const h = [11.71,8.32,10.14,7.56][i];
          tower.add(cone(1,h,5,i%2 ? stone : edge,-Math.sign(x)*i*.6,h/2,0));
        }
      } else {
        tower.add(cylinder(.79,1.06,7.65,10,stone,0,3.68,0),
          cylinder(.97,.94,.28,10,brass,0,7.56,0),
          cone(1.17,2.42,10,enamel,0,8.89,0));
      }
    }
  }

  function arch({x,z,acrossX,width: span}) {
    const frame = at(group,x,0,z,acrossX ? 0 : -Math.PI / 2);
    frame.add(box(span,.93,1,stone,0,6.02,0), box(span+.32,.29,1.26,edge,0,5.61,0));
    for (const side of [-1,1]) {
      const u = side*(span/2+.36);
      frame.add(box(.92,5.61,1.51,ink,u,2.8,0),
        box(.84,3.42,1.57,edge,u,2.26,0),
        box(.66,3.36,1.61,enamel,u,2.24,0),
        box(.93,.31,1.69,brass,u,4.05,0),
        box(1.0,.69,1.68,stone,u,.34,0));
      if (sun) {
        frame.add(box(1.96,.59,1.35,stone,u-side*.59,4.5,0),
          box(2.62,.73,1.46,edge,u-side*.79,5.05,0));
      } else {
        const leg = side*(span/2+.20);
        beam(frame,leg,4,leg*.68,4.98,0,.56,1.42,stone);
        beam(frame,leg*.68,4.98,0,5.54,0,.55,1.42,edge);
      }
      frame.add(box(.11,2.47,1.64,light,u,2.43,0));
    }
    if (tide) bell(frame,0,4.84,0);
    else if (sun) disc(frame,0,5.4,0,.54,1.54,light);
    else {
      const crystal = box(.78,.78,1.57,light,0,5.36,0);
      crystal.rotation.z = Math.PI/4;
      frame.add(crystal);
    }
    return frame;
  }

  let wheel;
  for (const opening of plan.arches) {
    const archway = arch(opening);
    if (opening.z !== 0 || opening.x !== 0) continue;
    const reach = opening.width / 2;
    // A distinct skyline visible from the road.
    for (const side of [-1,1]) {
      const pylon = at(archway,(reach+1.46)*side,0,0);
      if (sun) {
        pylon.add(box(2.08,7.12,1.45,stone,0,3.51,0),
          box(2.41,.63,1.67,edge,0,7.15,0),
          box(1.63,.51,1.28,ink,0,7.51,0),
          box(.97,5.81,1.51,enamel,0,4.23,0));
        const shaft = cylinder(.55,1.07,4.78,4,edge,0,9.51,0);
        const cap = cone(.57,1.22,4,brass,0,12.49,0);
        shaft.rotation.y = cap.rotation.y = Math.PI/4;
        pylon.add(shaft,cap);
        disc(pylon,0,4.95,.77,.68,.24,brass);
        disc(pylon,0,4.95,.91,.51,.094,light);
      } else if (tide) {
        pylon.add(cylinder(.92,1,7.52,10,stone,0,3.56,0),
          cylinder(1.14,1.14,.52,10,edge,0,7.36,0),
          cylinder(1.12,1.12,.21,10,brass,0,9.51,0),
          cone(1.39,2.44,10,enamel,0,10.83,0),
          cone(.18,1.33,6,brass,0,12.02,0));
        for (const dx of [-.75,.75]) pylon.add(box(.29,1.85,.68,ink,dx,8.51,0));
        bell(pylon,0,8.7,0);
      } else {
        for (let i=0; i<4; i++) {
          const h = [10.6,13.3,9.1,7.25][i];
          const shard = cone(.92,h,5,i%2 ? edge : enamel,i*side*.91,h/2,0);
          shard.rotation.z = (.07-i*.054)*side;
          pylon.add(shard);
        }
        // Antlers branch from the forehead of the shrine.
        beam(archway,.24*side,7.05,3.6*side,8.4,1.12,.36,.31,brass);
        for (const i of [1,2,3]) {
          const x = i*side;
          beam(archway,x,6.89+i*.4,x*1.51,8.76+i*.58,1.12,.25,.28,brass);
        }
      }
    }
    if (tide) {
      wheel = at(archway,0,7.46,.98);
      for (let i=0; i<12; i++) {
        const spoke = at(wheel,0,0,0);
        spoke.rotation.z = i*tau/12;
        spoke.add(box(.14,2,.22,brass,0,1,0),
          box(1.12,.39,.38,enamel,0,1.89,0),
          box(.13,.62,.46,brass,0,2.12,0));
      }
      disc(wheel,0,0,0,.68,.52,ink);
      disc(wheel,0,0,.27,.41,.14,light);
    } else if (sun) {
      const sunburst = at(archway,0,7.62,.77);
      for (let i=0; i<16; i++) {
        const ray = at(sunburst,0,0,0);
        ray.rotation.z = i*tau/16;
        ray.add(cone(.22,i%2 ? .9 : 1.68,4,brass,0,1.66,0));
      }
      disc(sunburst,0,0,0,1.48,.45,ink,20);
      disc(sunburst,0,0,.1,1.29,.48,brass,20);
      disc(sunburst,0,0,.22,.99,.38,light,20);
    } else {
      const crown = cone(1.14,2.54,5,edge,0,7.54,1.09);
      crown.rotation.z = Math.PI;
      archway.add(crown,cone(1.13,.79,5,edge,0,9.19,1.09));
      for (const side of [-1,1]) {
        beam(archway,.09*side,7.29,.57*side,7.76,1.78,.21,.28,ink);
      }
    }
  }

  // Only the moving parts stay outside the valley batches. A recessed,
  // two-stone lock repeats the number of glowing pedestals in the hall.
  const lock = plan.gate;
  const frame = arch({...lock,width:Math.max(lock.w,lock.d),acrossX:lock.w > lock.d});
  const gate = at(frame,0,0,0);
  const span = Math.max(lock.w,lock.d);
  gate.add(box(span,5.58,.87,ink,0,2.79,0),
    box(span-.39,4.67,.9,stone,0,2.55,0),
    box(span-.29,.29,1,brass,0,.44,0),
    box(span-.25,1.68,.97,enamel,0,2.41,0));
  const sockets = [-1,1].map(side=>{
    const x = (sun ? -side : side)*.89;
    const rim = box(1.09,1.09,1.02,brass,x,2.43,0);
    const key = box(.73,.73,1.07,ink,x,2.43,0);
    rim.rotation.z = key.rotation.z = Math.PI / 4;
    gate.add(rim,key);
    return key;
  });

  const sparks = [], signals = [];
  const runes = plan.runes.map(({x,z},i)=>{
    const base = at(group,x,0,z);
    base.add(cylinder(.6,.81,.23,8,ink,0,.13,0),
      cylinder(.36,.52,.74,8,edge,0,.61,0),
      cylinder(.61,.46,.21,8,brass,0,.99,0),
      cylinder(.40,.40,.18,8,enamel,0,.74,0));
    const rune = at(base,0,1.15,0);
    const signal = box(.29,.29,.29,light,0,1.63,0);
    signal.rotation.z = Math.PI / 4;
    signals.push(signal);
    rune.add(signal);
    let spark;
    if (tide) {
      // A horizontal capstan with brass handles over the drain.
      for (let j=0;j<3;j++) {
        const bar = box(1.68,.13,.15,brass,0,.29,0);
        bar.rotation.y = Math.PI*j/3;
        rune.add(bar);
      }
      for (let j=0;j<6;j++) {
        const grip = at(base,0,1.44,0,(j+.5)*tau/6);
        grip.add(box(.79,.13,.12,ink,0,0,.66));
      }
      rune.add(cylinder(.31,.37,.42,8,ink,0,.12,0));
      spark = cylinder(.24,.32,.15,8,glint,0,.40,0);
    } else if (sun) {
      // The first sun rises over the horizon and the second sets below it.
      disc(base,0,1.77,0,.83,.18,ink);
      const offset = i ? -.22 : .22;
      spark = disc(rune,0,.62+offset,0,.38,.23,glint);
      base.add(box(1.84,.12,.32,brass,0,1.77,0));
    } else {
      base.add(cylinder(.74,.39,.33,8,ink,0,1.21,0),
        cylinder(.79,.76,.1,8,brass,0,1.4,0));
      spark = cone(.49,1.26,7,glint,0,.9,0);
      for (const side of [-1,1]) {
        const flame = cone(.26,.97,5,light,side*.33,.72,0);
        flame.rotation.z = -side*.18;
        rune.add(flame);
      }
    }
    rune.add(spark);
    sparks.push(spark);
    return rune;
  });

  const cache = at(group,plan.chest.x,0,plan.chest.z,sun ? Math.PI : 0);
  cache.add(box(1.91,.75,1.1,materials.wood,0,.47,0),
    box(2.03,.13,1.16,brass,0,.13,0), box(2.01,.13,1.16,brass,0,.81,0),
    box(1.75,.04,.96,ink,0,.876,0));
  const chest = at(cache,0,.87,-.56);
  chest.add(box(2.04,.38,1.13,enamel,0,.21,.56),
    box(1.92,.16,.89,enamel,0,.43,.56),
    box(.38,.44,.1,brass,0,-.07,1.14));
  for (const side of [-1,1]) {
    const x = side*.7;
    cache.add(box(.14,.7,1.14,brass,x,.5,0));
    chest.add(box(.15,.48,1.16,brass,x,.26,.56));
  }
  const clasp = box(.21,.21,.09,glint,0,-.07,1.19);
  clasp.rotation.z = Math.PI/4;
  chest.add(clasp);

  const base = at(group,plan.altar.x,0,plan.altar.z);
  base.add(cylinder(1.24,1.45,.23,12,ink,0,.14,0),
    cylinder(.77,1.02,.36,12,edge,0,.41,0),
    cylinder(.92,.87,.15,12,brass,0,.66,0),
    cylinder(.8,.81,.06,12,enamel,0,.75,0));
  const altar = at(base,0,1.52,0);
  const core = cylinder(.55,.55,.32,8,ink,0,0,0);
  altar.add(core);
  for (const side of [-1,1]) {
    const tip = cone(.54,.58,8,brass,0,side*.44,0);
    tip.rotation.x = side > 0 ? 0 : Math.PI;
    altar.add(tip);
  }

  const rotorBatch = wheel && buildStaticWorldBatches({ THREE, root: wheel });
  const dynamic = [gate,...runes,chest,altar,wheel].filter(Boolean);
  let lowering = false, opening = false;
  function sync({lit,open,claimed,cleared,paid,animate=false}) {
    lowering = animate && open && gate.visible;
    opening = animate && claimed && chest.rotation.x > -1.78;
    if (!lowering) {
      gate.visible = !open;
      gate.position.y = open ? -5.7 : 0;
    }
    if (!opening) chest.rotation.x = claimed ? -1.78 : 0;
    altar.visible = !paid;
    core.material = cleared ? light : ink;
    for (let i=0; i<runes.length; i++) {
      sockets[i].material = lit[i] ? light : ink;
      signals[i].visible = lit[i];
      sparks[i].material = lit[i] ? light : brass;
      if (frost) runes[i].scale.y = lit[i] ? 1.4 : .38;
      if (tide) runes[i].rotation.y = lit[i] ? .52 : 0;
    }
  }
  function update(time,dt=0) {
    if (lowering) {
      gate.position.y = Math.max(-5.7,gate.position.y-11*dt);
      gate.visible = lowering = gate.position.y > -5.7;
    }
    if (opening) {
      chest.rotation.x = Math.max(-1.78,chest.rotation.x-4.6*dt);
      opening = chest.rotation.x > -1.78;
    }
    if (wheel) wheel.rotation.z = time*.29;
    altar.rotation.y = time*.71;
    altar.position.y = 1.65 + Math.sin(time*2)*.095;
    for (const signal of signals) {
      signal.rotation.y = time*1.5;
      signal.position.y = 1.75 + Math.sin(time*2.1)*.12;
    }
    if (frost) for (const rune of runes) rune.rotation.y = time*2.5;
  }
  function dispose() {
    rotorBatch?.dispose();
    floor.geometry.dispose();
    floor.material.map.dispose();
    for (const mat of [floor.material,stone,ink,edge,enamel,brass,light,glint]) mat.dispose();
  }
  return {gate,runes,chest,altar,dynamic,sync,update,dispose};
}
