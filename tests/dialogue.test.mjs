import test from "node:test";
import assert from "node:assert/strict";
import {
  buildLorePacket, npcVoiceSheets, readAssistedConversationLog,
  respondToPlayerInput, suggestedTopicsFor, validateAssistedLine
} from "../src/content/dialogue.js";
import { villagerLeads } from "../src/content/villagerLeads.js";
import { delves } from "../src/systems/delves.js";
import { requests, drakeTrials } from "../src/content/localHelp.js";

const ask = (npcName, query, extra = {}) => respondToPlayerInput(query, { npcName, ...extra });

test("all named residents can introduce themselves and lead to real destinations", () => {
  assert.equal(Object.keys(villagerLeads).length, 37);
  assert.deepEqual(Object.keys(npcVoiceSheets).sort(), Object.keys(villagerLeads).sort());
  for (const [npcName, { role, leads }] of Object.entries(villagerLeads)) {
    const context = { npcName };
    const packet = buildLorePacket(context);
    assert.equal(packet.npc.name, npcName);
    assert.ok(!("secret" in packet.npc) && !("fears" in packet.npc));
    for (const q of ["who are you?", "What’s your job?", npcName, "Who is the " + role + "?"]) {
      const reply = ask(npcName, q);
      assert.equal(reply.matched, "role", npcName + " / " + q);
      assert.ok(reply.text.includes(npcName));
      assert.ok(reply.text.toLowerCase().includes(role.toLowerCase()));
      assert.equal(reply.usedFallback, false);
    }
    const speaker = npcName === "Mira" ? "Borin" : "Mira";
    for (const q of [npcName, "where’s the " + role + "?"]) {
      assert.equal(ask(speaker, q).targetNpc, npcName, q);
    }
    assert.equal(ask(npcName, "who else has work?").targetNpc, leads[0]);
  }
});

