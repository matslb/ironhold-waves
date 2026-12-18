import test from "node:test";
import assert from "node:assert/strict";
import {readdirSync,statSync} from "node:fs";
import { recording, questSpeech, surveyed, thanks, needsHorse, trialInvitation, createVoicePlayer } from "../src/systems/npcVoices.js";
import { villagerLeads } from "../src/content/villagerLeads.js";
import { requests, drakeTrials } from "../src/content/localHelp.js";
import { npcVoiceSheets } from "../src/content/dialogue.js";

test("every resident has a greeting, and each quest stage has its own recording", () => {
  const paths = new Set();
  const check = (npc,text) => {
    const path = recording(npc,text);
    assert.ok(path,npc.name+" / "+text);
    assert.ok(statSync(new URL("../"+path,import.meta.url)).size>2000,path);
    assert.ok(!paths.has(path), path + " reused for another stage");
    paths.add(path);
  };
  for (const [name,profile] of Object.entries(villagerLeads)) {
    const questId = npcVoiceSheets[name].questId;
    const npc = {name,questId};
    check(npc,profile.greeting);
    if (questId) {
      const line = (state, progress = 0) => questSpeech({id:questId, state, progress});
      assert.equal(line("available"),requests[questId][0]);
      check(npc,line("available"));
      if (questId === "skyDrake") {
        for (const [i,trial] of drakeTrials.slice(0,-1).entries()) {
          assert.equal(line("active",i),trial.line);
          check(npc,line("active",i));
        }
      } else check(npc,line("active"));
      assert.equal(line("ready"),thanks[questId]);
      check(npc,line("ready"));
      assert.equal(line("done"),undefined);
    }
    assert.equal(recording(npc,"Is there a path?"),"");
  }
  check({name:"Sella"},surveyed);
  check({name:"Quartermaster Pell"},needsHorse);
  check({name:"Steward Bryn"},trialInvitation);
  assert.equal(paths.size,readdirSync(new URL("../assets/audio",import.meta.url)).filter(file=>file.endsWith(".mp3")).length);
});

test("Pell checks for a horse and Sella recognizes earlier journeys before acceptance", () => {
  const survey = {id:"villages",state:"available",target:3,progress:2};
  assert.equal(questSpeech(survey),requests.villages[0]);
  assert.equal(questSpeech({...survey,progress:3}),surveyed);
  assert.equal(questSpeech({...survey,progress:4,state:"ready"}),thanks.villages);
  const tack = {id:"roadwardenTack",state:"available"};
  assert.equal(questSpeech(tack,true),needsHorse);
  assert.equal(questSpeech(tack,false),requests.roadwardenTack[0]);
});

test("a late decoded line cannot interrupt another NPC, and replay, exit and mute respect the listener", async t => {
  let resolve, clicks, starts=0, stops=0;
  const pending = new Promise(done=>{resolve=done});
  const button = {dataset:{},setAttribute(){},addEventListener(_,fn){clicks=fn;}};
  const ctx = { decodeAudioData:value=>value, createBufferSource() {
    return {connect(){},disconnect(){},start(){starts++;},stop(){stops++;}};
  }};
  const audio = { levels:{voice:1} };
  t.mock.method(globalThis,"fetch",async path=>({ok:true,arrayBuffer:()=>path.includes("mira")?pending:"sample"}));
  const player = createVoicePlayer({audio,ensureAudio:()=>ctx,button});
  const say = name=>player.speak({name},villagerLeads[name].greeting);
  const early = say("Mira");
  await new Promise(done=>setImmediate(done));
  await say("Rowan");
  resolve("late");
  await early;
  assert.equal(starts,1);
  assert.equal(button.dataset.speaking,"true");
  clicks();
  assert.equal(stops,1);
  clicks();
  assert.equal(starts,2);
  player.stop();
  audio.muted=true;
  await say("Sella");
  assert.equal(starts,2);
  assert.equal(stops,2);
  assert.equal(button.hidden,true);
});
