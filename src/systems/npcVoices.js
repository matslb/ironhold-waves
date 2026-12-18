import { villagerLeads } from "../content/villagerLeads.js";
import { requests, drakeTrials } from "../content/localHelp.js";

// Keep the printed line and the recording in step. Counters, free-text
// questions and other dynamic UI never go to a synthesizer or a server.
export const reminders = {
  villages: "Follow the chimney smoke into the village. I’ll ink the road once you’ve been there.",
  herbs: "Pick the glowing green stems by the lakes. The cream flowers go in the brewing pot.",
  raiders: "A spider turns a cart back as fast as a bandit. Any roaming foe counts.",
  horse: "Just south of the stables. Look for gold stalks on either side of the field.",
  spiders: "Look beyond the wells, out in the sand. Dune spiders roam all over Amber Dunes.",
  dragons: "Eyes up on the ridges. You’ll see the wings before you see the fire.",
  wisps: "Watch the lights over the planks. A lantern stays put. A wisp comes looking for you.",
  briarStalkers: "Look under the low branches. If the roots get up and follow you, that’s your quarry.",
  bogRelics: "Look for a pale green glimmer in the marsh. The old bronze still shines.",
  duneCourser: "Watch for a glint of gold out on the sand. The caches are spread across the dunes.",
  roadwardenTack: "Any mount will do for the ride. Each post counts once. Take them in any order.",
  watchBells: "North gate, garden, keep. Stand still on foot for a heartbeat at each lit seal.",
  quickstep: "Start on gold, then run for the light. Miss the time? Back to gold and try again.",
  cityWrits: "Walk a circle round the beacon. There’s a stone at each point of the compass.",
  citySanctuary: "Walk close to each lamp, east of the beacon. Your light will catch on the wick.",
  crownringTrial: "Step into the ring here. If you want out with your bonus, retire at the bell."
};

export const thanks = {
  "villages": "Three good marks. There, that’s a road I can put my name to.",
  "herbs": "Fresh greenfire! Just what I needed. Hold still a moment.",
  "raiders": "Eight in the ledger. I’ve laid out a kit for each trade. Take the lot.",
  "horse": "Hold your hand flat. Let her smell the oats. There. She’s chosen you.",
  "dragons": "Two dragons down. The high pass is ours again.",
  "skyDrake": "You won the race! Look who’s waiting for you. Go on, try the saddle.",
  "spiders": "Clear water, at last. Take a drink.",
  "duneCourser": "You brought the water back. Take my swiftest courser.",
  "wisps": "See those lights on the far bank? Just lanterns now. They made it across.",
  "bogRelics": "All three bells. I thought I’d never hear them again.",
  "briarStalkers": "Hear those saws? That’s your doing. Our smiths made you something.",
  "watchBells": "Gate, garden, keep. I could hear all three. The watch is yours.",
  "quickstep": "Quick feet! Take this, and come back to beat your time.",
  "cityWrits": "Four stones, four roads. You’ve earned a place at drill.",
  "citySanctuary": "Three little flames. I could see them from the far gate. Thank you.",
  "roadwardenTack": "Good. No slipped straps. Hold the reins a moment while I fit the new tack.",
  "crownringTrial": "Still on your feet, I see. Come collect your kit before I put you back in."
};

export const trialInvitation = "At each bell, bank your bonus or fight another wave.";
export const needsHorse = "I need a horse to fit that tack. See Rowan at the East Meadow stables first.";
export const surveyed = "Three settlements already on your map? Let me copy those routes into mine.";

export function alreadySurveyed(quest) {
  return quest?.id === "villages" && quest.state === "available" && quest.progress >= quest.target;
}

export function questSpeech(quest, locked) {
  if (locked) return needsHorse;
  if (alreadySurveyed(quest)) return surveyed;
  if (quest.state === "active") return quest.id === "skyDrake" ? drakeTrials[quest.progress]?.line : reminders[quest.id];
  if (quest.state === "ready") return thanks[quest.id];
  if (quest.state === "available") return requests[quest.id]?.[0];
}

export function recording(npc, text) {
  if (!npc || !text || !Object.hasOwn(villagerLeads,npc.name)) return "";
  const {name, questId} = npc;
  let cue;
  if (text === villagerLeads[name].greeting) cue = "greeting";
  else if (questId && text === requests[questId]?.[0]) cue = "quest";
  else if (questId && text === reminders[questId]) cue = "active";
  else if (name === "Sella" && text === surveyed) cue = "surveyed";
  else if (questId && text === thanks[questId]) cue = "ready";
  else if (name === "Brunna") cue = drakeTrials.find(trial => trial.line === text)?.cue;
  else if (name === "Quartermaster Pell" && text === needsHorse) cue = "locked";
  else if (name === "Steward Bryn" && text === trialInvitation) cue = "trial";
  return cue ? "assets/audio/" + name.toLowerCase().replaceAll(" ","-") + "-" + cue + ".mp3" : "";
}

// One source at a time. A late fetch or decode must not restart a previous
// conversation. Bound decoded PCM separately from the PWA's compressed files.
export function createVoicePlayer({audio, ensureAudio, button}) {
  const cache = new Map();
  let revision = 0, path = "", source = null;

  function status(speaking) {
    button.dataset.speaking = String(speaking);
    button.title = speaking ? "Stop voice" : "Replay line";
    button.setAttribute("aria-label",button.title);
  }

  function stop() {
    revision++;
    if (source) {
      source.onended = null;
      source.stop();
      source.disconnect();
      source = null;
    }
    status(false);
  }

  async function play() {
    const ctx = ensureAudio();
    if (!path || !ctx || audio.muted || !audio.levels.voice) return;
    const id = ++revision;
    try {
      let buffer = cache.get(path);
      if (!buffer) {
        const response = await fetch(path);
        if (!response.ok || id !== revision) return;
        buffer = await ctx.decodeAudioData(await response.arrayBuffer());
        if (id !== revision) return;
        if (cache.size >= 6) cache.delete(cache.keys().next().value);
        cache.set(path,buffer);
      }
      if (audio.muted || !audio.levels.voice) return;
      source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(audio.voice);
      source.onended = () => {
        if (id !== revision) return;
        source.disconnect();
        source = null;
        status(false);
      };
      source.start();
      status(true);
    } catch {
      // The caption and every conversation action work even without audio.
      if (id === revision) { stop(); button.hidden = true; }
    }
  }

  button.addEventListener("click", () => {
    const playing = !!source;
    stop();
    if (!playing) play();
  });
  function speak(npc, text) {
    stop();
    path = recording(npc,text);
    button.hidden = !path || audio.muted || !audio.levels.voice;
    if (!button.hidden) return play();
  }
  return {speak, stop};
}