test("every suggested question is answerable, including locked and complete tasks", () => {
  for (const [npcName, sheet] of Object.entries(npcVoiceSheets)) {
    for (const questState of sheet.questId ? ["available", "active", "ready", "done"] : ["generic"]) {
      const context = {
        npcName, questId: sheet.questId, questState,
        locked: sheet.questId === "roadwardenTack" && questState === "available",
        progress: "2 / 4", reward: requests[sheet.questId]?.[1]
      };
      const topics = suggestedTopicsFor(context);
      assert.equal(new Set(topics.map(t => t.label)).size, 4);
      for (const { query } of topics) {
        const reply = respondToPlayerInput(query, context);
        assert.equal(reply.usedFallback, false, npcName + " / " + questState + " / " + query);
        assert.equal(reply.source, "local");
        assert.ok(reply.text.length <= 240, reply.text);
        assert.doesNotMatch(reply.text, /undefined|\[object|\.{2}/);
        assert.ok(validateAssistedLine(reply.text).ok);
        if (reply.targetNpc) {
          assert.ok(reply.targetNpc !== npcName && Object.hasOwn(villagerLeads, reply.targetNpc));
        }
      }
    }
  }
});

test("direct questions select a destination by name, profession or service", () => {
  for (const [query, target] of [
    ["where can I get a horse?", "Rowan"], ["Rowan Vale", "Marshal Rowan Vale"],
    ["Where's the horse trainer?", "Rowan"], ["where is the arena", "Steward Bryn"],
    ["where is the dungeon?", "Bellwater Scout"], ["Siltwell", "Ilyas"],
    ["where can I get a drake?", "Brunna"], ["where are waterskins?", "Saffa"],
    ["Edda Thorn", "Edda Thorn"], ["Sister Edda", "Sister Edda"],
    ["where do I get a Roadwarden Blade?", "Torren"], ["Crownring Maul", "Steward Bryn"],
    ["Roadwarden Bow", "Torren"], ["Roadwarden Glaive", "Torren"], ["Briarfall Bill", "Edda Thorn"],
    ["where can I learn Pathcraft?", "Edda Thorn"], ["who fits tack?", "Quartermaster Pell"]
  ]) {
    const reply = ask("Nessa", query);
    assert.equal(reply.targetNpc, target, query);
    assert.ok(reply.text.includes(target), query);
  }
  assert.equal(ask("Nessa", "Edda?").targetNpc, null);
  assert.equal(ask("Nessa", "How can I heal?").matched, "supplies");
  assert.equal(ask("Borin", "How does fast travel work?").matched, "travel");
  assert.equal(ask("Ira", "where can I find a potion bench?").matched, "supplies");
});

test("simple phrasing distinguishes directions, progress, reward and turn-in", () => {
  const live = { questState: "active", progress: "Gather greenfire herbs 2/6", reward: "+12 max HP · Full heal" };
  for (const q of ["Where?", "what?", "help", "what do you need?", "Hey Mira, where can I find greenfire?", "where should I go?"]) {
    const reply = ask("Mira", q, live);
    assert.equal(reply.matched, "quest", q);
    assert.match(reply.text, /lake/);
  }
  for (const q of ["how many left?", "progress", "am I done?", "status"]) {
    assert.match(ask("Mira", q, live).text, /2\/6/, q);
  }
  for (const q of ["what do I get?", "what’s in it for me?", "reward?", "pay?"]) {
    assert.match(ask("Mira", q, live).text, /\+12 max HP/, q);
  }
  assert.match(ask("Mira", "what now?", { questState: "ready" }).text, /claim/i);
  assert.match(ask("Mira", "status?", { questState: "done" }).text, /completed/i);
  assert.equal(ask("Mira", "what now?", { questState: "done" }).targetNpc, "Sister Edda");
  assert.equal(ask("Quartermaster Pell", "why locked?", { locked: true }).targetNpc, "Rowan");
  assert.match(ask("Quartermaster Pell", "where are the waymarks?").text, /Ride through four/);
  assert.match(ask("Brunna", "how many eggs?").text, /one warm egg/);
  for (const [i,query] of ["Where is the egg?", "Where do I get an ember?", "How much heat?", "How do I lead the hatchling?", "How do I race?"].entries()) {
    const trial = drakeTrials[i].line;
    assert.equal(ask("Brunna",query,{questState:"active",trial}).text,trial);
  }
  assert.match(ask("Saffa", "where?").text, /five waterskin/i);
  assert.match(ask("Edda Thorn", "what do you need?").text, /six rootmaws/);
});

test("dungeon keepers explain walking, tactics, personal altar claims and optional vaults", () => {
  for (const [name, index] of [["Ilyas", 1], ["Mason Vale", 0], ["Bellwater Scout", 0]]) {
    const plan = delves[index];
    assert.match(ask(name, "what’s inside?").text, index ? /sun scorpions.*sidestep/i : /bell diver.*inside the ring/i);
    const reward = ask(name, "first clear reward?").text;
    assert.match(reward, /each of you must claim the altar/i);
    assert.ok(reward.includes(plan.clearXp + " XP"));
    assert.ok(reward.includes(delves[index + 1].name));
    assert.ok(ask(name, "how do I open the vault?").text.includes(plan.hint));
    for (const query of ["can we enter?", "why closed?", "how do I leave?"]) {
      const reply = ask(name, query, { serviceBlocked: true });
      assert.match(reply.text, /walk in or out.*alone or together/i);
      assert.doesNotMatch(reply.text, /host|ring out|wait/i);
    }
  }
  assert.equal(ask("Mira", "Where are the Dune Boots?").targetNpc, "Ilyas");
  assert.equal(ask("Sella", "Where is the Tideguard Mantle?").targetNpc, "Bellwater Scout");
});

test("mountain residents can point out Rimehorn without a gatekeeper", () => {
  const site = delves[2];
  assert.ok(suggestedTopicsFor({ npcName: "Kael" }).some(t => t.label === "Rimehorn"));
  assert.match(ask("Ingrid", "where is the dungeon?").text, /west.*Rimehorn Sanctum/);
  assert.match(ask("Brunna", "what’s inside Rimehorn?").text, /frost harts/i);
  assert.ok(ask("Kael", "How do I open the Rimehorn vault?").text.includes(site.hint));
  assert.ok(ask("Sten", "Rimehorn rewards?").text.includes(site.clearXp + " XP"));
  assert.equal(ask("Brunna", "where is the Rimeglass Staff?").targetNpc, null);
});

test("Crownring still distinguishes the trial and repeatable arena", () => {
  const bryn = q => ask("Steward Bryn", q, { questState: "done" });
  assert.match(bryn("can I enter?").text, /Crownring/);
  assert.match(bryn("sigils?").text, /five waves.*keep it or replace it/);
  assert.match(bryn("Blood oath?").text, /spider/);
  assert.match(bryn("how to redraw?").text, /beacons/);
  assert.match(bryn("when should I retire?").text, /between waves/);
  assert.equal(ask("Steward Bryn", "trial reward?").matched, "reward");
  assert.match(ask("Steward Bryn", "What now?", { questState: "active" }).text, /clear one wave/);
  assert.match(ask("Steward Bryn", "What now?", { questState: "ready" }).text, /claim/i);
  assert.match(bryn("What now?").text, /Retire between waves/);
});

test("unrecognized questions offer useful alternatives without persisting or repeating input", () => {
  const before = readAssistedConversationLog().slice();
  for (const q of ["Who built the rocket?", "where do I find a spaceship", "well", "tell me a secret", null, ""]) {
    const reply = ask("Mira", q);
    assert.equal(reply.usedFallback, true);
    assert.equal(reply.targetNpc, null);
    assert.match(reply.text, /Ask me/);
    assert.doesNotMatch(reply.text, /rocket|spaceship|secret/);
    assert.deepEqual(reply, ask("Mira", q));
  }
  assert.doesNotThrow(() => ask("__proto__", "hello", { questId: "constructor", biome: "__proto__" }));
  assert.deepEqual(readAssistedConversationLog(), before);
});

test("mount referrals and return directions lead to the East Meadow stables", () => {
  for (const reply of [
    ask("Sella","Where can I get a horse?"),
    ask("Mira","Where are the stables?"),
    ask("Quartermaster Pell","Why locked?",{locked:true}),
    ask("Rowan","Where can I find oats?",{questId:"horse",questState:"active"})
  ]) {
    assert.match(reply.text,/East Meadow/);
    assert.doesNotMatch(reply.text,/homestead/i);
  }
});

test("local tasks win over shared place names, bells and job titles", () => {
  for (const [speaker, question, target] of [
    ["Mira", "Where is the Captain’s Quickstep at Crownring?", "Captain Orrin"],
    ["Steward Bryn", "Where is the footwork drill?", "Captain Orrin"],
    ["Noll", "Where are the Crownford bells?", "Watchkeeper Linn"],
    ["Watchkeeper Linn", "Where are the Mistfen shrine bells?", "Noll"],
    ["Sella", "Where’s Linn?", "Watchkeeper Linn"],
    ["Sister Edda", "Who is Orrin?", "Captain Orrin"],
    ["Kael", "Where is the dungeon in Amber Dunes?", "Ilyas"],
    ["Ilyas", "Where is the dungeon near Crownford?", "Bellwater Scout"],
    ["Mira", "Can I buy a horse?", "Rowan"]
  ]) assert.equal(ask(speaker, question).targetNpc, target, question);
  assert.match(ask("Ilyas", "Where is the dungeon in Dragonspine?").text, /Rimehorn/);
  assert.match(ask("Watchkeeper Linn", "Which bells do I ring?").text, /north gate.*garden.*keep/i);
  assert.match(ask("Mira", "Where can I get a drake?").text, /red pennant.*Frostspire Pass/);
  assert.match(ask("Sella", "How do I unlock the Silver Stag?").text, /on foot.*three trails/i);
  assert.match(ask("Rowan", "Where can I get a Starwhale?").text, /Moonwake.*20 stars in one flight/);
  assert.equal(ask("Ira", "How do I fly?").targetNpc, "Brunna");
});

test("locals point shoppers to both merchants and their gold signs", () => {
  for (const [name,question] of [
    ["Mira","Where is a merchant?"],
    ["Kael","Where can I trade?"],
    ["Sella","Can you point me to a vendor?"],
    ["Steward Bryn","Which shops sell outfits?"],
    ["Rowan","Where are the traders?"]
  ]) {
    const reply = ask(name,question);
    assert.equal(reply.matched,"lore:market",question);
    assert.match(reply.text,/Tilda in East Meadow/);
    assert.match(reply.text,/Farid in Amber Dunes/);
    assert.match(reply.text,/Pippa in Crownford/);
    assert.match(reply.text,/Quartermaster Pell in Crownring/);
    assert.match(reply.text,/gold shop signs/i);
    assert.doesNotMatch(reply.text,/journal/i);
  }
  for (const [name,town] of [["Tilda","East Meadow"],["Farid","Amber Dunes"],["Pippa","Crownford"],["Quartermaster Pell","Crownring"]]) {
    const directions = ask("Mira","Where is " + name + "?");
    assert.equal(directions.targetNpc,name);
    assert.ok(directions.text.includes(town));
    assert.equal(ask(name,"Can I trade?",{serviceType:"market"}).matched,"service");
  }
});

test("quest payments use the right giver's live reward, separate from spending and arena risk", () => {
  const reward = "84 XP · 15 crowns · Health boon";
  for (const npcName of ["Mira", "Quartermaster Pell", "Steward Bryn"]) {
    const reply = ask(npcName, "How many crowns do I get for this quest?", { reward, locked: npcName === "Quartermaster Pell" });
    assert.ok(reply.text.includes(reward), reply.text);
  }
  assert.match(ask("Mira", "Where can I spend crowns?").text, /Valley Market/);
  assert.ok(ask("Steward Bryn", "How much XP for the trial?", { reward }).text.includes(reward));
  assert.match(ask("Steward Bryn", "How do I bank my bonus XP?").text, /Retire/);
  const jobs = [{ name: "Kael", state: "active", reward: "96 XP · 15 crowns · Guard", progress: "Defeat dragons 1/2" }];
  const reply = ask("Mira", "What’s the reward for killing dragons?", { reward, jobs });
  assert.equal(reply.targetNpc, "Kael");
  assert.ok(reply.text.includes(jobs[0].reward));
  assert.ok(ask("Mira", "How much does Kael pay?", { jobs }).text.includes(jobs[0].reward));
  assert.match(ask("Mira", "How many dragons left?", { jobs }).text, /1\/2/);
});

test("referrals respect locked, ready, surveyed and finished work", () => {
  const jobs = [
    { name: "Quartermaster Pell", state: "available", locked: true },
    { name: "Rowan", state: "ready", reward: "90 XP · Horse" },
    { name: "Sella", state: "available", surveyed: true },
    { name: "Torren", state: "done" }
  ];
  const tack = ask("Mira", "Who can fit tack?", { jobs });
  assert.equal(tack.targetNpc, "Rowan");
  assert.match(tack.text, /has your reward/);
  assert.doesNotMatch(tack.text, /gather/i);
  const next = ask("Nessa", "What can I earn?", { jobs, employer: "Rowan" });
  assert.equal(next.targetNpc, "Rowan");
  assert.ok(next.text.includes(jobs[1].reward));
  assert.equal(ask("Nessa", "What can I earn?", { employer: null }).matched, "finished");
  assert.match(ask("Mira", "Who has road kits?", { jobs }).text, /already collected/);
  assert.match(ask("Mira", "Who else has work?", { jobs, employer: "Sella" }).text, /accept.*claim/i);
  const mapped = ask("Sella", "How many settlements left?", { questState: "available", surveyed: true, progress: "Visit settlements 3/3" });
  assert.match(mapped.text, /3\/3.*accept.*claim/i);
});

test("Orrin can explain his replay service after the one-time prize is claimed", () => {
  const context = { npcName: "Captain Orrin", questState: "done", serviceType: "drill", serviceName: "Run Quickstep again" };
  const questions = ["Who are you?", "What now?", "Where is the drill?", "How do I practise?"];
  for (const query of questions) {
    const reply = respondToPlayerInput(query, context);
    assert.equal(reply.usedFallback, false);
    assert.match(reply.text, /Quickstep again.*gold mark.*first run/);
    assert.doesNotMatch(reply.text, /null|undefined/);
  }
  assert.ok(suggestedTopicsFor(context).some(topic => /Quickstep again/.test(topic.query)));
});

test("active replies give the remaining count and the current drake trial, including referrals", () => {
  const task = { questState: "active", progress: "Gather greenfire 4/6", remaining: 2, reminder: "Check the lakeshore." };
  assert.match(ask("Mira", "How many left?", task).text, /4\/6.*2 left.*lakeshore/);
  const trial = drakeTrials[1].line;
  const jobs = [{name: "Brunna", state: "active", reminder: trial, progress: "1/5 trials complete"}];
  const hint = ask("Kael", "Where do I get a dragon ember?", { jobs });
  assert.equal(hint.targetNpc, "Brunna");
  assert.ok(hint.text.includes(trial));
  assert.match(ask("Kael", "How many trials left for Brunna?", { jobs }).text, /1\/5 trials/);
  assert.equal(ask("Kael", "Where is Brunna?", { jobs }).matched, "person");
  const egg = ask("Brunna", "How many eggs?", {questState:"active",trial});
  assert.match(egg.text, /one egg/i);
  assert.ok(egg.text.includes(trial));
});
