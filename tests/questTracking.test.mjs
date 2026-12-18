import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { canTrackQuest, isAcquiredQuest } from "../src/systems/journal.js";
import { createWildQuests, wildQuestDefs } from "../src/systems/wildQuests.js";

// Exercise the handlers shared by NPC conversations, field discoveries and
// journal entries. The fake view retains the same actions the user can select.
const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
const actions = ["acceptCurrentQuest", "tracksNpc", "trackedQuest", "getQuest", "questProgressText", "objectiveProgress", "promptQuestTracking",
  "finishQuestChoice", "chooseRoute", "finishTracking", "restoreTracking", "resumeQuestRoute", "wildFeedback",
  "updateCompass", "canUpdateWildQuests", "setUiHidden", "questColor"];
const handlers = actions.map(name => {
  const start = main.indexOf("  function " + name + "(");
  assert.ok(start >= 0, name);
  return main.slice(start, main.indexOf("\n  }", start) + 4);
}).join("\n");
const noop = () => {};

function valley(view = {}) {
  const old = {id:"villages", giver:"Sella", title:"Map the Hearths", state:"active", progress:2};
  const job = {id:"herbs", giver:"Mira", title:"Greenfire Remedies", state:"available", heard:true,
    objective:"Gather greenfire herbs", progress:0, target:6};
  const wild = {...wildQuestDefs[0], type:"wild", state:"available", progress:0};
  const game = {quests:[old, job, wild], exploration:{}, dialogNpc:{name:job.giver, questId:job.id}};
  const save = {trackedQuest:old.id, guidanceSeen:true};
  const views = [], saved = [];
  const env = {
    game, isAcquiredQuest, canTrackQuest, progression:{exploration:save}, handheldMode:false,
    handheldJournal:{hidden:true}, resident:name => name === "Mira", questPrerequisiteMet:() => true,
    conversation:{render:view => views.push(view)}, dialogueVoice:{stop:noop}, stopForDialog:noop,
    saveProgress:() => saved.push(structuredClone({save, quests:game.quests})),
    playSfx:noop, playTone:noop, spawnImpact:noop, reconcileQuestProgress:noop,
    player:{group:{position:{}}}, payCrowns:noop, questPay:1, awardExplorationXp:noop, fieldXp:n=>n,
    maybeCelebrateAllQuestsComplete:noop,
    updateQuestLog:noop, updateQuestMarkers:noop, refreshDestinations:noop, showBanner:noop,
    closeQuestDialog:() => { game.dialogNpc = null; },
    ...view
  };
  const api = new Function(...Object.keys(env), "let route, waypoint, questChoice;\n" + handlers +
    "\nrestoreTracking(); return { " + actions.join(",") + ", get route(){ return route; } };")(...Object.values(env));
  return Object.assign(api, { game, save, old, job, wild, saved, views });
}

test("accepting a pinned offer saves it before the choice, then either choice preserves the other quest", () => {
  for (const pickNew of [false, true]) {
    const f = valley();
    f.chooseRoute({questId:f.job.id});
    f.acceptCurrentQuest();
    const firstSave = f.saved.at(-1);
    assert.equal(firstSave.quests[1].state, "active");
    assert.equal(firstSave.save.trackedQuest, f.old.id);
    assert.equal(f.route.questId, f.old.id);
    assert.equal(f.views[0].rows[1].detail, f.old.title);
    f.views[0].rows[pickNew ? 0 : 1].action();
    const id = pickNew ? f.job.id : f.old.id;
    assert.equal(f.saved.at(-1).save.trackedQuest, id);
    assert.equal(f.route.questId, id);
    assert.equal(f.old.progress, 2);
    assert.ok(isAcquiredQuest(f.old) && isAcquiredQuest(f.job));
    f.chooseRoute({questId:pickNew ? f.old.id : f.job.id});
    f.restoreTracking();
    assert.equal(f.route.questId, pickNew ? f.old.id : f.job.id);
  }
});

