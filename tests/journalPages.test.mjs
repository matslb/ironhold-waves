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
    {id:"chimes", state:"done", title:"The Hill’s Reply", giver:"Hillside chimes"}
  ];
  const selections = [];
  function draw(trackedId, route = {questId:trackedId}) {
    renderQuests({
      quests: knownQuests(quests, () => true, trackedId), completed: quests.filter(q => q.state === "done"),
      trackedId, route, xp: () => 12, select: choice => selections.push(choice)
    });
    return list.children;
  }
  return { heading, archive, draw, selections };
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
  assert.equal(archive.querySelector("summary").textContent, "Completed · 1");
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
