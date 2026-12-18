import { seededRandom } from "../core/math.js";

// Render short, dry mono recordings from impacts, friction and resonances.
// Pitch, wood grain and the alignment of little contacts vary per take.
// The mixer supplies the space, so the same boot works on a pass or in a hall.
export const sampleRate = 24000;
const turn = 2 * Math.PI / sampleRate;
const frames = seconds => Math.round(seconds * sampleRate);
const materials = {
  oak:   [[1,1], [1.57,.67], [2.62,.49], [4.9,.28]],
  steel: [[1,.68], [1.48,.54], [2.41,1], [3.89,.72], [5.14,.4], [6.91,.24]],
  brass: [[1,1], [1.006,.52], [1.98,.61], [2.72,.47], [4.14,.21]],
  glass: [[1,1], [1.011,.39], [2.57,.48], [4.32,.2]],
  skin:  [[1,1], [1.51,.62], [2.08,.32], [3.14,.17]]
};

export function renderEffect(name, take = 0) {
  if (!Object.hasOwn(effects,name)) return null;
  const random = seededRandom("ironhold-" + name + "-" + take);
  const data = new Float32Array(frames(1.8));
  let end = 0;

  // Damped modes. High frequencies decay first. The small initial pitch
  // drop is tension relaxing in leather, wood, a bowstring or a drumhead.
  function ring(at, length, hz, gain, bend = 0, attack = .001) {
    if (hz * (1 + Math.abs(bend)) > 10800) return;
    const start = frames(at), n = frames(length), rise = frames(attack);
    const decay = Math.exp(-6 / n), tension = Math.exp(-12 / n);
    let phase = 0, pitch = bend;
    for (let i=0; i<n; i++) {
      phase += hz * turn * (1 + pitch);
      data[start+i] += gain * Math.min(1,i/rise) * Math.sin(phase);
      gain *= decay;
      pitch *= tension;
    }
    end = Math.max(end,start+n);
  }

  function strike(material, at, hz, length, gain, bend = 0) {
    const pitch = hz * (.978 + random() * .044);
    for (const [ratio,weight] of materials[material]) {
      ring(at, length / Math.sqrt(ratio), pitch * ratio, gain * weight, bend);
    }
  }

  // Sweep a resonant band through seeded noise. A late crest gives a blade
  // air on the way in, a fast attack gives grit under the heel.
  function rub(at, length, from, to, gain, crest = .08, width = .68) {
    const start = frames(at), n = frames(length);
    const step = (to - from) * turn / n;
    let low = 0, band = 0, f = from * turn;
    for (let i=0; i<n; i++, f+=step) {
      const u = i/n, env = u < crest ? u/crest : (1-u)/(1-crest);
      low += f * band;
      band += f * (random()*2-1 - low - width * band);
      data[start+i] += gain * env * env * band;
    }
    end = Math.max(end,start+n);
  }
  function scatter(at, span, count, hz, gain) {
    for (let i=0; i<count; i++) {
      const t = random();
      rub(at+t*span,.006+random()*.027,hz*(.62+.56*random()),hz*.6,gain*(1-t*.75));
    }
  }
  function thud(at, gain=1, pitch=78) {
    strike("skin",at,pitch,.23,gain,.9);
    rub(at,.14,780,150,gain*2);
  }
  function wood(at, gain=1, pitch=254) {
    strike("oak",at,pitch,.136,gain,.09);
    rub(at,.049,2450,740,gain);
  }
  function metal(at, gain=1, pitch=541, length=.55) {
    rub(at,.048,3870,1210,gain*2);
    strike("steel",at,pitch,length,gain*.42);
  }
  function cut(at, length, gain=1, pitch=1) {
    rub(at,length,390*pitch,2010*pitch,gain*1.7,.53);
    rub(at+.021,length,2530*pitch,460*pitch,gain,.39);
    rub(at,length*1.14,480,105,gain*2,.6,.42);
  }
  function crackle(at, span, gain=1) {
    rub(at,span,970,240,gain*1.6,.15);
    scatter(at,span,25,3620,gain*.45);
  }
  function drops(at, span, count, gain=1) {
    for (let i=0; i<count; i++) {
      const t = random(), p = 420+random()*1170;
      ring(at+t*span,.04+random()*.07,p,gain*.45*(1-t*.65),-.64,.004);
    }
  }
  function bow(at, gain=1, pitch=174) {
    wood(at,.68*gain,340);
    for (let k=1; k<=9; k++) ring(at,.51/Math.sqrt(k),pitch*k,gain*.82/k,.116);
    rub(at+.022,.25,3490,670,gain*.65,.26);
  }
  // Irregular breath pulses excite a low throat and a brighter mouth.
  function growl(at, span, hz, gain=1) {
    for (let t=0; t<span;) {
      const u = t/span, g = gain * (.47+.65*random()) * Math.sin(Math.PI*u)**.7;
      const jaw = Math.sin(Math.PI*Math.min(1,u*1.6));
      const pitch = hz*(.93+.48*jaw-.25*u+.05*Math.sin(27*t));
      ring(at+t,.047,pitch,g*1.22,.16);
      ring(at+t,.028,322+238*jaw,g*.69,.09);
      ring(at+t,.017,1150-340*u,g*.37,.08);
      rub(at+t,.034,870,290,g*1.33);
      t += (.8+.44*random())/pitch;
    }
    rub(at,span,1770,370,gain,.31);
  }
  function jingle(at, gain=1) {
    for(let i=0;i<4;i++) strike("brass",at+i*.023+random()*.014,890+random()*970,.22,gain*.35);
  }
  function foot(at, gain=1) {
    thud(at,gain*.62,101);
    rub(at+.039,.12,930,360,gain*.64,.23);
  }

  const peak = effects[name]({random,take,ring,strike,rub,scatter,thud,wood,metal,cut,crackle,drops,bow,growl,jingle,foot});
  // Match the loudest 30 ms across takes without shaving off transients.
  let sum = 0, maxEnergy = 0, maxSample = 0, dc = 0;
  const window = frames(.03);
  for (let i=0;i<end;i++) {
    dc += .008 * (data[i] - dc);
    data[i] = (data[i]-dc) * Math.min(1,i/10,(end-1-i)/200);
    maxSample = Math.max(maxSample,Math.abs(data[i]));
    sum += data[i]**2 - (i >= window ? data[i-window]**2 : 0);
    maxEnergy = Math.max(maxEnergy,sum);
  }
  const scale = peak / Math.max(maxSample,4.6*Math.sqrt(maxEnergy/window));
  for (let i=0;i<end;i++) data[i] *= scale;
  return data.slice(0,end);
}

