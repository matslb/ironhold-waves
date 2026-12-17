import { seededRandom } from "../core/math.js";

const D = 146.832;
const tau = 2 * Math.PI;
const sin = Math.sin;
const clamp = x => Math.min(1, Math.max(0,x));
const scales = { dorian: [0,2,3,5,7,9,10], aeolian: [0,2,3,5,7,8,10], major: [0,2,4,5,7,9,11] };

// A descending fifth answers the rising three-note call from the title.
// Play the same call in half time on the high passes and inside the vaults.
function song(root, mode, pace, lead, answer, bass, lines, drum = false) {
  return { root, scale: scales[mode], pace, lead, answer, bass, pulse: drum ? "tabor" : null,
    leadGain: .012, bassGain: .007, phrases: lines.map((notes,i) => ({ notes, cadence: i%2 === 1 })) };
}
export const score = {
  glowroot: song(130.81,"dorian",.42,"flute","lute",[0,3,5,0],[
    [[null,1],[2,.5],[4,.5],[6,2],[5,1],[2,3]],
    [[4,1],[5,.5],[7,.5],[6,1],[2,1],[1,2],[null,2]],
    [[2,1],[4,1],[9,2],[7,.5],[6,.5],[4,3]],
    [[5,1],[2,1],[1,2],[0,3],[null,1]]
  ]),
  amber: song(116.54,"aeolian",.29,"lute","shawm",[0,1,0,4],[
    [[0,.5],[1,.5],[4,1],[3,.5],[1,.5],[0,1],[4,2],[null,1]],
    [[5,2],[4,.5],[3,.5],[1,1],[2,2],[null,1]],
    [[0,1],[4,.5],[5,.5],[7,1],[6,1],[4,1],[3,2]],
    [[1,1],[2,1],[1,.5],[0,.5],[0,3],[null,1]]
  ],true),
  undertow: song(98,"dorian",.51,"strings","bell",[0,5,3,0],[
    [[0,3],[4,2],[2,1],[null,2]],
    [[7,1],[null,2],[4,1],[null,1],[2,3]],
    [[3,3],[6,1],[5,2],[2,2]],
    [[4,1],[null,1],[1,2],[0,2],[null,2]]
  ]),
  blackice: song(103.83,"aeolian",.31,"bell","strings",[0,5,2,4],[
    [[7,.5],[6,.5],[4,1],[2,1],[1,1],[4,2],[null,2]],
    [[0,2],[5,1],[4,1],[3,2],[1,2]],
    [[9,.5],[7,.5],[6,1],[4,1],[2,1],[5,2],[4,2]],
    [[2,1],[1,1],[0,3],[-3,2],[null,1]]
  ],true),
  overture: song(D,"dorian",.39,"flute","lute",[0,5,3,0],[
    [[0,1],[2,1],[4,2],[5,.5],[4,.5],[3,1],[2,2]],
    [[7,1],[6,.5],[5,.5],[4,1],[2,1],[1,2],[null,2]],
    [[0,.5],[2,.5],[4,1],[7,2],[9,1],[7,1],[6,2]],
    [[5,1],[4,1],[3,.5],[2,.5],[1,1],[0,3],[null,1]]
  ]),
  blueHour: song(130.81,"major",.52,"flute","bell",[0,4,5,0],[
    [[null,1],[7,1.5],[6,.5],[4,2],[2,3]],
    [[4,1],[5,1],[2,2],[1,2],[null,2]],
    [[0,1],[2,1],[4,2],[9,1],[7,3]],
    [[5,1],[4,1],[2,1],[1,1],[0,2],[null,2]]
  ]),
  cistern: song(123.47,"aeolian",.35,"lute","shawm",[0,0,5,0],[
    [[0,1],[4,.5],[3,.5],[2,2],[0,1],[1,1],[2,2]],
    [[5,1],[4,3],[0,2],[null,2]]
  ],true),
  underworks: song(110,"dorian",.48,"bell","flute",[0,3,0,4],[
    [[7,1],[null,1],[4,2],[null,1],[2,1],[1,2]],
    [[3,2],[2,2],[0,3],[null,1]],
    [[0,1],[2,1],[4,3],[null,1],[7,2]],
    [[6,2],[4,1],[3,1],[2,2],[1,2]]
  ]),
  vigil: song(110,"aeolian",.41,"lute","bell",[0,5,3,0],[
    [[0,.5],[2,.5],[4,1],[7,2],[4,1],[5,1],[4,2]],
    [[3,2],[2,1],[1,1],[0,2],[null,2]]
  ]),
  oath: song(110,"aeolian",.236,"shawm","strings",[0,0,5,4],[
    [[0,1],[4,.5],[4,.5],[7,1],[6,1],[5,2],[4,2]],
    [[3,1],[2,.5],[1,.5],[0,2],[4,1],[2,1],[1,2]],
    [[0,.5],[2,.5],[4,1],[5,1],[4,1],[7,2],[9,2]],
    [[7,1],[6,.5],[5,.5],[4,1],[2,1],[1,1],[0,3]]
  ],true)
};

