import { changeWeaponSlot } from "../src/systems/weaponSlots.js";
import { familiars } from "../src/systems/familiars.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { heroBoons, journalVitals, renderJournalGear, updateJournalVitals } from "../src/systems/journalGear.js";
import { rideSpeed, roadwardenTack } from "../src/systems/mounts.js";
import { helpClassGuide } from "../src/content/help.js";
import { equipmentDefs, defaultCombatTuning, trainedTuning } from "../src/content/rpg.js";
import { weaponHighlights } from "../src/systems/weaponHighlights.js";
import { weaponReadout } from "../src/systems/weaponStats.js";
import { guideSkills } from "../src/systems/fieldGuide.js";
import { controllerLabels } from "../src/core/controls.js";

test("all journal tabs are visible from the start with their own panels and shortcuts", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const nav = html.split('id="journalTabs">')[1].split("</div>")[0];
  const tabs = [...nav.matchAll(/id="(\w+Tab)" role="tab"([^>]+)>\s*<svg[^]*?<\/svg>([^<]+)<\/button>/g)];
  assert.deepEqual(tabs.map(t => t[3]), ["Quests","Map","People","Loadout","Skills","Buffs","Mounts","Attire","Familiars"]);
  for (const [,id,attributes] of tabs) {
    const panel = attributes.match(/aria-controls="(\w+)"/)[1];
    assert.ok(html.includes('id="' + panel + '" role="tabpanel" aria-labelledby="' + id + '"'));
    assert.doesNotMatch(attributes, /hidden/);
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
  const kits = ["knight_arming_sword","knight_roadwarden_blade"].map(id =>
    weaponReadout(id,guide,1,{...defaultCombatTuning,...equipmentDefs[id].tuning},
      {maxHealth:75,maxGuard:60,kitMoveSpeedMul:1}));
  return {guide, skills, kits, weaponSlots:[kits[1].id,"","","",""], level:1, thumbnail:()=>document.createElement("canvas"), preview:()=>document.createElement("canvas"), player:{health:65, maxHealth:75, guard:45, maxGuard:60},
    equipped:kits[1].id, stable:[], companions:[], apparel:[], outfits:[{id:"plain",name:"House colors"}], outfit:"plain"};
}

test("Loadout previews owned weapons and their stats separately from equipping, even during recovery", t => {
  const root = sheet(t,"gearPage"), actions = [];
  const options = {...knight(), apparel:[{id:"sash",name:"Sash"}], equip:id=>actions.push(id)};
  renderJournalGear(root, options);
  for (const cls of ["gear-link","gear-hero","gear-shortcut","gear-slot"]) assert.equal(root.querySelector("."+cls),undefined);
  const [other, equipped] = root.querySelectorAll(".weapon-tile");
  assert.equal(equipped.dataset.kit,options.equipped);
  assert.equal(equipped["aria-pressed"],"true");
  assert.equal(root.querySelectorAll("canvas").length,3);
  assert.match(root.querySelector(".weapon-title").textContent,/Weapon Lv 3.*Roadwarden Blade/);
  assert.match(root.querySelector(".weapon-upgrade").textContent,/Upgrade at hero Lv 5/);
  assert.equal(root.querySelector(".weapon-stats").children.length,3);
  assert.equal(root.querySelector(".weapon-info").open,false);
  root.querySelector(".weapon-info").open = true;
  other.click();
  assert.equal(root.querySelector("canvas")["aria-label"],"Arming Sword preview");
  assert.equal(root.querySelector(".weapon-info").open,true);
  assert.match(root.querySelector(".weapon-info").textContent,/3.08 m → 2.75 m/);
  assert.deepEqual(actions,[]);
  root.querySelector(".weapon-equip").click();
  root.querySelector(".gear-kit").click();
  assert.deepEqual(actions,[other.dataset.kit,"sash"]);
  renderJournalGear(root, {...options, inspected:other.dataset.kit, blocked:"Recovering"});
  assert.equal(root.querySelector(".weapon-tile")["aria-pressed"], "true");
  assert.ok(root.querySelector(".weapon-equip").disabled);
  assert.ok(root.querySelector(".gear-kit").disabled);
});

test("Loadout shows only the selected weapon’s effect and keeps the equipped stat comparison", t => {
  const root = sheet(t,"gearPage"), data = knight();
  const equipped = "knight_gale", inspected = "knight_storm";
  const kits = [equipped, inspected, "knight_arming_sword"].map(id =>
    weaponReadout(id, data.guide, 10, trainedTuning(equipmentDefs[id], [], 10),
      {maxHealth:120, maxGuard:100, kitMoveSpeedMul:1}));
  renderJournalGear(root, {...data, level:10, kits, equipped, inspected});
  const effects = root.querySelectorAll(".weapon-effect");
  assert.equal(effects.length, 1);
  const [arc] = effects;
  assert.equal(arc.dataset.affix, "storm");
  assert.match(arc.textContent, /Lightning arc.*32–36 damage across 2 foes.*5 m.*10 damage/);
  const stats = root.querySelector(".weapon-stats");
  assert.equal(stats.querySelector(".weapon-baseline").textContent, "Equipped 2.55 m");
  const slash = stats.querySelector("strong");
  assert.equal(slash.textContent, "22–26");
  assert.equal(slash.dataset.comparison, undefined);
  root.querySelectorAll(".weapon-tile").find(tile => tile.dataset.kit === equipped).click();
  assert.equal(root.querySelectorAll(".weapon-effect").length, 1);
  assert.match(root.querySelector(".weapon-effect").textContent, /Knockback.*10 Guard up close.*2 m.*push foes back.*4 extra Guard/);
  root.querySelectorAll(".weapon-tile").find(tile => tile.dataset.kit === "knight_arming_sword").click();
  assert.equal(root.querySelectorAll(".weapon-effect").length, 0);
  assert.ok(root.querySelector(".weapon-traits"));
});

test("shop highlights use the same three values and comparisons as the journal", t => {
  const root = sheet(t,"gearPage");
  const data = knight();
  const [selected, equipped] = data.kits;
  renderJournalGear(root, {...data, inspected:selected.id});
  const journal = root.querySelector(".weapon-stats");
  const shop = weaponHighlights(selected,equipped,"vs ");
  const highlights = group => group.children.map(cell => {
    const value = cell.querySelector("strong");
    return [cell.children[0].textContent, value.textContent, value.dataset.comparison];
  });
  assert.deepEqual(highlights(shop), highlights(journal));
  assert.equal(shop.querySelector(".weapon-baseline").textContent, "vs 21–25");
  assert.equal(weaponHighlights(equipped,equipped,"vs ").querySelector(".weapon-baseline"), undefined);
});

test("Only selected values change color, accounting for costs, cooldowns and stun duration", t => {
  const root = sheet(t,"gearPage");
  function compare(hero, equipped, inspected) {
    const guide = helpClassGuide.find(entry => entry.character === hero);
    const kits = [equipped, inspected].map(id => {
      const tuning = trainedTuning(equipmentDefs[id], [], 15);
      return weaponReadout(id, guide, 15, tuning, {maxHealth:80, maxGuard:70, manaRegen:12, kitMoveSpeedMul:tuning.kitMoveSpeedMul});
    });
    renderJournalGear(root, {...knight(), guide, kits, equipped, inspected});
    const colors = {};
    for (const row of root.querySelectorAll(".weapon-explanation")) {
      const values = row.querySelector(".weapon-values");
      const before = values.querySelector("span");
      if (before) assert.equal(before.dataset.comparison,undefined);
      colors[row.children[0].textContent] = values.querySelector("b").dataset.comparison;
    }
    for (const stat of root.querySelector(".weapon-stats").children) {
      assert.equal(stat.querySelector("strong").dataset.comparison, colors[stat.children[0].textContent]);
    }
    return colors;
  }
  const saber = compare("knight","knight_arming_sword","knight_gale");
  assert.equal(saber["Slash reach"], "worse");
  assert.equal(saber["Slash damage"], "better");
  assert.equal(saber["Guard on hit"], undefined);
  const bill = compare("sentinel","sentinel_ironshod_halberd","sentinel_briarfall_bill");
  assert.equal(bill["Thrust damage"],"better");
  assert.equal(bill["Shove stun"],"better");
  assert.equal(bill["Pull cooldown"],"better");
  assert.equal(bill["Shove cost"],"worse");
  assert.equal(bill["Hook cost"],"better");
  const maul = compare("knight","knight_arming_sword","knight_crownring_maul");
  assert.equal(maul["Slash damage"],"better");
  assert.equal(maul["Guard on hit"],"worse");
  assert.equal(maul["Foot speed"],"worse");
  const bow = compare("ranger","ranger_roadwarden_bow","ranger_ash_bow");
  assert.equal(bow["Parting Shot"],"worse");
  assert.equal(bow["Arrow speed"],"worse");
  const staff = compare("wizard","wizard_wayfinder_focus","wizard_oak_staff");
  assert.equal(staff["Bolt range"],"worse");
  assert.equal(staff["Frost cost"],undefined);
  assert.equal(staff["Bolt homing"],undefined);
  root.querySelectorAll(".weapon-tile").find(tile => tile.dataset.kit === "wizard_wayfinder_focus").click();
  assert.ok(root.querySelectorAll("b").every(el => !el.dataset.comparison));
  assert.ok(root.querySelector(".weapon-stats").querySelectorAll("strong").every(el => !el.dataset.comparison));
});

test("Loadout keeps the live potion pouch separate from equipment and shows current health", t => {
  const root = sheet(t,"gearPage");
  const potionInventory = document.createElement("section");
  const data = {...knight(),potionInventory};
  renderJournalGear(root, data);
  const pouch = root.querySelector(".gear-pouch");
  assert.equal(pouch.parentElement,root);
  assert.equal(potionInventory.parentElement,pouch);
  assert.equal(pouch.querySelector(".pouch-health").textContent,"65 / 75 HP");
  updateJournalVitals(root,{...data.player, health:75});
  assert.equal(pouch.querySelector(".pouch-health").textContent,"75 / 75 HP");
});

test("Attire keeps empty apparel slots out of the loadout and changes only owned apparel and outfits", t => {
  const root = sheet(t,"gearPage");
  const actions = [];
  const options = {...knight(), preview:()=>document.createElement("canvas"),
    equip:id=>actions.push(["equip",id]), dress:id=>actions.push(["dress",id])};
  renderJournalGear(root, options);
  assert.equal(root.querySelectorAll(".gear-slot").length,0);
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

test("Mounts show unguarded impact for owned and locked steeds, including Sand lance exactly once", t => {
  const root = sheet(t,"mountsPage");
  const stable = ["horse","courser","stag","drake","starwhale"].map((id,i)=>({id,name:id,disabled:i>1}));
  renderJournalGear(root,{...knight(),stable,activeMount:"horse",finery:[]});
  assert.deepEqual(root.querySelectorAll(".mount-damage").map(b=>b.textContent),
    ["30 ram damage","40 ram damage","45 ram damage","50 ram damage","60 ram damage"]);
  assert.match(root.textContent,/unguarded hit/);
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

test("Roadwarden Tack is fitted to the horse even with another mount active", t => {
  const root = sheet(t, "mountsPage");
  const horse = {id:"horse", name:"Horse", summary:"+20% on roads"};
  const options = {...knight(), activeMount:"drake", finery:[],
    stable:[horse, {id:"drake", name:"Skyhatched Drake"}]};
  renderJournalGear(root, options);
  assert.equal(root.querySelector(".mount-tack"), undefined);
  horse.tack = roadwardenTack;
  for (const activeMount of ["horse","drake"]) {
    renderJournalGear(root, {...options, activeMount});
    const [row] = root.querySelectorAll(".gear-kit");
    const tack = root.querySelector(".mount-tack");
    assert.equal(tack, row.nextElementSibling);
    assert.equal(tack.dataset.reward, roadwardenTack.id);
    assert.equal(tack.tag, "div");
    assert.match(tack.textContent, /Roadwarden Tack/);
    assert.match(tack.textContent, /\+8% horse speed/);
    assert.match(tack.textContent, /Equipped on Horse/);
    assert.ok(tack.textContent.includes(rideSpeed("horse",false) + " → " + rideSpeed("horse",true) + " m/s"));
    assert.equal(root.querySelectorAll(".mount-tack").length, 1);
  }
});

test("Buffs can reveal the quest behind a permanent bonus without duplicating the total", t => {
  const root = sheet(t, "buffsPage");
  const options = {...knight(), active:[], bonuses:[], perks:[], boons:heroBoons(knight().guide,{guard:14}),
    questSources:[{id:"raiders", title:"Quiet the Road", bonus:"+8 max Guard"},
                  {id:"dragons", title:"Smoke on the Peaks", bonus:"+6 max Guard"}]};
  renderJournalGear(root, options);
  assert.ok(!root.querySelector(".quest-sources").open);
  renderJournalGear(root, {...options, inspected:"raiders"});
  assert.ok(root.querySelector(".quest-sources").open);
  assert.match(root.querySelector(".quest-source").textContent,/Quiet the Road\+8 max Guard/);
  assert.equal(root.querySelectorAll(".gear-effect").length, 1);
  assert.match(root.querySelector(".gear-effect").textContent,/\+14 Guard/);
});

test("rescued companions can be called and dismissed without revealing routes", t => {
  const root = sheet(t, "familiarsPage");
  const calls = [];
  const companions = Object.entries(familiars).map(([id, pet]) => ({id, ...pet, owned:false}));
  const data = {companions, call:id => calls.push(id)};
  renderJournalGear(root, data);
  assert.match(root.textContent, /Familiars · 0 \/ 4/);
  assert.equal(root.querySelectorAll("button").length, 0);
  for (const pet of companions) {
    assert.ok(root.textContent.includes(pet.name));
    assert.ok(root.textContent.includes(pet.summary));
  }
  companions.find(pet => pet.id === "amber").owned = true;
  renderJournalGear(root, data);
  assert.match(root.textContent, /Familiars · 1 \/ 4/);
  assert.doesNotMatch(root.textContent, /Route|Lv |Level |Amber Throat|Glowroot Hollow/);
  assert.equal(root.querySelectorAll("button").length, 1);
  assert.equal(root.querySelector(".gear-action").textContent, "Call");
  root.querySelector("button").click();
  renderJournalGear(root, {...data, companion:"amber"});
  assert.equal(root.querySelector(".gear-action").textContent, "Following");
  root.querySelector("button").click();
  assert.deepEqual(calls, ["amber", "alone"]);
});

test("only expanded attacks contain a damage readout and previews follow gear and training", t => {
  const root = sheet(t, "skillsPage");
  function render(guide, level, tuning) {
    const skills = guideSkills(guide, {level,tuning}, false);
    renderJournalGear(root, {...knight(), guide, level, skills});
    return Object.fromEntries(root.querySelectorAll("details").map(entry => {
      assert.equal(entry.querySelector("summary").querySelector(".skill-damage"), undefined);
      const row = entry.querySelector(".skill-damage");
      return [entry.dataset.skill, row?.querySelectorAll("strong").map(n => n.textContent)];
    }));
  }
  const utility = ["block","resolve","potion","roll"];
  for (const guide of helpClassGuide) {
    const values = render(guide, 1, defaultCombatTuning);
    for (const {id} of guide.abilities) {
      if (utility.includes(id)) assert.equal(values[id], undefined, id);
      else assert.ok(values[id]?.length && values[id].every(n => /^\+?\d+(–\d+)?$/.test(n)), id);
    }
  }
  const ranger = helpClassGuide.find(hero => hero.character === "ranger");
  const bow = (id,level) => render(ranger, level, trainedTuning(equipmentDefs[id], [], level));
  assert.deepEqual(bow("ranger_ash_bow",8).arrow, ["11","37"]);
  const road = bow("ranger_roadwarden_bow",8);
  assert.deepEqual(road.arrow, ["11","40"]);
  assert.deepEqual(road.parting, ["24–28"]);
  assert.deepEqual(road.pierce, ["25","49","+9"]);
  assert.deepEqual(bow("ranger_roadwarden_bow",17).parting, ["30–34"]);
});

test("Loadout assigns the inspected weapon without equipping it or replacing focused controls", t => {
  const root = sheet(t,"gearPage");
  const data = knight();
  let slots = data.weaponSlots;
  renderJournalGear(root, {...data, equip:()=>assert.fail("unexpected equip"),
    assignSlot(index,id) { return slots = changeWeaponSlot(slots,index,id); }});
  const keys = root.querySelectorAll(".weapon-key");
  assert.equal(keys.length, 5);
  root.querySelector(".weapon-tile").click();
  keys[3].focus();
  keys[3].click();
  assert.equal(root.querySelectorAll(".weapon-key")[3],document.activeElement);
  assert.equal(keys[3]["aria-pressed"],"true");
  assert.deepEqual(slots,["knight_roadwarden_blade","","","knight_arming_sword",""]);
  keys[0].click();
  assert.equal(keys[3].querySelector("span").textContent,"Roadwarden Blade");
  assert.equal(keys[0]["aria-pressed"],"true");
  keys[0].click();
  assert.equal(slots[0],"");
  assert.equal(keys[0]["aria-pressed"],"false");
});
