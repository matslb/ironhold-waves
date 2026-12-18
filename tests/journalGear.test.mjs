import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { heroBoons, journalVitals, renderJournalGear } from "../src/systems/journalGear.js";
import { helpClassGuide } from "../src/content/help.js";
import { equipmentDefs, defaultCombatTuning } from "../src/content/rpg.js";
import { guideSkills } from "../src/systems/fieldGuide.js";
import { controllerLabels } from "../src/core/controls.js";

test("every journal destination has a visible tab and its own panel, with the original 1–4 shortcuts", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const nav = html.split('id="journalTabs">')[1].split("</div>")[0];
  const tabs = [...nav.matchAll(/id="(\w+Tab)" role="tab"([^>]+)>\s*<svg[^]*?<\/svg>([^<]+)<\/button>/g)];
  assert.deepEqual(tabs.map(t => t[3]), ["Quests","Map","People","Loadout","Skills","Buffs","Mounts","Attire","Familiars"]);
  for (const [,id,attributes] of tabs) {
    const panel = attributes.match(/aria-controls="(\w+)"/)[1];
    assert.ok(html.includes('id="' + panel + '" role="tabpanel" aria-labelledby="' + id + '"'));
    assert.doesNotMatch(attributes,/hidden/);
  }
});

test("shared boons name only the current class resource, and only a Wizard gets a Draught discount", () => {
  for (const guide of helpClassGuide) {
    const entries = heroBoons(guide, {health:10, guard:4, mana:9}, 2);
    assert.equal(entries[0].value, "+10 HP · +" + (guide.character === "knight" ? 4 : 9) + " " + guide.resource);
    assert.equal(entries.length, guide.character === "wizard" ? 2 : 1);
    assert.deepEqual(heroBoons(guide, {}, 0), []);
  }
});

test("journal health and resource rounding follows the HUD for every class", () => {
  for (const {character} of helpClassGuide) {
    const player = { character, health:10.1, maxHealth:40, guard:7.8, maxGuard:character === "knight" ? 20 : 0,
      mana:12.8, maxMana:30 };
    assert.deepEqual(journalVitals(player), [[11,40], {knight:[8,20],wizard:[12,30],ranger:[12,30],sentinel:[13,30]}[character]]);
  }
});

// Render the real controls without adding a browser dependency to npm test.
function sheet(t, id) {
  const previous = globalThis.document;
  t.after(() => {
    if (previous) globalThis.document = previous;
    else delete globalThis.document;
  });
  function createElement(tag) {
    return {
      tag, children:[], dataset:{}, classList:{toggle(){}}, style:{setProperty(){}},
      get textContent() { return this.text ?? this.children.map(child => child.textContent).join(""); },
      set textContent(text) { this.text = text; this.children = []; },
      append(...children) {
        for (const child of children) {
          child.parentElement = this;
          if (this.lastElementChild) this.lastElementChild.nextElementSibling = child;
          this.lastElementChild = child;
          this.children.push(child);
        }
      },
      replaceChildren(...children) {
        this.text = undefined;
        this.children = [];
        this.append(...children.map(child => typeof child === "string" ? Object.assign(createElement("#text"),{textContent:child}) : child));
      },
      setAttribute(key, value) { this[key] = value; },
      removeAttribute(key) { delete this[key]; },
      addEventListener(key, handler) { this[key] = handler; },
      focus() { document.activeElement = this; },
      scrollIntoView() { this.scrolled = true; },
      querySelectorAll(selector) {
        const all = this.children.flatMap(child => [child,...child.querySelectorAll(selector)]);
        return all.filter(child => child.tag === selector || "." + child.className === selector);
      },
      querySelector(selector) { return this.querySelectorAll(selector)[0]; }
    };
  }
  globalThis.document = { createElement, createElementNS:(_,tag) => createElement(tag) };
  const root = createElement("div");
  root.id = id;
  return root;
}

function knight() {
  const guide = helpClassGuide.find(hero => hero.character === "knight");
  const skills = guideSkills(guide, {level:1,tuning:defaultCombatTuning}, false, controllerLabels("DualSense"));
  const kits = ["knight_arming_sword","knight_roadwarden_blade"].map(id => ({id,...equipmentDefs[id]}));
  return {guide, skills, kits, level:1, player:{health:65, maxHealth:75, guard:45, maxGuard:60},
    equipped:kits[1].id, stable:[], companions:[], apparel:[], outfits:[{id:"plain",name:"House colors"}], outfit:"plain"};
}

test("Loadout leads with the equipped weapon, reveals alternatives and links to individual skills", t => {
  const root = sheet(t,"gearPage");
  const actions = [];
  const options = {...knight(), apparel:[{id:"sash",name:"Sash"}], go:(...args)=>actions.push(args), equip:id=>actions.push(id)};
  renderJournalGear(root, options);
  assert.deepEqual(root.querySelectorAll(".gear-link").map(link=>link.textContent),["View skills ›"]);
  const [equipped, other] = root.querySelectorAll(".gear-kit");
  assert.equal(equipped.dataset.kit, options.equipped);
  assert.ok(other.parentElement.hidden);
  equipped.click();
  assert.equal(equipped["aria-expanded"],"true");
  assert.equal(other.parentElement.hidden,false);
  other.click();
  const shortcuts = root.querySelectorAll(".gear-shortcut");
  assert.equal(shortcuts[0].lastElementChild.textContent,"R2");
  assert.equal(shortcuts[2].lastElementChild.textContent,"Lv 3");
  shortcuts[2].click();
  for (const slot of root.querySelectorAll(".gear-slot")) slot.click();
  assert.deepEqual(actions, [other.dataset.kit,["skills","bash"],["attire"],["attire","outfits"],["mounts"],["familiars"]]);
  renderJournalGear(root, {...options, blocked:"Recovering"});
  assert.ok(root.querySelectorAll(".gear-kit")[1].disabled);
});