test("track later survives reload, and a temporary map pin or race never forgets the quest", () => {
  const f = valley();
  f.chooseRoute(null);
  f.acceptCurrentQuest();
  assert.equal(f.views[0].rows[1].title, "Track later");
  f.views[0].rows[1].action();
  f.restoreTracking();
  assert.equal(f.route, null);
  f.chooseRoute({questId:f.job.id});
  f.chooseRoute({point:{x:1,z:2}});
  assert.equal(f.trackedQuest(), f.job);
  f.chooseRoute(null);
  f.game.exploration.windRun = {};
  f.chooseRoute(null);
  assert.equal(f.route.questId, f.job.id);
  f.old.state = "done";
  f.finishTracking(f.old);
  f.chooseRoute({questId:f.old.id});
  assert.equal(f.trackedQuest(), f.job);
  f.job.state = "done";
  f.finishTracking(f.job);
  assert.equal(f.route, null);
  assert.equal(f.save.trackedQuest, "");
});

test("a wilderness discovery asks once, then progress cannot take back the compass", () => {
  const f = valley();
  f.game.dialogNpc = null;
  const chimes = [0, 15, 30].map(x => ({x,z:0}));
  const sites = createWildQuests({chimes}, f.game.quests);
  f.wildFeedback(sites.update(.1, chimes[0]));
  assert.equal(f.views[0].name, f.wild.title);
  f.views[0].rows[1].action();
  f.wildFeedback(sites.interact(chimes[0]));
  assert.equal(f.wild.progress, 1);
  assert.equal(f.views.length, 1);
  assert.equal(f.route.questId, f.old.id);
  f.chooseRoute({questId:f.wild.id});
  assert.equal(f.trackedQuest(), f.wild);
});

test("reading a print shows the countdown without a waypoint or a change of tracked quest", () => {
  const classes = new Set(), styles = new Map();
  const compass = {
    hidden: true,
    classList: { toggle: (name, on) => on ? classes.add(name) : classes.delete(name) },
    style: { setProperty: (key, value) => styles.set(key, value) }
  };
  const compassText = {}, printTime = {}, questDialog = { hidden: true };
  const f = valley({
    compass, compassText, printTime, questDialog, benchDialog: { hidden: true }, completionScreen: { hidden: true },
    visit: {}, signs: {}, chat: {}, document: {}, localPlayerInSharedActivity: () => false,
    currentCave: noop, currentDelve: noop
  });
  f.game.state = "playing";
  const stag = Array.from({ length: 5 }, (_, x) => ({ x: x * 12, z: 0 }));
  const quest = { ...wildQuestDefs.find(q => q.id === "stag"), state: "active", progress: 2 };
  const wild = createWildQuests({ stag }, [quest]);
  f.game.exploration.wildQuests = wild;
  wild.update(.01, stag[2]);
  wild.update(.5, stag[2]);
  f.updateCompass();
  assert.equal(compass.hidden, false);
  assert.ok(classes.has("watching"));
  assert.match(compassText.textContent, /Print 3\/5/);
  assert.equal(printTime.textContent, "0.75s");
  assert.equal(styles.get("--gust"), "40.0%");
  questDialog.hidden = false;
  f.updateCompass();
  assert.equal(compass.hidden, true);
  questDialog.hidden = true;
  wild.update(.75, stag[2]);
  f.updateCompass();
  assert.equal(compass.hidden, true);
  assert.ok(!classes.has("watching"));
  assert.equal(f.route.questId, f.old.id);
});

test("the next stag trail inherits the compass only if the previous trail was selected",()=>{
  for (const track of [true,false]) {
    const f=valley();
    const trail={id:"stag",giver:"Silver hoofprints",state:"active",reward:"redraw",rewardXp:70};
    const nextTrail={id:"stagBriar",state:"active"};
    f.game.quests.push(trail,nextTrail);
    if (track) f.chooseRoute({questId:trail.id});
    trail.state="done";
    f.wildFeedback({id:trail.id,completed:true,changed:true,nextTrail:{...nextTrail,giver:"Golden hoofprints"}});
    assert.equal(f.trackedQuest(),track ? nextTrail : f.old);
    assert.equal(f.route.questId,f.trackedQuest().id);
  }
});
