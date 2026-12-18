import test from "node:test";
import assert from "node:assert/strict";
import {readdirSync,statSync} from "node:fs";
import { recording, thanks, needsHorse, trialInvitation, createVoicePlayer } from "../src/systems/npcVoices.js";
import { villagerLeads } from "../src/content/villagerLeads.js";
import { requests, drakeTrials } from "../src/content/localHelp.js";
import { npcVoiceSheets } from "../src/content/dialogue.js";

test("every resident has a greeting, and each quest has a spoken offer and hand-in", () => {
  const paths = new Set();
  const check = (npc,text) => {
    const path = recording(npc,text);
    assert.ok(path,npc.name+" / "+text);
    assert.ok(statSync(new URL("../"+path,import.meta.url)).size>2000,path);
    paths.add(path);
  };
  for (const [name,profile] of Object.entries(villagerLeads)) {
    const questId = npcVoiceSheets[name].questId;
    const npc = {name,questId};
    check(npc,profile.greeting);
    if (questId) {
      check(npc,requests[questId][0]);
      check(npc,thanks[questId]);
    }
    assert.equal(recording(npc,"Is there a path?"),"");
  }
  check({name:"Quartermaster Pell"},needsHorse);
  check({name:"Steward Bryn"},trialInvitation);
  assert.equal(paths.size,Object.keys(villagerLeads).length+2*Object.keys(requests).length+2);
  for (const {line} of drakeTrials.slice(0,-1)) check({name:"Brunna",questId:"skyDrake"},line);
  assert.equal(paths.size,readdirSync(new URL("../assets/audio",import.meta.url)).filter(file=>file.endsWith(".mp3")).length);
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
