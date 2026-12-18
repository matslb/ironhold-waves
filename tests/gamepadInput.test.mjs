import test from "node:test";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import { controllerLabels, keyboardActions, padActions, skillButtons } from "../src/core/controls.js";
import { createGamepadInput } from "../src/systems/gamepadInput.js";
import { plainPrompt, setPromptText } from "../src/systems/gamepadPrompts.js";
import { neighbor } from "../src/systems/gamepadMenu.js";

function setup(count = 17, preference = "auto") {
  const actions = [], released = [], cancelled = [], menus = [], looks = [], modes = [], connections = [];
  const pad = { connected:true, mapping:"standard", id:"Xbox", axes:[0,0,0,0], buttons:[] };
  const navigator = { getGamepads: () => [null, pad] };
  let root = null, losses = 0;
  const input = createGamepadInput({
    navigator, screen: () => root, preference: () => preference, onConnection: id => connections.push(id),
    onMode: (active, id) => modes.push(active && controllerLabels(id).name),
    onCancel: held => cancelled.push([...held]), onRelease: action => released.push(action),
    onAction(action) {
      actions.push(action);
      if (action === "Menu") root = { id:"overlay", dataset:{phase:"pause"} };
      return !!root;
    },
    onLoss() { losses++; }, onLook: (yaw, pitch) => looks.push({yaw, pitch}),
    onMenu: (el, pressed, step) => menus.push({id:el.id, confirm:pressed("A"), journal:pressed("View"), step})
  });
  function frame(buttons = [], dt = 1/60) {
    pad.buttons = Array.from({length:count}, (_,i) => ({pressed:buttons.includes(i)}));
    input.update(dt);
  }
  return { pad, navigator, frame, input, actions, released, cancelled, looks, menus, modes, connections,
    get losses() { return losses; }, screen(el) { root = el; } };
}

test("PlayStation names, USB IDs and overrides label the same physical controls as Xbox", () => {
  const sony = controllerLabels("Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)");
  assert.equal(sony.View,"Share");
  assert.equal(controllerLabels("054c-0ce6-Wireless Controller").View,"Create");
  assert.equal(controllerLabels("DualSense Wireless Controller").View,"Create");
  assert.equal(controllerLabels("Sony DUALSHOCK 4 Wireless Controller").A,"✕");
  assert.equal(controllerLabels("Xbox Wireless Controller").Menu,"Menu");
  assert.equal(controllerLabels("Generic","ps5").X,"□");
  assert.equal(controllerLabels("DualSense","xbox").Y,"Y");
  assert.deepEqual(skillButtons.map(b=>padActions[b]), ["attack","secondary","special","utility","payoff"]);
  assert.deepEqual(skillButtons.map(b=>sony[b]), ["R2","L2","R1","○","L1"]);
});

test("a DualSense exposed between frames shows menu prompts before taking focus", () => {
  const f = setup();
  f.screen({id:"overlay", dataset:{phase:"landing"}});
  f.pad.id = "DualSense Wireless Controller (STANDARD GAMEPAD)";
  f.frame();
  f.frame();
  assert.deepEqual(f.connections, [f.pad.id]);
  assert.equal(controllerLabels(f.connections[0]).View, "Create");
  assert.deepEqual(f.menus, []);
  assert.equal(f.input.active, false);
  f.frame([0]);
  assert.deepEqual(f.modes, ["PlayStation"]);
  assert.equal(f.menus[0].confirm, true);
  f.input.deactivate();
  f.frame();
  assert.deepEqual(f.connections, [f.pad.id]);
  f.pad.connected = false;
  f.frame();
  assert.deepEqual(f.connections, [f.pad.id, null]);
  assert.equal(f.losses, 0);
});

test("all four PlayStation faces have named icons, including mixed hints and plain text", t => {
  const previous = globalThis.document;
  t.after(() => { if (previous) globalThis.document = previous; else delete globalThis.document; });
  globalThis.document = {createElement: () => ({setAttribute(name, value) { this[name] = value; }})};
  const hint = {replaceChildren(...items) {
    this.items = items;
    this.textContent = items.map(item => item.textContent ?? item).join("");
  }};
  const labels = controllerLabels("DualSense");
  const text = [labels.A, labels.B, labels.X, labels.Y].join(" · ");
  setPromptText(hint, text);
  const icons = hint.items.filter(item => item.role === "img");
  assert.deepEqual(icons.map(item => item["aria-label"]), ["Cross","Circle","Square","Triangle"]);
  assert.deepEqual(icons.map(item => item.className), ["pad-face pad-cross","pad-face pad-circle","pad-face pad-square","pad-face pad-triangle"]);
  assert.equal(hint.textContent, text);
  assert.equal(plainPrompt(text), "Cross · Circle · Square · Triangle");
  assert.equal(plainPrompt("A"), "A");
  const original = hint.items;
  setPromptText(hint, text);
  assert.equal(hint.items, original);
  setPromptText(hint, "E");
  assert.equal(hint.textContent, "E");
});

