import { test } from "node:test";
import assert from "node:assert/strict";
import { knownQuests } from "../src/systems/journal.js";
import { renderQuests } from "../src/systems/journalPages.js";

function element(tag) {
  return {
    tag, children: [], dataset: {}, style: {setProperty(key,value) { this[key] = value; }},
    append(child) { this.children.push(child); },
    replaceChildren() { this.children = []; },
    setAttribute(key, value) { this[key] = value; },
    addEventListener(key, action) { this[key] = action; },
    querySelector(tag) { return this.children.find(child => child.tag === tag); }
  };
}

function journal(t) {
  const previous = globalThis.document;
  t.after(() => {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  });
  const list = element("div"), archive = element("details"), heading = element("h3");
  archive.append(element("summary"));
  const nodes = { questEntries:list, questSummary:heading, completedBook:archive, completedList:element("div") };
  globalThis.document = {
    createElement: element,
    getElementById: id => nodes[id] || list.children.find(child => child.id === id)
  };
  const quests = [
    {id:"horse", title:"Wild oats", state:"available", heard:true, giver:"Rowan"},
    {id:"raiders", title:"Roads", state:"ready", giver:"Torren"},
    {id:"herbs", title:"Greenfire", state:"active", objective:"Gather", progress:3, target:6},
    {id:"spiders", state:"available", heard:false},
    {id:"chimes", state:"done", rewardXp:45, title:"The Hill’s Reply", giver:"Hillside chimes"}
  ];
  const selections = [];
  function draw(trackedId, route = {questId:trackedId}) {
    renderQuests({
      quests: knownQuests(quests, () => true, trackedId), completed: quests.filter(q => q.state === "done"),
      trackedId, route, xp: () => 12, select: choice => selections.push(choice)
    });
    return list.children;
  }
  return { heading, archive, draw, selections, done:nodes.completedList };
}

test("selecting an acquired quest moves tracking and keeps ready quests selectable", t => {
  const { heading, archive, draw, selections } = journal(t);
  const [current, ready, offers] = draw("herbs");
  assert.equal(heading.textContent, "2 quests");
  assert.equal(current.dataset.entry, "herbs");
  assert.equal(current.querySelector("span").textContent, "Tracking");
  assert.equal(current.querySelector("i").style["--done"], "50%");
  assert.equal(ready.querySelector("small").textContent, "Return to Torren");
  assert.equal(ready.querySelector("span").textContent, "Track");
  assert.equal(offers.querySelector("summary").textContent, "Offers · 1");
  assert.equal(archive.querySelector("summary").textContent, "Completed quests & rewards · 1");
  ready.click();
  const [next, old] = draw(selections[0].questId);
  assert.equal(next.dataset.entry, "raiders");
  assert.equal(next["aria-pressed"], "true");
  assert.equal(old["aria-pressed"], "false");
  next.click();
  assert.deepEqual(selections, [{questId:"raiders"}, {questId:"raiders"}]);
});

test("pinning a heard offer leaves it in Offers and lets the player resume their quest", t => {
  const { draw, selections } = journal(t);
  const book = draw("herbs").at(-1);
  assert.ok(!book.open);
  book.open = true;
  book.querySelector("button").click();
  const [tracked, , offers] = draw("herbs", selections[0]);
  assert.equal(offers, book);
  assert.ok(offers.open);
  assert.equal(offers.querySelector("button").querySelector("span").textContent, "Pinned");
  assert.equal(tracked.querySelector("span").textContent, "Resume");
  tracked.click();
  assert.deepEqual(selections, [{questId:"horse"}, {questId:"herbs"}]);
});

test("all offers and tasks show complete rewards before changing tracking", t => {
  const {draw, selections} = journal(t);
  const [current, ready, offers] = draw("herbs");
  assert.match(current.querySelector("em").textContent, /12 XP · 15 crowns/);
  assert.match(current.querySelector("em").querySelector("b").textContent, /\+12 max HP · Full heal/);
  assert.match(ready.querySelector("em").querySelector("b").textContent, /4 road kits · \+8/);
  assert.match(offers.querySelector("button").querySelector("em").querySelector("b").textContent, /horse · \+20% on roads/);
  assert.deepEqual(selections, []);
});

test("completed rewards use base XP and open the specific item or boon without tracking", t => {
  const {done} = journal(t);
  const opened = [];
  const completed = [
    {id:"roadwardenTack", title:"Shoes for the Long Road", giver:"Quartermaster Pell", rewardXp:65},
    {id:"briarStalkers", title:"Rootmaws", giver:"Edda Thorn", rewardXp:70}
  ];
  renderQuests({quests:[], completed, character:"wizard", level:1, xp:n=>n*1.2,
    viewReward:(tab,item)=>opened.push([tab,item]), select:()=>assert.fail("unexpected route change")});
  const [pell, edda] = done.children;
  assert.equal(pell.querySelector("header").querySelector("b").textContent, "65 base XP · 15 crowns");
  assert.equal(pell.querySelector("div").querySelector("span").textContent, "Roadwarden Tack · +8% horse speed");
  pell.querySelector("div").querySelector("button").click();
  const [,weapon,perk,instant] = edda.children;
  assert.match(weapon.querySelector("span").textContent, /Weapon Lv 15.*One weapon per class/);
  assert.match(perk.querySelector("span").textContent, /Briarfall Pathcraft · \+4 max HP · \+5 max Magica/);
  assert.match(instant.querySelector("span").textContent, /Full restore · 32 HP potion drop/);
  assert.equal(instant.querySelector("button"), undefined);
  weapon.querySelector("button").click();
  perk.querySelector("button").click();
  assert.deepEqual(opened,[["mountsTab","roadwarden_tack"],["gearTab","wizard_briar_focus"],["buffsTab","briarStalkers"]]);
});