test("Attire keeps empty apparel slots out of the loadout and changes only owned apparel and outfits", t => {
  const root = sheet(t,"gearPage");
  const actions = [];
  const options = {...knight(), preview:()=>document.createElement("canvas"),
    equip:id=>actions.push(["equip",id]), dress:id=>actions.push(["dress",id])};
  renderJournalGear(root, options);
  assert.equal(root.querySelectorAll(".gear-slot").length,3);
  root.id = "attirePage";
  renderJournalGear(root, options);
  assert.equal(root.querySelector("canvas")["aria-label"],"House colors preview");
  assert.equal(root.querySelectorAll(".gear-link").length,0);
  assert.equal(root.querySelectorAll(".gear-slot").length,1);
  root.querySelector(".gear-slot").click();
  assert.equal(document.activeElement.dataset.kit,"plain");
  assert.ok(document.activeElement.scrolled);

  options.apparel.push({id:"sash",name:"Sash"});
  options.outfits.push({id:"pine",name:"Pinewatch"});
  renderJournalGear(root, options);
  const [sash,plain,pine] = root.querySelectorAll(".gear-kit");
  assert.equal(plain["aria-pressed"],"true");
  sash.click();
  pine.click();
  assert.deepEqual(actions,[["equip","sash"],["dress","pine"]]);
  renderJournalGear(root, {...options, worn:"sash", outfit:"pine", blocked:"Recovering"});
  assert.ok(root.querySelectorAll(".gear-kit")[1].disabled);
  assert.equal(root.querySelector("canvas")["aria-label"],"Pinewatch preview");
  root.querySelector(".gear-slot").click();
  assert.equal(document.activeElement.dataset.kit,"sash");
});

test("Mount gear follows the stable, links to equipped rows and uses the gear swap restriction", t => {
  const root = sheet(t,"mountsPage");
  const actions = [];
  const options = {
    stable:[{id:"horse",name:"Horse"},{id:"stag",name:"Stag"},{id:"drake",name:"Drake",disabled:true}],
    activeMount:"horse", preview:()=>document.createElement("canvas"),
    chooseMount:id=>actions.push(["mount",id]), dress:id=>actions.push(["dress",id]),
    finery:[
      {id:"saddle",category:"Coats",name:"Natural coat",equipped:true},
      {id:"unarmored",category:"Armor",name:"Travel saddle",equipped:false},
      {id:"pearl",category:"Coats",name:"River Pearl",equipped:false},
      {id:"scale",category:"Armor",name:"Windscale",equipped:true}
    ]
  };
  renderJournalGear(root, options);
  assert.equal(root.querySelector("canvas")["aria-label"],"Horse preview");
  assert.equal(root.querySelectorAll(".gear-link").length,0);
  const rows = root.querySelectorAll(".gear-kit");
  assert.deepEqual(rows.map(row=>row.dataset.kit),["horse","stag","drake","saddle","pearl","unarmored","scale"]);
  const byId = Object.fromEntries(rows.map(row=>[row.dataset.kit,row]));
  assert.ok(byId.drake.disabled);
  const slots = root.querySelectorAll(".gear-slot");
  assert.equal(slots.length,2);
  slots.forEach((slot,i)=>{
    slot.click();
    assert.equal(document.activeElement,i ? byId.scale : byId.saddle);
    assert.equal(document.activeElement["aria-disabled"],"true");
    assert.ok(document.activeElement.scrolled);
  });
  byId.stag.click();
  byId.pearl.click();
  byId.unarmored.click();
  assert.deepEqual(actions,[["mount","stag"],["dress","pearl"],["dress","unarmored"]]);
  for (const blocked of [true,false]) {
    renderJournalGear(root, {...options, blocked:blocked && "Recovering", mountBlocked:!blocked && "Dismount first"});
    const disabled = root.querySelectorAll(".gear-kit").filter(row=>row.disabled).map(row=>row.dataset.kit);
    assert.deepEqual(disabled,blocked ? ["drake","pearl","unarmored"] : ["stag","drake"]);
  }
  renderJournalGear(root, {...options, activeMount:"", stable:[{id:"horse",name:"Horse",disabled:true}]});
  assert.equal(root.querySelectorAll(".gear-slot").length,0);
  assert.equal(root.querySelectorAll(".gear-kit").length,1);
});

test("Skills exposes the bindings for the current device and a disclosure per ability", t => {
  const root = sheet(t,"skillsPage");
  const data = knight();
  renderJournalGear(root, data);
  assert.deepEqual(root.querySelectorAll("kbd").map(key=>key.textContent),["R2","L2","R1","○","L1"]);
  const face = root.querySelectorAll("kbd")[3].querySelector("span");
  assert.equal(face["aria-label"], "Circle");
  assert.equal(face.role, "img");
  assert.deepEqual(root.querySelectorAll("details").map(row=>row.dataset.skill), data.skills.map(s=>s.id));
  assert.equal(root.querySelectorAll("em").length,data.skills.filter(skill=>skill.locked).length);
});
