import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { effectNames, renderEffect, sampleRate } from "../src/systems/foley.js";
import { effectMixer, directionPan } from "../src/systems/effectMixer.js";
import { enemyMove } from "../src/systems/enemyTactics.js";

test("effects have distinct recordings, silent edges and headroom across takes",()=>{
  const unique = new Set();
  let bytes = 0;
  for (const name of effectNames) {
    for (let take=0;take<3;take++) {
      const data = renderEffect(name,take);
      const peak = data.reduce((m,v)=>Math.max(m,Math.abs(v)),0);
      assert.ok(peak > .015 && peak < .25, name);
      assert.ok(Math.abs(data[0])+Math.abs(data.at(-1)) < .00001,name);
      assert.ok(data.length > .04*sampleRate && data.length < 1.8*sampleRate,name);
      const hash = createHash("sha256").update(data).digest("hex");
      assert.ok(!unique.has(hash),name);
      unique.add(hash);
      bytes += data.byteLength;
    }
  }
  assert.ok(bytes<16*1024*1024);
  assert.deepEqual(renderEffect("grass",1),renderEffect("grass",1));
  assert.equal(renderEffect("__proto__"),null);
});

test("each enemy warns before release and distinct melee windups can be heard",()=>{
  const sounds = new Set(effectNames);
  for (const type of ["barbarian","bonewarden","bogLurker","briarBeast","frostHart","sunScorpion","bellDiver"]) {
    const swing = attackType=>enemyMove({type,state:"attack",attackType}).warning;
    assert.ok(sounds.has(swing("slash")) && sounds.has(swing("heavy")),type);
    assert.notEqual(swing("heavy"),swing("slash"),type);
  }
  for (const [type,state] of [["dragon","fire"],["sandViper","spit"],["sunScorpion","spit"],
    ["wisp","pulse"],["wisp","hex"],["banditArcher","draw"],["spider","lunge"]]) {
    const move=enemyMove({type,state});
    assert.ok(sounds.has(move.warning),state);
    if (move.ranged) {
      assert.ok(sounds.has(move.sound),state);
      assert.notEqual(move.warning,move.sound);
    }
  }
});

test("literal cues and every playable attack route to foley or the score",()=>{
  const read = path=>readFileSync(new URL("../src/"+path,import.meta.url),"utf8");
  const main = read("main.js");
  const musical = [...read("systems/soundscape.js").matchAll(/case "([^"]+)"/g)].map(m=>m[1]);
  const names = new Set([...musical,...effectNames]);
  for (const [,name] of main.matchAll(/(?:playSfx\(|playPositionalSfx\(|impactSfx: |sfx: )"([^"]+)"/g)) {
    assert.ok(names.has(name),name);
  }
  for(const name of ["slash","bash","resolve","sweep","arrow","roll","pierce","parting","heartseeker",
    "lightning","burst","frostbind","stormcrown","thrust","shove","moulinet","hook","skewer"]) {
    assert.ok(names.has(name),name);
  }
});

function fixture() {
  const voices=[], gains=[], pans=[], filters=[];
  const node = () => ({connect(dest){ return dest; },disconnect(){}});
  const ctx = {
    currentTime:0, sampleRate,
    createBuffer(channels,n) {
      const data = Array.from({length:channels},()=>new Float32Array(n));
      return {copyToChannel(a,i){data[i].set(a);}, getChannelData:i=>data[i]};
    },
    createGain(){
      const gain={setTargetAtTime(value){this.value=value;}};
      gains.push(gain);
      return {...node(),gain};
    },
    createConvolver:node,
    createBiquadFilter(){const frequency={};filters.push(frequency);return {...node(),frequency,Q:{}};},
    createStereoPanner(){const pan={};pans.push(pan);return {...node(),pan};},
    createBufferSource(){return {...node(),playbackRate:{},start(){voices.push(this);}};}
  };
  return {mix:effectMixer(ctx,node()),ctx,voices,gains,pans,filters};
}

test("listener-relative panning, distant rolloff and indoor reflections follow the scene",()=>{
  const {mix,pans,filters,gains}=fixture();
  const right=directionPan(4,0,0), left=directionPan(4,0,Math.PI);
  assert.ok(right>.7 && left<-.7);
  assert.equal(directionPan(0,0,0),0);
  mix.play("spit",1,right,.3);
  mix.play("spit",1,left,.9);
  assert.deepEqual(pans.map(p=>p.value),[right,left]);
  assert.ok(filters[0].value>filters[1].value);
  const field=gains[0].value;
  mix.location(false,true);
  const room=gains[0].value;
  mix.location(true,false);
  assert.ok(gains[0].value>room && room>field);
});

test("local and spatial footsteps sit 18 dB below the previous mix without lowering other cues",()=>{
  for (const name of ["grass","dirt","sand","stone","mud","horse","enemyFoot","spiderStep","slither"]) {
    const {mix,gains}=fixture();
    mix.play(name,1);
    assert.equal(gains.at(-1).value,.125,name);
    mix.play(name,.5,-.3,.4);
    assert.equal(gains.at(-1).value,.0625,name);
  }
  const {mix,gains}=fixture();
  for (const name of ["hover","dragonFlap","wispHum","slash","parry","roll","ui"]) {
    assert.ok(mix.play(name,.8));
    assert.equal(gains.at(-1).value,.8,name);
  }
});

test("crowded steps leave space for combat and repeated sounds reuse the three buffers",()=>{
  const {mix,ctx,voices}=fixture();
  for(let i=0;i<30;i++){
    ctx.currentTime+=.1;
    mix.play("enemyFoot",.5,.2,.45);
  }
  assert.equal(voices.length,8);
  assert.notEqual(voices[0].buffer,voices[1].buffer);
  assert.equal(voices[0].buffer,voices[3].buffer);
  mix.play("parry",1);
  mix.play("parry",1);
  assert.equal(voices.length,9);
  assert.equal(mix.play("level",1),false);
  voices[0].onended();
  mix.play("grass",1);
  assert.equal(voices.length,10);
});
