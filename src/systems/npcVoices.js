import { villagerLeads } from "../content/villagerLeads.js";
import { requests, drakeTrials } from "../content/localHelp.js";

// Keep the printed line and the recording in step. Counters, free-text
// questions and other dynamic UI never go to a synthesizer or a server.
export const thanks = {
  "villages": "Three settlements. Good work. Here, take this for the road.",
  "herbs": "Fresh greenfire! Just what I needed. Hold still a moment.",
  "raiders": "The carts made it through. Pick out a weapon. You’ve earned it.",
  "horse": "Easy now. Let him smell the oats. There, he’s yours.",
  "dragons": "Two dragons down. The high pass is ours again.",
  "skyDrake": "You won the race! Look who’s waiting for you. Go on, try the saddle.",
  "spiders": "Clear water, at last. Take a drink.",
  "duneCourser": "You brought the water back. Take my swiftest courser.",
  "wisps": "The lights are gone. We can cross the marsh again.",
  "bogRelics": "All three bells. I thought I’d never hear them again.",
  "briarStalkers": "I can hear the saws again. Here’s your share.",
  "watchBells": "Gate, garden, keep. I could hear all three. The watch is yours.",
  "quickstep": "Quick feet! Take this, and come back to beat your time.",
  "cityWrits": "You know all four roads. Time to learn the drill.",
  "citySanctuary": "Look. The whole street is lit again. Thank you.",
  "roadwardenTack": "Good riding. Let me fit the new tack.",
  "crownringTrial": "You stood your ground. Claim your prize!"
};

export const trialInvitation = "At each bell, bank your bonus or fight another wave.";
export const needsHorse = "You’ll need a horse first.";

export function recording(npc, text) {
  if (!npc || !text || !Object.hasOwn(villagerLeads,npc.name)) return "";
  const {name, questId} = npc;
  let cue;
  if (text === villagerLeads[name].greeting) cue = "greeting";
  else if (questId && text === requests[questId]?.[0]) cue = "quest";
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
