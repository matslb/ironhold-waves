import test from "node:test";
import assert from "node:assert/strict";
import { createWildQuests, wildQuestDefs } from "../src/systems/wildQuests.js";
import { knownQuests } from "../src/systems/journal.js";

const line = (count, z) => Array.from({ length: count }, (_, i) => ({ x: 50 + i * 16, y: 40 - i * 4, z }));
const sites = { chimes: line(3, 20), lanterns: line(4, 100), stag: line(5, 200), stagBriar: line(5, 300), stagCrown: line(5, 400) };

function start(saved = {}) {
  const quests = wildQuestDefs.map(def => ({ ...def, progress: 0, state: "available", heard: false, ...saved[def.id] }));
  const [chimes, lanterns, stag] = quests;
  const wild = createWildQuests(sites, quests);
  return { wild, quests, chimes, lanterns, stag };
}

test("the journal learns only the nearby quest, without a village offer or a map spoiler", () => {
  const { wild, quests, chimes } = start();
  const far = { x: 0, z: 0 };
  assert.equal(wild.update(1, far), undefined);
  assert.equal(wild.prompt(far), "");
  assert.equal(wild.interact(far), undefined);
  for (const quest of quests) {
    assert.equal(wild.target(quest), null);
    assert.equal(wild.hint(quest), "");
  }
  assert.deepEqual(knownQuests(quests, () => true), []);
  const approach = { x: sites.chimes[2].x, z: sites.chimes[2].z + 7 };
  const event = wild.update(.1, approach);
  assert.ok(event.discovered && event.changed && chimes.heard);
  assert.equal(wild.update(.1, approach), undefined);
  assert.equal(wild.prompt(approach), "");
  assert.deepEqual(knownQuests(quests, () => true), [chimes]);
  assert.equal(wild.target(chimes), sites.chimes[0]);
  assert.match(wild.hint(chimes), /low/);
  const missing = createWildQuests(null, quests);
  assert.equal(missing.target(chimes), null);
  assert.equal(missing.update(1, approach), undefined);
});

test("chimes have audible and written cues, forgiving repeats and one completion", () => {
  const { wild, chimes } = start();
  const [low, middle, high] = sites.chimes;
  const first = wild.interact({ ...low, x: low.x + 3, y: 0 });
  assert.ok(first.discovered && first.changed);
  assert.equal(first.point, low);
  assert.match(first.text, /high/);
  wild.interact(low);
  assert.equal(chimes.progress, 1);
  const wrong = wild.interact(middle);
  assert.ok(wrong.changed);
  assert.match(wrong.text, /low/);
  assert.equal(chimes.progress, 0);
  wild.interact(low);
  const second = wild.interact(high);
  assert.match(second.text, /middle/);
  wild.interact(low);
  assert.equal(chimes.progress, 1);
  const resumed = start({ chimes });
  assert.equal(resumed.wild.target(resumed.chimes), high);
  resumed.wild.interact(high);
  const last = resumed.wild.interact(middle);
  assert.ok(last.completed && last.changed);
  assert.ok(first.note < last.note && last.note < second.note);
  assert.equal(resumed.chimes.state, "done");
  assert.equal(resumed.wild.prompt(low), "");
  assert.equal(resumed.wild.interact(middle), undefined);
  assert.equal(resumed.wild.target(resumed.chimes), null);
});

test("lanterns require the ember in order and relight from a saved checkpoint", () => {
  const { wild, lanterns } = start();
  const [source, a, b, c] = sites.lanterns;
  wild.update(.1, c, { mounted: true });
  assert.equal(wild.target(lanterns), source);
  assert.equal(wild.prompt(source), "");
  wild.interact(source);
  assert.equal(wild.emberSeconds, 0);
  wild.update(.1, source);
  assert.equal(wild.prompt(source), "Take ember");
  assert.ok(wild.interact(source).changed);
  assert.equal(wild.emberSeconds, 10);
  assert.equal(wild.target(lanterns), a);
  assert.equal(wild.prompt(a), "Light lantern");
  wild.interact(b);
  assert.equal(lanterns.progress, 0);
  assert.match(wild.update(7, a).text, /3s/);
  assert.equal(wild.update(1, a), undefined);
  assert.ok(wild.interact(a).changed);
  assert.equal(lanterns.progress, 1);
  assert.equal(wild.emberSeconds, 10);
  assert.ok(wild.update(11, b).changed);
  assert.equal(wild.target(lanterns), a);
  wild.interact(b);
  assert.equal(lanterns.progress, 1);
  wild.interact(a);
  wild.update(.1, b, { mounted: true });
  assert.equal(wild.emberSeconds, 0);
  wild.interact(a, { mounted: false });
  wild.interact(b);
  const resumed = start({ lanterns });
  assert.equal(resumed.wild.emberSeconds, 0);
  assert.equal(resumed.wild.target(resumed.lanterns), b);
  resumed.wild.interact(b);
  const last = resumed.wild.interact(c);
  assert.ok(last.completed && last.changed);
  assert.equal(resumed.lanterns.progress, 3);
  assert.equal(resumed.lanterns.state, "done");
  assert.equal(resumed.wild.emberSeconds, 0);
  assert.equal(resumed.wild.interact(c), undefined);
});