test("DualSense has separate ride, interact, utility, journal and map buttons", () => {
  const f = setup(18);
  f.pad.id = "DualSense Wireless Controller (STANDARD GAMEPAD)";
  const labels = controllerLabels(f.pad.id, "auto", 18);
  assert.equal(labels.View, "Touchpad");
  assert.equal(labels.Map, "Create");
  for (const b of [1, 3, 2, 17, 8, 16]) {
    f.frame([b]);
    f.frame([b]);
    f.frame();
  }
  assert.deepEqual(f.actions, ["utility", "ride", "interact", "View", "Map"]);
});

test("journal access adapts to compact layouts and ignores non-PlayStation extra buttons", () => {
  for (const [id, count, preference, journal, map] of [
    ["DualSense",17,"auto","Create"], ["DUALSHOCK 4",17,"auto","Share"],
    ["DUALSHOCK 4",18,"auto","Touchpad","Share"],
    ["Generic",18,"ps5","Touchpad","Create"], ["DualSense",18,"xbox","Touchpad","View"],
    ["Xbox Wireless Controller",18,"auto","View"], ["Xbox Wireless Controller",18,"ps5","Create"],
    ["Generic",18,"auto","View"]
  ]) {
    const f = setup(count, preference);
    f.pad.id = id;
    const labels = controllerLabels(id, preference, count);
    assert.equal(labels.View, journal);
    assert.equal(labels.Map, map);
    f.frame([17]);
    f.frame();
    f.frame([8]);
    assert.deepEqual(f.actions, map ? ["View","Map"] : ["View"]);
  }
});

test("opening the journal cancels an attack and holding the touchpad cannot close it again", () => {
  const f = setup(18);
  f.pad.id = "DualSense";
  f.frame([7]);
  f.frame([7,17]);
  f.screen({id:"handheldJournal",dataset:{}});
  f.frame([7,17]);
  assert.deepEqual(f.cancelled, [["attack"]]);
  assert.equal(f.menus.at(-1).journal, false);
  f.frame();
  f.frame([17]);
  assert.equal(f.menus.at(-1).journal, true);
  assert.deepEqual(f.actions, ["attack","View"]);
  assert.deepEqual(f.released, []);
});

test("only the touch interaction button can double as a ride control", () => {
  const source = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  const start = source.indexOf("  function performPlayerAction(");
  const calls = [];
  const context = {
    game:{exploration:{horse:{}, sky:{}}}, player:{}, canUseHandheldControls:()=>true,
    localPlayerInSharedActivity:()=>false, nearStart:()=>false, signs:{near:()=>false},
    isPlayerMounted:()=>false, atDoor:()=>false, nearObservatory:()=>false, useDelveAction:()=>false,
    nearestNpc:()=>false, nearestPotionBench:()=>false, useWildSite:()=>false, nearestHorse:()=>true,
    toggleHorseMount:()=>calls.push("ride"), startUtilityAbility:()=>calls.push("utility")
  };
  vm.runInNewContext(source.slice(start, source.indexOf("\n  }", start) + 4), context);
  const use = key => context.performPlayerAction(padActions[key], "gamepad");
  use("B");
  use("X");
  use("Y");
  assert.deepEqual(calls, ["utility","ride"]);
  context.isPlayerMounted = () => true;
  use("X");
  context.useWildSite = () => calls.push("deliver");
  use("X");
  context.game.exploration.sky.air = {};
  use("X");
  assert.deepEqual(calls, ["utility","ride","deliver"]);
  const key = code => context.performPlayerAction(keyboardActions[code]);
  calls.length = 0;
  key("KeyE");
  context.performPlayerAction("interact", "touch");
  assert.deepEqual(calls, ["ride"], "only touch boards a flying mount through interaction");
  context.game.exploration.sky.air = null;
  context.useWildSite = () => false;
  key("KeyE");
  assert.deepEqual(calls, ["ride"], "E cannot dismount");
  key("KeyR");
  context.isPlayerMounted = () => false;
  key("KeyE");
  assert.deepEqual(calls, ["ride","ride"], "E cannot mount");
  key("KeyR");
  context.game.exploration.horse.firstRide = true;
  context.nearObservatory = () => true;
  context.observatory = {};
  context.enterInterior = () => calls.push("enter");
  key("KeyE");
  assert.deepEqual(calls, ["ride","ride","ride","enter"]);
});

test("keyboard combat and gear controls are accessible from WASD", () => {
  assert.deepEqual(["ShiftLeft","KeyQ","KeyF","KeyC","Space","KeyE","KeyR","KeyH","KeyG","KeyT","Digit1","Digit2","Digit3","Digit4","Digit5"]
    .map(key => keyboardActions[key]), ["secondary","special","utility","payoff","rise","interact","ride","drink","kit","mount","weapon1","weapon2","weapon3","weapon4","weapon5"]);
});