// Some charts include the first few pitches of the next octave.
function octaveSteps(scale) {
  const octave = scale.indexOf(12);
  return octave > 0 ? octave : scale.length;
}
export function pitch(theme, degree) {
  const scale = theme.scale;
  const n = octaveSteps(scale);
  return theme.root * 2 ** (Math.floor(degree/n) + scale[((degree%n)+n)%n]/12);
}

// Manufacture a small sample bank locally. Detuned courses lose upper
// partials faster than the soundboard, pipes carry breath and delayed
// vibrato, and bronze has deliberately inharmonic partials.
const samples = {
  lute: [220, 2.4], flute: [330, 3.6], strings: [146.83, 4.5],
  shawm: [220, 2.8], bell: [440, 3.6], drum: [90, .9], click: [160, .28], spell: [180, .56]
};
export function sample(name, rate = 24000) {
  const [root, span] = samples[name];
  const values = new Float32Array(Math.floor(span*rate));
  const random = seededRandom("suncrest-" + name);
  let soft = 0, breath = 0;
  for (let i = 0; i < values.length; i++) {
    const t = i/rate, p = t*root*tau;
    const noise = random()*2-1;
    soft = soft*.74 + noise*.26;
    const q = p + .35*sin(t*30)*clamp(t*3);
    let v;
    if (name === "lute") {
      v = (.67*sin(p)+.38*sin(p*1.004)) * Math.exp(-2.05*t)
        + (.48*sin(2.002*p)+.24*sin(3.009*p)+.14*sin(5.01*p))*Math.exp(-6.2*t)
        + (soft+.22*sin(7.045*p))*Math.exp(-24*t);
    } else if (name === "flute") {
      v = (.85*sin(q)+.18*sin(2*q)+.095*sin(3*q)+.049*soft) * (.89+.05*sin(31*t)) + .16*soft*Math.exp(-13*t);
    } else if (name === "strings") {
      v = .63*sin(q)+.28*sin(2*q)+.18*sin(3*q)+.08*sin(4*q)+.044*sin(7*q)
        + .37*sin(p*1.004) + .19*sin(2.009*p) + soft*.024;
    } else if (name === "shawm") {
      v = .79*sin(q)+.31*sin(2*q)+.32*sin(3*q)+.1*sin(5*q)+.058*sin(7*q)+soft*.025;
    } else if (name === "bell") {
      v = (.63*sin(p)+.32*sin(2.008*p)+.27*sin(p*.5))*Math.exp(-1.85*t)
        + (.41*sin(2.72*p)+.24*sin(4.11*p)+.19*sin(6.77*p)+.1*noise)*Math.exp(-6*t);
    } else if (name === "spell") {
      // A breath gathering around two sliding voices. The upper voice
      // evaporates first, leaving room for the next cast and the hit.
      breath += (soft - breath) * .19;
      const sweep = p * .76 + 23 * (1 - Math.exp(-17 * t));
      const bloom = sin(Math.PI * clamp(t / .41)) ** 2;
      v = (1.28 * breath + .39 * sin(sweep)) * Math.exp(-6.8 * t)
        + bloom * (.13 * sin(sweep * 1.5 + 5 * t) + .06 * sin(2 * sweep + .4 * sin(t * 33)));
    } else if (name === "drum") {
      v = sin(p+6*(1-Math.exp(-51*t)))*Math.exp(-7*t)
        + .43*sin(1.54*p)*Math.exp(-14*t) + soft*.84*Math.exp(-39*t);
    } else {
      v = (soft+.28*sin(p*2.82)+.7*sin(p*1.7))*Math.exp(-36*t);
    }
    values[i] = v * clamp(t*450) * clamp((span-t)*18) * .56;
  }
  return values;
}