test("the silver trail rewards stillness, ignores camera and altitude, and never advances on taps", () => {
  const { wild, stag } = start();
  const [first, second] = sites.stag;
  assert.equal(wild.update(.1, second), undefined);
  const discover = wild.update(.1, first, { mounted: true });
  assert.ok(discover.discovered && discover.changed);
  wild.update(3, first, { mounted: true });
  assert.equal(stag.progress, 0);
  assert.equal(wild.prompt(first), "");
  for (let i = 0; i < 5; i++) wild.interact(first, {});
  assert.equal(stag.progress, 0);
  for (const interrupt of [{ mounted: true }, { attacking: true }, { rolling: true }]) {
    wild.update(.1, first);
    wild.update(.6, first);
    assert.ok(wild.stillness > 0 && wild.stillness < 1);
    wild.update(1, first, interrupt);
    assert.equal(wild.stillness, 0);
    assert.equal(wild.printSecondsLeft, 0);
  }
  const moving = { ...first };
  for (let i = 0; i < 40; i++) {
    moving.x += .05;
    wild.update(.1, moving);
  }
  assert.equal(stag.progress, 0);
  wild.update(.1, first);
  wild.update(.7, { ...first, x: first.x + .05 });
  const mark = wild.update(.6, { ...first, y: 0 }, { yaw: Math.PI });
  assert.ok(mark.changed && !mark.completed);
  assert.equal(wild.target(stag), second);
  wild.update(.1, second);
  wild.update(.7, second);
  const resumed = start({ stag });
  assert.equal(resumed.wild.stillness, 0);
  for (const point of sites.stag.slice(1)) {
    resumed.wild.update(.1, point);
    const event = resumed.wild.update(1.3, point);
    assert.equal(event.point, point);
    assert.equal(!!event.completed, point === sites.stag.at(-1));
  }
  assert.equal(resumed.stag.state, "done");
  assert.equal(resumed.wild.update(3, sites.stag.at(-1)), undefined);
});

test("three trails must be followed in order, and the last print grants the stag once",()=>{
  const {wild,quests}=start();
  assert.equal(wild.trail.id,"stag");
  assert.equal(wild.update(.1,sites.stagCrown[0]),undefined);
  assert.equal(wild.interact(sites.stagBriar[0]),undefined);
  assert.equal(wild.startTrail().state,"active");
  assert.equal(wild.startTrail(),wild.trail);
  for (const [index,id] of ["stag","stagBriar","stagCrown"].entries()) {
    const quest=wild.trail;
    assert.equal(quest.id,id);
    assert.equal(quest.state,"active");
    assert.ok(quest.heard);
    assert.deepEqual(knownQuests(quests,()=>true),[quest]);
    const path=sites[id];
    for (const [i,point] of path.entries()) {
      assert.equal(wild.target(quest),point);
      wild.update(.01,point);
      wild.update(1.3,point,{mounted:true});
      assert.equal(quest.progress,i);
      wild.update(.01,point);
      assert.equal(wild.printSecondsLeft, 1.25);
      wild.update(.5, point);
      assert.equal(wild.printSecondsLeft, .75);
      assert.equal(wild.stillness, .4);
      const event=wild.update(.75,point);
      assert.equal(wild.printSecondsLeft, 0);
      assert.equal(event.earnedStag===true,index===2 && i===4);
      if (i===4) {
        assert.equal(quest.state,"done");
        assert.equal(event.nextTrail,wild.trail);
      }
    }
  }
  assert.equal(wild.trail,undefined);
  assert.equal(wild.startTrail(),undefined);
  assert.equal(wild.update(3,sites.stagCrown.at(-1)),undefined);
});

test("a legacy redraw counts as trail one, and a reload keeps the last complete print",()=>{
  const first={state:"done",progress:5};
  const resumed=start({stag:first});
  assert.equal(resumed.wild.trail.id,"stagBriar");
  assert.equal(resumed.wild.target(resumed.wild.trail),sites.stagBriar[0]);
  const midway=start({stag:first,stagBriar:{state:"active",progress:3}});
  assert.equal(midway.wild.target(midway.wild.trail),sites.stagBriar[3]);
  assert.equal(midway.wild.stillness,0);
  assert.equal(midway.wild.interact(sites.stag[0]),undefined);
  assert.equal(midway.wild.interact(sites.stagCrown[0]),undefined);
});