test("a resting or unavailable pad cannot take focus, real activity selects the prompt set", () => {
  const f = setup();
  f.pad.axes = [.1,-.1,0,.12];
  f.frame();
  assert.deepEqual(f.modes,[]);
  f.frame([7]);
  f.pad.id = "DualSense";
  f.frame([6]);
  assert.deepEqual(f.modes,["Xbox","PlayStation"]);
  assert.deepEqual(f.cancelled,[["attack"]]);
  f.navigator.getGamepads = () => { throw new Error("Blocked by the embedding page"); };
  f.frame();
  f.frame();
  assert.equal(f.losses,1);
  assert.equal(f.input.held("secondary"),false);
});

test("analog speed, diagonal limit and frame-based look allow moving and aiming together", () => {
  const f = setup();
  f.pad.axes = [.59,0,1,0];
  f.frame([], .05);
  assert.ok(Math.abs(f.input.move.x-.5)<.001);
  f.pad.axes = [1,-1,1,0];
  f.frame([], .1);
  assert.ok(Math.abs(Math.hypot(f.input.move.x,f.input.move.z)-1)<.001);
  assert.equal(f.looks[1].yaw,2*f.looks[0].yaw);
  f.input.suspend();
  f.frame([7]);
  assert.deepEqual(f.input.move,{x:0,z:0});
  assert.deepEqual(f.actions,[]);
});

test("triggers and bumpers stay held for guard, repeat attacks and all three draw types", () => {
  const f = setup();
  for (const [button, action] of [[6,"secondary"],[7,"attack"],[4,"payoff"],[5,"special"]]) {
    f.frame([button]);
    f.frame([button]);
    assert.equal(f.input.held(action),true);
    f.frame();
    assert.equal(f.input.held(action),false);
  }
  assert.deepEqual(f.actions,["secondary","attack","payoff","special"]);
  assert.deepEqual(f.released,f.actions);
});

test("menu, disconnect and focus loss cancel a held shot without releasing it", () => {
  const f = setup();
  f.frame([7]);
  f.frame([7,9]);
  f.frame([7,0]);
  assert.deepEqual(f.actions,["attack","Menu"]);
  assert.deepEqual(f.cancelled,[["attack"]]);
  assert.ok(f.menus[0].confirm);
  f.screen(null);
  f.frame([7,0]);
  assert.equal(f.input.held("attack"),false);
  assert.equal(f.input.held("rise"),false);
  f.frame();
  f.frame([7]);
  f.input.suspend();
  f.input.resume();
  f.frame([7]);
  assert.equal(f.input.held("attack"),false);
  f.frame();
  f.frame([6]);
  f.input.disconnected(1);
  assert.deepEqual(f.cancelled,[["attack"],["attack"],["secondary"]]);
  assert.deepEqual(f.released,[]);
  assert.equal(f.losses,1);
});

test("resuming accepts a fresh stick immediately and ignores one held through the menu", () => {
  for (const held of [true, false]) {
    const f = setup();
    f.screen({id:"overlay", dataset:{phase:"pause"}});
    if (held) f.pad.axes = [0,1,1,0];
    f.frame([0]);
    f.screen(null);
    f.pad.axes = [0,1,1,0];
    f.frame();
    f.frame();
    assert.equal(f.input.move.z, held ? 0 : 1);
    assert.equal(f.looks.length, held ? 0 : 2);
    f.pad.axes = [0,0,0,0];
    f.frame();
    f.pad.axes = [0,1,1,0];
    f.frame();
    assert.equal(f.input.move.z, 1);
    assert.ok(f.looks.at(-1).yaw > 0);
  }
});

test("menus repeat directions only, and indoor steering never moves the outdoor player", () => {
  const f = setup();
  f.screen({id:"overlay",dataset:{phase:"landing"}});
  for (let i=0;i<5;i++) f.frame([13,0], .1);
  assert.deepEqual(f.menus.map(m=>m.step),["Down",null,null,null,"Down"]);
  assert.equal(f.menus.filter(m=>m.confirm).length,1);
  f.screen({id:"visit",dataset:{}});
  f.frame();
  f.pad.axes = [0,1,0,0];
  f.frame();
  assert.equal(f.input.indoor.z,1);
  assert.equal(f.input.move.z,0);
  assert.equal(f.menus.at(-1).step,null);
  assert.deepEqual(f.actions,[]);
});

test("directional focus follows rows and columns, with document order at the edge", () => {
  const box = (left,top) => ({getBoundingClientRect:()=>({left,top,width:100,height:40})});
  const items = [box(0,0),box(120,0),box(0,60),box(120,60)];
  assert.equal(neighbor(items,items[0],"Right"),items[1]);
  assert.equal(neighbor(items,items[0],"Down"),items[2]);
  assert.equal(neighbor(items,items[3],"Right"),items[0]);
});
