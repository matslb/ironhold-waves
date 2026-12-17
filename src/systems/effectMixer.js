import { effectNames, renderEffect, sampleRate } from "./foley.js";
import { seededRandom, smoothstep } from "../core/math.js";

const known = new Set(effectNames);
const footsteps = new Set(["grass","dirt","sand","stone","mud","horse","enemyFoot","spiderStep","slither"]);
const footstepGain = .125; // About −18 dB, including room reflections.
const movement = new Set([...footsteps,"hover","dragonFlap","wispHum"]);
const dry = new Set(["ui","uiBack","uiMove","page","crowns"]);

export function directionPan(dx, dz, yaw) {
  const right = dx*Math.cos(yaw) - dz*Math.sin(yaw);
  return .84 * right / Math.max(2,Math.hypot(dx,dz));
}

// Short early reflections, followed by a diffuse stereo tail. Share one
// return across the scene, entirely inside the effects fader.
function reflections(ctx, output) {
  const room = ctx.createConvolver();
  const impulse = ctx.createBuffer(2,Math.round(ctx.sampleRate*.67),ctx.sampleRate);
  const random = seededRandom("ironhold-stone");
  for (let c=0;c<2;c++) {
    const data = impulse.getChannelData(c);
    let low = 0;
    for (let i=0;i<data.length;i++) {
      const t = i/ctx.sampleRate;
      low += .36*(random()*2-1-low);
      if (t>.034) data[i] = low*.047*Math.exp(-8*t);
    }
    for (const [time,gain] of [[.021,.45],[.033,-.31],[.058,.21]]) {
      data[Math.floor((time+random()*.006)*ctx.sampleRate)] += gain;
    }
  }
  room.normalize = false;
  room.buffer = impulse;
  const send = ctx.createGain();
  send.gain.value = .09;
  send.connect(room).connect(output);
  return send;
}

export function effectMixer(ctx, output) {
  const clips = new Map(), nextTake = new Map(), last = new Map();
  const send = reflections(ctx,output);
  const random = seededRandom("foley-takes");
  let active = 0, remote = 0, steps = 0, space = "";
  function location(vault, town) {
    const area = vault ? "vault" : town ? "town" : "field";
    if (space === area) return;
    space = area;
    send.gain.setTargetAtTime(vault ? .45 : town ? .21 : .09,ctx.currentTime,.11);
  }
  function buffer(name,take) {
    const key = name+take;
    if (!clips.has(key)) {
      const pcm = renderEffect(name,take);
      const clip = ctx.createBuffer(1,pcm.length,sampleRate);
      clip.copyToChannel(pcm,0);
      clips.set(key,clip);
    }
    return clips.get(key);
  }

  // A group of distant footsteps cannot consume the last combat voices
  // or suppress a local cue. Throttle volleys separately on each side.
  function play(name, amount, pan = 0, distance = null) {
    if (!known.has(name)) return false;
    const step = movement.has(name), world = distance !== null;
    if (active >= 26 || (world && remote >= 17) || (step && steps >= 8)) return true;
    const key = name + (world ? pan > 0 ? "-right" : "-left" : "-self");
    const gap = step ? .075 : name === "hit" ? .08 : .045;
    if (ctx.currentTime - (last.get(key) ?? -Infinity) < gap) return true;
    last.set(key,ctx.currentTime);

    const take = nextTake.get(name) || 0;
    nextTake.set(name,(take+1)%3);
    const source = ctx.createBufferSource();
    source.buffer = buffer(name,take);
    source.playbackRate.value = 1+(random()-.5)*(step ? .13 : .053);
    const gain = ctx.createGain();
    gain.gain.value = footsteps.has(name) ? amount * footstepGain : amount;
    let out = source.connect(gain);
    if (distance > .15) {
      const air = ctx.createBiquadFilter();
      air.type = "lowpass";
      air.frequency.value = 10300 - 8500*smoothstep(.15,1,distance);
      air.Q.value = .35;
      out = out.connect(air);
    }
    if (pan && ctx.createStereoPanner) {
      const stereo = ctx.createStereoPanner();
      stereo.pan.value = pan;
      out = out.connect(stereo);
    }
    out.connect(output);
    if (!dry.has(name)) out.connect(send);
    active++;
    if (world) remote++;
    if (step) steps++;
    source.onended = () => {
      active--;
      if (world) remote--;
      if (step) steps--;
      source.disconnect();
      out.disconnect();
    };
    source.start();
    return true;
  }
  return { play, location };
}
