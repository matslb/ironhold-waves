import test from "node:test";
import assert from "node:assert/strict";
import {
  buildLorePacket, npcVoiceSheets, readAssistedConversationLog,
  respondToPlayerInput, suggestedTopicsFor, validateAssistedLine
} from "../src/content/dialogue.js";
import { villagerLeads } from "../src/content/villagerLeads.js";
import { requests } from "../src/content/localHelp.js";

const ask = (npcName, query, extra = {}) => respondToPlayerInput(query, { npcName, ...extra });

test("all named residents can introduce themselves and lead to real destinations", () => {
  assert.equal(Object.keys(villagerLeads).length, 32);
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
  assert.match(ask("Brunna", "how many eggs?").text, /five warm eggs/);
  assert.match(ask("Saffa", "where?").text, /five waterskin/i);
  assert.match(ask("Edda Thorn", "what do you need?").text, /six rootmaws/);
});

test("service questions distinguish the two chambers, trial and repeatable arena", () => {
  for (const name of ["Ilyas", "Mason Vale", "Bellwater Scout"]) {
    const siltwell = name === "Ilyas";
    assert.match(ask(name, "what’s inside?").text, siltwell ? /three spiders/i : /three raiders/i);
    assert.match(ask(name, "first clear reward?").text, siltwell ? /90 XP/ : /80 XP/);
    assert.match(ask(name, "can we enter?").text, /host/);
    assert.match(ask(name, "why closed?", { serviceBlocked: true }).text, /wait/);
    assert.match(ask(name, "how do I leave?").text, /Ring out/);
  }
  const bryn = q => ask("Steward Bryn", q, { questState: "done" });
  assert.match(bryn("can I enter?").text, /Crownring/);
  assert.match(bryn("sigils?").text, /two waves/);
  assert.match(bryn("Blood oath?").text, /spider/);
  assert.match(bryn("how to redraw?").text, /beacons/);
  assert.match(bryn("when should I retire?").text, /between waves/);
  assert.equal(ask("Steward Bryn", "trial reward?").matched, "reward");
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