const effects = {
  // Boots, tack and the small sounds of carrying equipment.
  grass({foot,rub,scatter}) {
    foot(0,.66); rub(.017,.195,3580,1160,.63,.33);
    scatter(.013,.169,22,3540,.9); return .055;
  },
  sand({foot,scatter,rub}) {
    foot(0,.65); rub(0,.21,1430,330,1.43,.24); scatter(.013,.19,23,2400,.83); return .056;
  },
  stone({wood,foot,metal}) {
    wood(0,.6,398); foot(.01); wood(.064,.33,301); metal(.085,.12,820,.18); return .069;
  },
  dirt({thud,wood,scatter}) {
    thud(0,1.15,91); wood(.014,.4,185); scatter(.047,.088,7,1410,.78); return .065;
  },
  mud({foot,drops,rub}) {
    foot(0); rub(.012,.17,570,1600,1.9,.18); drops(.013,.14,12,1.25); rub(.123,.13,970,350,1); return .072;
  },
  horse({wood,thud,jingle,random,take}) {
    wood(0,1.04,354); thud(.008,1.24,76); wood(.041+random()*.028,.83,244);
    if (take === 1) jingle(.092,.082);
    return .107;
  },
  // The windup belongs to the animal. Only a confirmed hit adds the collision.
  ram_horse({rub,wood,jingle}) {
    wood(0,.7,193); jingle(.044,.23);
    rub(.016,.31,1260,224,2.6,.38,.38); rub(.09,.19,480,155,2.4,.34); return .135;
  },
  ram_courser({cut,ring,scatter}) {
    cut(.01,.21,1.1,1.18); scatter(0,.24,16,2700,.42);
    for (let i=0;i<3;i++) ring(.018+i*.042,.11,880-i*123,.65,.55,.006);
    return .121;
  },
  ram_stag({rub,wood,strike}) {
    rub(0,.26,480,183,3,.56); wood(.055,.73,405); wood(.1,.44,513);
    strike("glass",.124,967,.52,.32); return .132;
  },
  ram_drake({growl,crackle,cut}) {
    growl(0,.33,72,1.4); cut(.018,.25,.85,.48); crackle(.115,.26,.67); return .142;
  },
  ram_starwhale({ring,rub,drops}) {
    ring(0,.84,123,1.3,-.37,.069); ring(.054,.68,246,.81,-.28,.056);
    rub(.02,.32,740,113,2.3,.52); drops(.12,.3,9,.27); return .146;
  },
  ramImpact({thud,wood,scatter}) {
    thud(0,1.55,63); wood(.008,.78,156); thud(.041,.54,105);
    scatter(.01,.21,16,2260,.52); return .202;
  },
  hover({cut,rub}) { cut(0,.34,1,.45); rub(.08,.38,290,103,3,.23); return .068; },
  mount({thud,jingle,rub,wood}) {
    rub(0,.28,560,1650,1,.35,.31); wood(.08,.48); thud(.21,.55); jingle(.22,.57); return .117;
  },
  dismount({jingle,rub,foot}) {
    jingle(0,.35); rub(.01,.27,1840,330,1.5,.28); foot(.19); foot(.285,.83); return .12;
  },
  equip({metal,jingle,rub,wood}) {
    rub(0,.29,545,2600,.97,.47,.22); jingle(.12,.4); wood(.23,.6); metal(.24,.64,813); return .126;
  },
  // Air precedes contact. Impacts are separate so a miss never clangs.
  slash({cut,metal}) { cut(.015,.248,1); metal(.035,.21,754,.5); return .159; },
  sweep({cut,rub}) { cut(0,.37,1,.68); cut(.195,.29,.68,1.12); rub(.17,.39,600,120,2); return .199; },
  thrust({wood,cut}) { wood(0,.32,337); cut(.054,.177,1,1.46); return .163; },
  moulinet({cut,wood}) { wood(0,.29); cut(.013,.21); cut(.158,.29,1.17,.76); return .18; },
  bash({wood,metal,cut}) { wood(0,.72,177); metal(.028,.36,349,.3); cut(.044,.21,1,.56); return .173; },
  shove({wood,cut}) { wood(0,.57,222); cut(.01,.17,.85,.57); wood(.091,.39,164); return .159; },
  hook({metal,rub,wood}) {
    rub(0,.24,650,2600,.96,.41); metal(.13,.85,526); rub(.15,.234,1900,327,.76,.11,.18); wood(.31,.36);
    return .17;
  },
  skewer({foot,cut,metal}) { foot(0); cut(.092,.32,1.35,.86); metal(.17,.23,811); return .191; },
  roll({rub,thud,jingle}) {
    rub(0,.31,1630,270,1.74,.32); thud(.111,.55); rub(.146,.27,420,1700,.92,.4); jingle(.23,.23); return .128;
  },
  evade({cut,scatter}) { cut(0,.16,1.3,.84); scatter(.05,.135,11,2200,.52); return .101; },
  arrow({bow}) { bow(0); return .149; },
  pierce({bow,crackle,cut}) { bow(0,1.12,151); crackle(.028,.385,.73); cut(.04,.239,.61); return .177; },
  heartseeker({bow,ring,cut}) { bow(0,1.2,128); cut(.05,.32,1.1); ring(.04,.44,1174,.22,.25); return .204; },
  parting({bow,rub,foot}) { foot(0); rub(0,.32,735,1880,1.2,.21); bow(.057); return .174; },
  bowDraw({rub,wood}) {
    wood(0,.48,210); rub(.01,.39,268,980,.73,.58,.16);
    for(let i=0;i<6;i++) wood(.062+i*.047,.115,161+i*26);
    rub(.16,.24,415,610,.72,.65,.19); return .097;
  },
  arrowImpact({wood,thud,ring}) { wood(0,1.2,480); thud(.005,.9); ring(.014,.17,205,.39,.83); return .139; },
  flamingArrowImpact({thud,crackle}) { thud(0); crackle(.015,.46,1.3); return .175; },
  enemyHit({thud,rub,scatter}) { thud(0); rub(0,.105,3200,630,1.85); scatter(.03,.12,6,1700,.67); return .174; },
  boneHit({wood,metal}) { wood(0,1.3,407); wood(.044,.66,644); metal(.01,.88,433,.34); return .178; },
  shellHit({wood,scatter,thud}) { wood(0,.76,593); scatter(.002,.105,13,3380,1.6); thud(.014,.67); return .163; },
  fall({thud,jingle,scatter}) { thud(0); scatter(.04,.32,12,1630,1); thud(.205,1.35,57); jingle(.25,.36); return .185; },
  hit({thud,rub,metal}) { thud(0,1.42,67); rub(.007,.18,1960,290,1.8); metal(.018,.47,314,.35); return .201; },
  block({metal,wood,thud}) { metal(0,1.42,461,.42); wood(.004,.94,204); thud(.009,.79); return .181; },
  parry({metal,strike,thud}) { metal(0,1.1,690,.66); thud(.004,.55); strike("brass",.049,1174,.91,.53); return .207; },
  guardBreak({wood,metal,thud,scatter}) {
    wood(0,1,146); metal(.006,.92,336); thud(.022); scatter(.012,.31,13,1760,1.54); metal(.14,.74,261,.36); return .21;
  },
  stunned({ring,thud,rub}) {
    thud(0,1,63); rub(0,.43,1430,180,1.63); ring(.022,.75,658,.21,.042,.019); ring(.04,.62,665,.17,.04,.017); return .186;
  },
  resolve({strike,metal,ring}) {
    metal(0,1,370); strike("brass",.06,294,.9,.68); ring(.15,.86,440,.45,0,.045); return .162;
  },
  // Cold magic rings like glass. Storms start with a dry crack and
  // leave a low rolling tail. Wisp calls use beating pairs of notes.
  lightning({scatter,thud,rub,ring}) {
    rub(0,.119,3580,820,1.45); scatter(.002,.178,18,3990,1.7); thud(.036,.87,92);
    ring(.022,.37,587,.36,.51); ring(.029,.31,880,.2,.42); return .176;
  },
  frostbind({strike,scatter,rub}) {
    rub(0,.35,600,2900,1.4,.26); scatter(.14,.34,22,3500,1.37);
    for (let i=0;i<6;i++) strike("glass",.024*i,733+i*196,.68,.41);
    return .165;
  },
  burst({rub,thud,strike}) {
    rub(0,.17,415,1710,1.7,.78); thud(.13,1.25,57); rub(.13,.415,2910,207,1.27);
    strike("brass",.157,220,.72,.36); return .206;
  },
  stormcrown({scatter,rub,thud,ring}) {
    rub(0,.29,410,2070,1.7,.74); scatter(.118,.36,32,3610,1.71); thud(.2,1.48,58);
    thud(.329,.73,87); rub(.22,.91,492,109,3.3,.13); ring(.209,1.1,147,.54,.8); return .236;
  },
  wispHum({ring,rub}) {
    ring(0,.93,392,.47,0,.16); ring(0,.86,396,.34,0,.14); rub(0,.69,950,1160,.7,.47,.13); return .053;
  },
  hex({ring,rub}) {
    ring(0,.47,660,.53,-.45,.055); ring(.018,.49,667,.43,-.47,.069);
    rub(.012,.395,1390,380,1,.38,.17); return .125;
  },
  wispPulse({ring,rub,thud}) {
    ring(0,.67,294,.52,.96,.076); ring(.045,.61,588,.34,.91,.057); rub(0,.49,560,1820,1.4,.67,.24);
    thud(.032,.52); return .151;
  },
  hexImpact({strike,rub,thud}) { strike("glass",0,783,.58,.64); rub(0,.3,2340,210,1.5); thud(.01,.84); return .144; },
  // Motion and warning calls share the same materials as contact.
  enemyFoot({foot,jingle}) { foot(0); jingle(.045,.21); return .052; },
  spiderStep({wood,scatter}) { wood(0,1,607); wood(.043,.74,784); scatter(0,.079,6,2640,1.1); return .039; },
  slither({rub,scatter}) { rub(0,.19,1650,3280,1,.45); scatter(.02,.19,11,2850,1); return .042; },
  spiderLunge({wood,scatter,rub}) {
    wood(0,.8,603); wood(.056,.64,314); scatter(.028,.14,12,2300,.8); rub(.043,.36,3750,790,1.12,.29,.35); return .142;
  },
  hiss({rub,scatter}) { rub(0,.49,1450,3510,.85,.51,.26); scatter(.079,.3,24,3770,.67); return .115; },
  spit({rub,drops}) { rub(0,.19,1570,492,1.42); drops(.012,.123,11,1.15); return .133; },
  venomImpact({rub,drops,scatter}) {
    rub(0,.27,660,2360,1.4,.14); drops(.016,.3,19,1.51); scatter(.015,.44,37,3500,1); return .144;
  },
  tailSting({rub,wood,scatter}) {
    scatter(0,.24,12,2980,1.1); wood(.034,.53,488); rub(.14,.32,990,3330,1.15,.68,.32); return .144;
  },
  iceStep({wood,strike,scatter}) {
    wood(0,.88,276); scatter(.04,.21,14,2770,1); strike("glass",.022,983,.45,.35); return .13;
  },
  dragonFlap({cut,rub}) { cut(0,.29,1,.37); rub(.042,.48,480,96,3.5,.24); return .103; },
  dragonRoar({growl,rub}) { growl(0,1.03,66,1.45); growl(.03,.89,41,.94); rub(.24,.83,910,190,1.45); return .212; },
  dragonFire({cut,crackle,thud}) { thud(.018,.64); cut(0,.32,1,.45); crackle(.036,.59,1.34); return .173; },
  fireballImpact({thud,crackle,rub}) { thud(0,1.46,63); crackle(.012,.68,1.5); rub(.01,.62,442,97,2.3); return .205; },
  barbarianAttack({growl,cut,metal}) { growl(0,.224,112); metal(.05,.41,403); cut(.145,.27,.93,.66); return .153; },
  barbarianHeavy({growl,metal,wood}) { wood(0,.86,195); growl(.03,.55,92); metal(.19,.53,312); return .179; },
  boneSweep({metal,wood,cut}) { wood(0,.74,411); metal(.066,1,346,.62); cut(.26,.35,.87,.88); return .169; },
  boneRattle({metal,wood,scatter}) { metal(0,.85,527); wood(.062,.65,367); wood(.128,.69,472); scatter(.1,.23,10,2030,1); return .14; },
  branchSnap({wood,scatter,cut}) { wood(0,1,131); scatter(.015,.22,13,2350,1.6); cut(.08,.24,.61,.63); return .137; },
  rootCharge({growl,wood,scatter}) { wood(0,.67,112); growl(.04,.529,78); scatter(.136,.28,13,1610,1.15); return .184; },
  mireSwing({drops,cut,growl}) { growl(0,.22,75); drops(.023,.22,9,.86); cut(.12,.23,.65,.64); return .141; },
  mireSlam({growl,drops,rub}) { growl(0,.56,55); drops(.09,.39,12,1.27); rub(.18,.39,290,840,1.1); return .165; },
  bellSurge({strike,rub,drops}) { strike("brass",0,147,1.34,1); rub(.026,.793,242,1430,1.69,.67); drops(.2,.56,18,.79); return .167; },
  frostCall({growl,strike}) { growl(.009,.47,163,.65); strike("glass",0,587,.89,.84); strike("glass",.14,880,.85,.62); return .158; },
  // Parchment, seals, coins, bottles and doors.
  uiMove({wood,rub}) { wood(0,.49,605); rub(0,.06,3010,1290,.97); return .055; },
  ui({rub,wood}) { rub(0,.103,2800,1150,.7); wood(.012,1,407); wood(.054,.53,769); return .092; },
  uiBack({rub,wood}) { rub(0,.147,2890,840,.86,.32); wood(.069,.54,246); return .084; },
  page({rub,scatter}) { rub(0,.29,710,3240,.84,.31); rub(.058,.24,2530,610,1.45,.46); scatter(.08,.18,13,2360,.76); return .096; },
  crowns({jingle,strike,wood}) { wood(0,.41); jingle(.007,1.04); strike("brass",.123,1396,.406,.44); return .112; },
  gather({rub,scatter,wood}) { rub(0,.24,3700,830,1,.42); scatter(.044,.22,16,2890,1.3); wood(.116,.32,540); return .087; },
  bottle({strike,drops,wood}) { strike("glass",0,1120,.42,.65); wood(.053,.38,264); drops(.044,.172,6,.53); return .097; },
  brew({strike,drops,rub}) { strike("glass",0,810,.4,.5); rub(.07,.41,593,1830,1,.55); drops(.06,.538,26,1); strike("glass",.47,1210,.58,.43); return .126; },
  potion({wood,drops,ring,strike}) {
    wood(0,.58,483); ring(.012,.086,694,.54,-.72); drops(.068,.294,17,.59);
    ring(.114,.14,295,.6,-.57); ring(.255,.126,356,.5,-.61); strike("glass",.33,1032,.42,.19); return .129;
  },
  rune({strike,rub}) {
    rub(0,.32,376,1620,.82,.58); strike("glass",.092,587,.72,.47);
    strike("glass",.177,880,.96,.32); return .137;
  },
  vault({metal,thud,rub,scatter}) {
    metal(0,.87,344); metal(.13,.7,468); rub(.133,.769,278,119,2.5,.42,.33);
    scatter(.15,.75,23,1657,.77); thud(.702,1.11,61); return .17;
  },
  cavern({foot,rub,drops,scatter}) {
    foot(0); scatter(.025,.4,14,1953,.8); rub(.016,.84,682,136,1.67,.29);
    drops(.36,.53,4,.75); return .13;
  },
  doorOpen({wood,metal,rub,ring}) {
    metal(0,.52,413,.21); wood(.038,1,184); rub(.073,.48,460,193,1.19,.41,.25);
    for(let i=0;i<13;i++) ring(.075+i*.023,.09,462-11*i,.16,.22);
    return .137;
  },
  doorClose({rub,wood,metal,thud}) { rub(0,.25,609,163,1,.53); wood(.127,1.13,162); thud(.136,.76); metal(.173,.4,615,.25); return .139; },
  trail({rub,strike}) { rub(0,.37,470,1360,1.15,.42); strike("brass",.072,879,.65,.58); return .122; },
  death({thud,metal,strike}) { thud(0); metal(.088,.46,315,.75); strike("brass",.261,109,1.48,.43); return .171; }
};
export const effectNames = Object.keys(effects);