// Don't keep restarting the opening bar while walking along the edge of a
// town. A fight can interrupt quickly but the all-clear needs to hold.
export function musicDirector() {
  let active, pending, since;
  return function select(now, id, theme, area) {
    if (active?.id === id && active.area === area) {
      pending = null;
      return active;
    }
    if (pending !== id) {
      pending = id;
      since = now;
    }
    const delay = active?.area !== area || area !== "field" ? 0
      : id === "skirmish" ? .18 : active.id === "skirmish" ? 3 : 1.15;
    if (now - since >= delay) {
      active = { id, theme, area };
      pending = null;
    }
    return active;
  };
}

// Favor the incoming tonic or fifth. A sustained note shared by both
// scales connects the old release to the pickup in the new key.
export function commonTone(from, to) {
  const n = octaveSteps(to.scale);
  const fifth = to.scale.indexOf(7);
  for (const step of [0,fifth,...Array.from({length:n},(_,i)=>i)]) {
    if (step < 0) continue;
    const f = pitch(to, step);
    const classes = (12 + Math.round(12*Math.log2(f/from.root)) % 12) % 12;
    if (from.scale.includes(classes)) return f < 196 ? 2*f : f;
  }
  return null;
}

export function soundscape(ctx, buses) {
  const bank = new Map(), live = new Set(), scoreVoices = new Map();
  const program = ctx.createGain();
  program.connect(buses.music);
  const space = ctx.createDelay(1);
  space.delayTime.value = .196;
  const echo = ctx.createGain();
  echo.gain.value = .17;
  const rolloff = ctx.createBiquadFilter();
  rolloff.frequency.value = 1800;
  space.connect(rolloff).connect(echo).connect(program);
  echo.connect(space);
  function note(voice,hz,after,duration,gain,pan=0,bus="music") {
    if (live.size >= 64 || (bus === "music" && scoreVoices.size >= 38)) return;
    if (!bank.has(voice)) {
      const values = sample(voice);
      const clip = ctx.createBuffer(1,values.length,24000);
      clip.copyToChannel(values,0);
      bank.set(voice,clip);
    }
    const start = ctx.currentTime + after, source = ctx.createBufferSource();
    const level = ctx.createGain();
    level.gain.value = 0;
    const pluck = ["bell","drum","click","lute"].includes(voice);
    source.buffer = bank.get(voice);
    source.playbackRate.value = hz / samples[voice][0];
    const attack = Math.min(duration*.26, pluck ? .003 : voice==="strings" ? .21 : .045);
    const end = start + duration;
    level.gain.setValueAtTime(0,start);
    level.gain.linearRampToValueAtTime(gain,start+attack);
    level.gain.setValueAtTime(gain,end - Math.min(.32,duration*.37));
    level.gain.linearRampToValueAtTime(0,end);
    let out = source.connect(level);
    if (pan && ctx.createStereoPanner) {
      const pos = ctx.createStereoPanner();
      pos.pan.value = pan;
      out = out.connect(pos);
    }
    out.connect(bus === "music" ? program : buses[bus]);
    if (bus === "music") {
      out.connect(space);
      scoreVoices.set(source, {gain: level.gain, start, end});
    }
    live.add(source);
    source.onended = () => { live.delete(source); scoreVoices.delete(source); };
    source.start(start);
    source.stop(end+.01);
  }
  const random = seededRandom("western wind");
  const air = ctx.createBuffer(2, 96000, 24000);
  for (let channel = 0; channel < 2; channel++) {
    const data = air.getChannelData(channel);
    for (let i=0; i<data.length; i++) data[i] = random()*2-1;
  }
  function bed(type, hz, q, rate) {
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), level = ctx.createGain();
    source.buffer = air;
    source.loop = true;
    source.playbackRate.value = rate;
    filter.type = type;
    filter.frequency.value = hz;
    filter.Q.value = q;
    level.gain.value = 0;
    source.connect(filter).connect(level).connect(buses.ambience);
    source.start();
    return (amount, frequency = hz) => {
      level.gain.setTargetAtTime(amount,ctx.currentTime,.48);
      filter.frequency.setTargetAtTime(frequency,ctx.currentTime,.68);
    };
  }
  const wind = bed("lowpass",420,.58,.84);
  const river = bed("bandpass",1890,.67,1.3);
  const room = bed("bandpass",350,2.3,.63);
  let current = null, next = 0, index = 0, nextAccent = 0, nextMix = 0;
  let select = musicDirector(), cueUntil = 0, mixGain = 1;
  function release(seconds) {
    const now = ctx.currentTime;
    for (const [source, voice] of scoreVoices) {
      const { gain, start, end } = voice;
      // Cancel unsounded notes, preserve short natural releases and fade
      // sustained ones from their actual instantaneous envelope value.
      if (start >= now) {
        source.stop(now);
        continue;
      }
      if (end <= now + seconds) continue;
      if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(now);
      else {
        const value = gain.value;
        gain.cancelScheduledValues(now);
        gain.setValueAtTime(value,now);
      }
      gain.linearRampToValueAtTime(0,now+seconds);
      source.stop(now+seconds+.01);
    }
    scoreVoices.clear();
  }
  function hush() {
    release(.05);
    current = null;
    select = musicDirector();
    cueUntil = 0;
  }
  function update(id, requested, { night, biome, wet, mill, arena, vault, danger, dialog, town }) {
    const now = ctx.currentTime;
    const area = id === "overture" ? "menu" : vault ? "vault" : arena ? "arena" : "field";
    const selection = select(now,id,requested,area);
    const theme = selection.theme;
    const battle = selection.id === "skirmish" || (arena && danger);
    if (selection !== current) {
      const bridge = current && commonTone(current.theme,theme);
      const fade = battle ? .55 : 1.05;
      release(fade);
      if (bridge) note("strings",bridge,.01,fade+.62,.022,-.12);
      next = now + (current ? fade * .57 : .08);
      current = selection;
      index = 0;
      nextAccent = now + 1.1;
      nextMix = 0;
    }
    const target = dialog ? .44 : now < cueUntil ? .64 : 1;
    if (target !== mixGain) {
      // Duck the score already playing, including its echo, without
      // altering the user's fader or waiting for a new phrase.
      program.gain.setTargetAtTime(target,now,target < mixGain ? .07 : .48);
      mixGain = target;
    }
    if (now >= nextMix) {
      nextMix = now + .22;
      const gust = .82+.21*sin(now*.61)+.18*sin(now*1.23);
      wind((vault ? .09 : biome==="mountain" ? .21 : .11)*gust, vault ? 165 : 365+160*gust);
      river((.002 + wet*.054)*gust, vault ? 1380 : 2450);
      room(arena ? .13+.045*sin(now*3) : town ? .043 : vault ? .089 : 0, vault ? 132 : 425);
    }
    if (!arena && now >= nextAccent) {
      const pan = random()*1.4-.7;
      nextAccent = now + 2 + random()*3;
      const accent = (voice,pitch,delay,gain) => note(voice,pitch,delay,1.6,gain,pan,"ambience");
      if (vault || wet>.61) {
        const hz = 8*pitch(theme,random() < .5 ? 0 : 2);
        accent("bell",hz,0,.036);
        accent("bell",hz*1.5,.19,.019);
      } else if (mill>.08) {
        accent("click",72,0,.19*mill);
        accent("click",102,.13,.1*mill);
        nextAccent = now + 1.43;
      } else if (night || biome==="swamp") {
        for (let j=0;j<4;j++) note("flute",night ? 3240 : 547,j*.105,.068,.011,pan,"ambience");
      } else if (town || biome==="mountain") {
        accent("bell",theme.root*2,0,.046);
        accent("bell",theme.root*3,.44,.031);
      }
    }
    if (now+.16 < next) return;
    const step = Math.max(.22, theme.pace*(battle ? 1.15 : 1.36));
    const line = theme.phrases[index%theme.phrases.length];
    const lead = line.cadence && theme.answer ? theme.answer : theme.lead;
    const bass = theme.bass[index%theme.bass.length] ?? 0;
    const beats = line.notes.reduce((v,n)=>v+n[1],0);
    const start = Math.max(.01,next-now);
    const amount = battle ? 1.54 : 1.7;
    if (arena) {
      note("drum",71,start,.8,.065,-.45,"ambience");
      note("drum",77,start+step,.6,.039,.45,"ambience");
    }
    const play = (voice,degree,beat,length,gain,pan) => note(voice,pitch(theme,degree),start+step*beat,
      length*step,gain*amount,pan);
    const octave = octaveSteps(theme.scale);
    play("strings",bass-octave,0,beats+.5,theme.bassGain*3.3,-.18);
    play("strings",bass-3,.12,beats+.27,theme.bassGain*1.75,.21);
    // Harp-like alternating courses and displaced frame drum accents.
    for (let j=0; j<beats; j+=2) {
      play("lute",bass + (j%4 ? 4 : 0),j,3.3,.018,-.4);
      if (theme.pulse) note("drum",j%4 ? 108 : 78,start+step*j,.6,(j%4 ? .032 : .065)*amount,.07);
    }
    let beat=0;
    for (const [degree,length,ornament] of line.notes) {
      if (degree!==null) {
        if (ornament) play(lead,degree+octave+1,beat,.16,.016,.28);
        play(lead,degree+octave,beat+(ornament ? .15 : 0),
          length+(lead==="lute" || lead==="bell" ? 1.2 : .19),theme.leadGain*2.65,.22);
      }
      beat+=length;
    }
    index++;
    next=now+start+(beats+(!battle && index%4===0 ? 2 : 0))*step;
  }
  function cue(name, amount) {
    const play = (instrument,freq,start,gain,length=1.35) =>
      note(instrument,freq,start,length,amount*gain,0,"sfx");
    if (["revive","arrival","level","waveStart","arenaStart","arenaMilestone","arenaDefeat","arenaYield","waveClear","beacon","quest","travel","oath"].includes(name)) {
      cueUntil = ctx.currentTime + .95;
    }
    const root = current?.theme.root || D;
    switch (name) {
      case "arrival":
      case "revive":
        play("strings",root,0,.055,1.56);
        play("lute",root*1.5,.12,.059);
        play("bell",root*2,.32,.052,1.78);
        if (name === "arrival") play("flute",root*3,.53,.043,.86);
        break;
      case "arenaYield":
        play("lute",330,0,.069);
        play("lute",220,.16,.056);
        break;
      case "arenaDefeat":
        play("drum",67,0,.1);
        play("strings",146.83,.06,.075,1.7);
        play("bell",110,.29,.09,2.3);
        break;
      case "waveStart":
        play("drum",88,0,.11);
        play("drum",68,.15,.115);
        play("shawm",root,.175,.054,.59);
        break;
      case "arenaStart":
        play("bell",220,0,.13,2.8);
        play("drum",76,.08,.11);
        break;
      case "arenaMilestone":
        play("drum",77,0,.11);
        play("shawm",root*2,.24,.053,.92);
        // Fall through to the usual victory cadence.
      case "waveClear":
        [1,1.5,2].forEach((r,i)=>play("lute",root*2*r,i*.113,.07));
        break;
      case "level":
        [1,1.5,2,3].forEach((r,i)=>play(i===3 ? "bell" : "lute",root*2*r,.113*i,.068));
        play("strings",root,.025,.054,1.41);
        break;
      case "beacon":
        play("bell",root*2,0,.089,2.4);
        play("flute",root*3,.13,.048,1);
        play("bell",root*4,.37,.044,1.4);
        break;
      case "redraw":
        play("click",210,0,.081);
        play("lute",440,.016,.046,.52);
        play("lute",659,.08,.046,.48);
        break;
      case "oath":
        play("drum",72,0,.13);
        play("shawm",110,.05,.06,.77);
        break;
      case "quest":
        play("lute",root*2,0,.087);
        play("bell",root*3,.12,.064);
        break;
      case "travel":
        play("strings",root,.01,.063,1.64);
        [1,1.5,2].forEach((r,i)=>play("flute",root*2*r,.13*i,.042,.56));
        break;
      default: return false;
    }
    return true;
  }
  return { update, cue, hush };
}
