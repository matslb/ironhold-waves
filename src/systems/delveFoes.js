// Delve guardians use the bestiary's cached woodcut meshes. One mesh per
// joint, even on the riveted bell and the hart's branching glass antlers.
const ink = 0x171c33, bone = 0xffedd0, brass = 0xffc168, gleam = 0x8cfff1;
const { sin, cos, PI } = Math;
const sides = [-1, 1];

export function delveWorkshop(THREE, carve, health, warning) {
  const down = new THREE.Vector3(0,-1,0), step = new THREE.Vector3();

  function part(key, draw, lit = true) {
    return carve(key, tools => {
      const { fold, panel } = tools;
      function shaft(color, from, to, base, tip, n = 7) {
        const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
        const axis = b.clone().sub(a).normalize();
        const u = new THREE.Vector3(1,0,0);
        if (Math.abs(axis.x) > .95) u.set(0,1,0);
        const v = axis.clone().cross(u).normalize();
        u.crossVectors(v,axis);
        function ring(centre, radius) {
          return Array.from({length:n}, (_,i) => {
            const t = 2 * PI * (i+.5) / n;
            return centre.clone().addScaledVector(u,cos(t)*radius).addScaledVector(v,sin(t)*radius).toArray();
          });
        }
        const start = ring(a,base);
        fold(color,from,start.slice().reverse());
        if (!tip) return fold(color,to,start);
        const end = ring(b,tip);
        fold(color,to,end);
        for (let i = 0; i < n; i++) {
          const j = (i+1)%n;
          panel(color,start[i],start[j],end[j],end[i]);
        }
      }
      function shell(color, x,y,z, w,h,d, n = 8) {
        function ring(offset, r) {
          return Array.from({length:n}, (_,i) => {
            const a = 2 * PI * (i+.5) / n;
            return [x + sin(a)*w*r,y + h*offset,z + cos(a)*d*r];
          });
        }
        const bottom = ring(-.58,.81), mid = ring(0,1), top = ring(.58,.81);
        fold(color,[x,y-h,z],bottom.slice().reverse());
        fold(color,[x,y+h,z],top);
        for (let i = 0; i < n; i++) {
          const j = (i+1)%n;
          panel(color,bottom[i],bottom[j],mid[j],mid[i]);
          panel(color,mid[i],mid[j],top[j],top[i]);
        }
      }
      draw({...tools,shaft,shell});
    },lit);
  }

  // Planted feet travel against the body's movement. A short recovery
  // arc lifts each sole and the toe follows the local slope at contact.
  function foot(body, mesh, x,y,z, phase) {
    body.add(mesh);
    return (e,m,floorOffset,stride,drop) => {
      const t = m.pace + phase;
      const travel = m.stride * stride(t);
      const dx = m.strafe * travel, dz = -m.forward * travel;
      const height = m.ground ? floorOffset(e,m,x+dx,z+dz) : 0;
      const lift = Math.max(0,-sin(t*2*PI)) * m.move * .16;
      mesh.position.set(x,y+drop,z);
      step.set(dx,height+lift-y-drop,dz);
      mesh.scale.y = step.length() / y;
      mesh.quaternion.setFromUnitVectors(down,step.normalize());
    };
  }

  function diver(group) {
    const copper = 0xbd6242, patina = 0x278884, bronze = 0x874435;
    const bell = part("bell-diver", ({shaft,shell,gem}) => {
      shell(ink,0,.44,0,.64,.67,.5);
      // Oxidised copper shell with split ballast tanks and ribbed skirt.
      for (const s of sides) {
        const x = .33*s;
        shaft(patina,[x,.15,.4],[x,1.25,.4],.23,.23);
        shaft(brass,[x,1.22,.4],[x,1.31,.4],.245,.225);
        shaft(ink,[x,1.31,.4],[0,1.4,0],.078,.078);
        shell(copper,s*.49,.63,0,.24,.32,.38);
        gem(brass,s*.49,.65,-.354,.1,.16);
      }
      for (let i=0; i<3; i++) {
        const y = i*.135;
        shaft(i===2 ? patina : bronze,[0,y,0],[0,y+.135,0],.63,.555,10);
      }
      shaft(brass,[0,.41,0],[0,.46,0],.61,.6,10);
      shaft(copper,[0,.62,0],[0,1.24,0],.59,.51,10);
      shell(copper,0,1.19,0,.51,.46,.5,10);
      for (const y of [.58,.71,1.38]) shaft(brass,[0,y,0],[0,y+.072,0],y>1?.45:.63,y>1?.41:.615,10);
      // Grated porthole and crown handle.
      shaft(brass,[0,1.07,-.39],[0,1.07,-.59],.42,.37,10);
      shaft(ink,[0,1.07,-.59],[0,1.07,-.61],.318,.318,10);
      shaft(patina,[0,1.07,-.61],[0,1.07,-.62],.28,.28,10);
      for (const s of sides) {
        shaft(brass,[.15*s,.78,-.63],[.15*s,1.36,-.63],.031,.031);
        shaft(brass,[.15*s,1.51,0],[.15*s,1.77,0],.045,.045);
      }
      shaft(brass,[-.18,1.77,0],[.18,1.77,0],.055,.055);
    });
    const eye = part("diver-glass", ({gem}) => {
      gem(gleam,0,0,0,.128,.229);
      gem(bone,0,0,-.023,.064,.171);
    },false);
    eye.position.set(0,1.07,-.64);
    bell.add(eye);
    group.add(bell);
    const arms = [], boots = [];
    for (const s of sides) {
      const arm = part("ballast-fist", ({shaft,shell}) => {
        shell(patina,0,0,0,.34,.34,.39);
        shaft(ink,[0,-.1,0],[0,-.76,0],.21,.19);
        shaft(brass,[0,-.49,0],[0,-.6,0],.28,.29);
        shaft(copper,[0,-.57,0],[0,-1.03,0],.28,.36);
        shaft(brass,[0,-1,0],[0,-1.12,0],.38,.38);
        shaft(ink,[0,-1.12,0],[0,-1.26,0],.36,.31);
        shaft(gleam,[0,-1.26,0],[0,-1.28,0],.21,.21);
      });
      arm.position.set(.77*s,.78,0);
      bell.add(arm);
      arms.push(arm);
      const boot = part("ballast-boot", ({shaft,shell}) => {
        shaft(ink,[0,.08,0],[0,-.58,0],.22,.207);
        shaft(patina,[0,-.36,0],[0,-.69,0],.24,.25);
        shaft(brass,[0,-.36,0],[0,-.42,0],.25,.26);
        shell(bronze,0,-.675,-.09,.31,.176,.44);
      });
      boots.push(foot(group,boot,.307*s,.85,0,s > 0 ? .5 : 0));
    }
    function delvePose(e,m,floor,stride) {
      const {load,hit,fall,reel,heavy} = m;
      const walk = sin(m.pace*2*PI) * m.move;
      const drop = .018*sin(2*m.time) - .084*Math.abs(walk) + .055*load - .14*(hit+fall);
      bell.position.set(.064*walk,.85+drop,-.19*hit);
      bell.rotation.set(.09*load - .137*hit + .18*reel,heavy ? 0 : .78*load-.28*hit-.71*fall,.08*reel*m.side);
      for (let i=0; i<2; i++) {
        const s = sides[i];
        boots[i](e,m,floor,stride,drop);
        const wind = heavy ? 2.27*load : i ? 1.18*load+1.39*hit+.94*fall : .2*hit;
        arms[i].rotation.set(.17+.31*s*walk+wind, heavy?0:-.27*load+.66*hit, s*(.15+.51*load));
      }
      eye.scale.setScalar(1+.64*load);
    }
    return { delvePose, health: 94, speed: 2.14, radius: .84, barY: 2.92, colour: gleam };
  }

  function scorpion(group) {
    const carmine = 0xb43e34, garnet = 0x682142, venom = 0xcfff64;
    const thorax = part("sun-scorpion", ({shaft,shell,gem}) => {
      shell(ink,0,0,.11,.56,.33,.81);
      shell(carmine,0,.057,-.36,.49,.33,.49);
      for (let i=0; i<4; i++) {
        const z = i*.224;
        shell(i%2 ? garnet : carmine,0,.095,z,.55-i*.049,.344,.28);
        shaft(brass,[0,.3,z],[0,.52,z+.127],.083,0);
      }
      for (const s of sides) {
        gem(ink,.17*s,.09,-.807,.147,.092);
        gem(venom,.17*s,.09,-.832,.096,.063);
        shaft(bone,[.16*s,-.05,-.669],[.11*s,-.264,-.94],.091,0);
      }
    });
    group.add(thorax);
    // The articulated chain uncurls in a wave. Each hinge starts at the
    // tip of the previous segment, even at full extension.
    const tail = new THREE.Group();
    const arc = [[0,0],[.24,.435],[.69,.58],[1.18,.47],[1.49,.09],[1.53,-.36],[1.31,-.94]];
    const chain = arc.slice(1).map(([y,z],i) => {
      const dy = y-arc[i][0], dz = z-arc[i][1];
      const length = Math.hypot(dy,dz);
      const link = part("sun-sting-"+i, ({shaft,shell}) => {
        shaft(i%2 ? garnet : carmine,[0,0,0],[0,length,0],.137,.175);
        shell(brass,0,length,0,.19,.163,.197);
      });
      tail.add(link);
      return { link, length, rest: Math.atan2(dz,dy) };
    });
    const barb = part("sun-sting-tip", ({shaft,shell}) => {
      shell(ink,0,0,0,.218,.246,.31);
      shaft(venom,[0,.127,0],[0,.77,0],.193,0);
    });
    tail.add(barb);
    tail.position.set(0,.116,.677);
    thorax.add(tail);
    const claws = [], legs = [];
    for (const s of sides) {
      const claw = part("sun-pincer"+s, ({shaft,shell}) => {
        shaft(garnet,[0,0,0],[s*.44,0,-.314],.118,.188);
        shell(carmine,s*.44,0,-.49,.29,.266,.399);
        shaft(brass,[s*.45,.15,-.45],[s*.44,.33,-.515],.165,0);
        shaft(carmine,[s*.595,0,-.55],[s*.571,0,-.993],.207,.115);
        shaft(bone,[s*.57,0,-.954],[s*.237,0,-1.212],.125,0);
        shaft(brass,[s*.279,0,-.556],[s*.119,0,-1.016],.129,0);
      });
      claw.position.set(s*.309,-.014,-.437);
      thorax.add(claw);
      claws.push(claw);
      for (let i=0; i<4; i++) {
        const leg = part("sun-scorpion-leg"+s, ({shaft}) => {
          shaft(garnet,[0,0,0],[s*.408,.16,0],.092,.111);
          shaft(brass,[s*.403,.165,0],[s*.46,.059,0],.118,.085);
          shaft(ink,[s*.453,.091,0],[s*.66,-.54,0],.099,0);
        });
        leg.position.set(s*.36,0,(i-1.5)*.268+.079);
        thorax.add(leg);
        legs.push(leg);
      }
    }
    function delvePose(e,m) {
      const {move,load,hit,fall,heavy,reel} = m;
      const sting = e.state === "spit";
      const thrust = heavy ? hit*.52 : sting ? 0 : hit*.195;
      const rise = .028*sin(m.time*4.1) - .07*load + .071*hit;
      thorax.position.set(0,.54+rise,-thrust);
      thorax.rotation.x = .046*move+.164*reel;
      tail.rotation.x = .046*cos(m.time*3.4)*(1-hit) + .34*load - (heavy ? 0 : sting ? .304 : .14)*hit;
      tail.rotation.y = .13*sin(m.time*2.13)*(1-hit);
      const stretch = heavy ? Math.min(1,hit+.33*fall) : 0;
      let y = 0, z = 0;
      for (let i=0; i<chain.length; i++) {
        const {link, length, rest} = chain[i];
        const angle = rest + (-.95-.237*i - rest)*stretch;
        link.position.set(0,y,z);
        link.rotation.x = angle;
        y += cos(angle)*length;
        z += sin(angle)*length;
      }
      barb.position.set(0,y,z);
      barb.rotation.x = -2.53 + (heavy ? .42 : 1.06)*hit;
      for (let i=0; i<2; i++) {
        const s = sides[i];
        claws[i].rotation.set(.073*sin(m.time*5+i)+.23*load-.12*fall,s*(-.69*load+(sting || heavy ? .11 : .63)*hit),s*.051);
        for (let j=0; j<4; j++) {
          const leg = legs[i*4+j], phase = m.pace*2*PI + (i+j)*PI;
          leg.rotation.y = s*((1.5-j)*.31 + .28*move*sin(phase));
          leg.rotation.z = s*(.255*move*Math.max(0,cos(phase))-rise*1.5);
        }
      }
    }
    return { delvePose, health: 68, speed: 2.77, radius: .76, desiredRange: 5.8, barY: 2.69, colour: 0xff965d };
  }

  function hart(group) {
    const night = 0x344068, frost = 0xaacfff, glacier = 0x40cfd6;
    const hide = part("frost-hart", ({shaft,shell}) => {
      shell(night,0,.132,0,.491,.573,.977);
      shell(ink,0,.234,-.52,.489,.636,.448);
      shell(night,0,.126,.576,.423,.432,.456);
      shaft(frost,[0,.212,-.535],[0,.984,-.765],.376,.243);
      shaft(gleam,[0,.226,.76],[0,.56,1.25],.182,0);
      for (const s of sides) {
        for (let i=0; i<4; i++) {
          const z = -.73+i*.331;
          shaft(i%2 ? glacier : frost,[.198*s,.503,z],[s*(.72-i*.074),.449-i*.09,z+.404],.167,0);
        }
        shaft(frost,[.112*s,.564,-.678],[s*.131,-.175,-.996],.212,0);
      }
    });
    group.add(hide);
    const skull = part("winter-crown", ({shaft,shell,gem}) => {
      shell(ink,0,0,-.098,.339,.355,.42);
      shaft(frost,[0,.052,-.176],[0,-.161,-.553],.289,.137);
      shell(ink,0,-.168,-.541,.139,.111,.121);
      for (const s of sides) {
        shaft(night,[.198*s,.083,-.022],[s*.662,.35,.094],.156,0);
        const fork = [.559*s,.558,-.07];
        shaft(glacier,[.147*s,.153,-.12],fork,.148,.117);
        shaft(gleam,fork,[s*.982,.947,.081],.132,.066);
        shaft(bone,[s*.96,.911,.073],[s*1.21,1.26,.2],.081,0);
        shaft(frost,[s*.435,.385,-.108],[s*.365,1.095,-.26],.108,0);
        shaft(gleam,[s*.659,.645,-.007],[s*.717,1.399,-.097],.099,0);
        shaft(glacier,[s*.809,.784,.005],[s*1.303,.72,-.18],.093,0);
        gem(ink,.195*s,.006,-.392,.135,.109);
        gem(gleam,.195*s,.006,-.414,.084,.054);
      }
      gem(brass,0,.214,-.384,.129,.23);
      gem(gleam,0,.214,-.409,.081,.176);
    });
    skull.position.set(0,.941,-.778);
    hide.add(skull);
    const ice = part("hoarfrost", ({shaft}) => {
      shaft(gleam,[0,0,0],[0,1.61,.08],.328,0);
      for (let i=0; i<10; i++) {
        const angle = PI*i/5, x = cos(angle), z = sin(angle);
        shaft(i%2 ? glacier : frost,[x*.66,0,z*.66],[x*1.28,.77+.51*(i%2),z*1.28],.233,0);
      }
    });
    ice.visible = false;
    group.add(ice);
    const legs = [];
    for (const s of sides) {
      for (const b of sides) {
        const leg = part("glass-hoof"+b, ({shaft,shell}) => {
          shaft(night,[0,.177,0],[0,-.54,-.095*b],.209,.103);
          shaft(frost,[0,-.487,-.095*b],[0,-.91,0],.103,.077);
          shell(glacier,0,-.52,-.095*b,.119,.11,.123);
          shaft(ink,[0,-.864,0],[0,-1,-.044],.084,.119);
        });
        legs.push(foot(group,leg,s*.256,1,b*.564,s===b ? .5 : 0));
      }
    }
    function delvePose(e,m,floor,stride) {
      const {load,hit,fall,heavy,reel} = m;
      const drop = .012*sin(3*m.time)+.063*sin(4*PI*m.pace)*m.move-.113*load-.09*fall;
      hide.position.set(0,1+drop,-.162*hit);
      hide.rotation.set(.085*load-.158*hit+.153*reel,0,.092*reel*m.side);
      skull.rotation.set(.056*sin(3.77*m.time)+(heavy ? .381 : -.219)*load-.54*hit-.21*fall,
        heavy ? 0 : .927*load-.14*hit-.86*fall, .124*load);
      for (const leg of legs) leg(e,m,floor,stride,drop);
      ice.visible = heavy && m.t > m.at-.061 && m.t < m.at+.237;
      if (ice.visible) {
        const inverse = 1/e.group.scale.x, dz = -e.aimDistance*inverse;
        ice.position.set(0,m.ground ? floor(e,m,0,dz) : 0,dz);
        ice.scale.set(inverse,Math.max(.01,Math.min(1,(m.t-m.at+.061)*17,(m.at+.237-m.t)*6)),inverse);
      }
    }
    return { delvePose, health: 85, speed: 3.06, radius: .81, barY: 3.76, colour: 0xb6ddff };
  }

  return type => {
    const group = new THREE.Group();
    const {barY,colour,...foe} = type === "bellDiver" ? diver(group) : type === "sunScorpion" ? scorpion(group) : hart(group);
    const bars = health(barY,colour), telegraph = warning(foe.radius);
    group.add(bars.healthRoot,telegraph);
    return { ...foe, ...bars, group, telegraph };
  };
}
