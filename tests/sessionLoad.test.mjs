import test from "node:test";
import assert from "node:assert/strict";
import { createSessionLoad } from "../src/systems/sessionLoad.js";

function fixture() {
  const strong = {}, span = {}, menu = { inert:false };
  const panel = {
    hidden:true,
    querySelector: selector => ({ strong, span })[selector],
    classList: { toggle(name, value) { panel[name] = value; } }
  };
  const loader = createSessionLoad(panel, menu);
  const events = [];
  const options = {
    destination:"Crownford Valley", message:"Resuming your journey…", quiet:true,
    build() { events.push("build"); return true; },
    failed(error) { events.push(error.message); }
  };
  return { panel, menu, loader, events, strong, span, options };
}

test("loading paints first, ignores repeated starts and stays visible through the first draw", () => {
  const { panel, menu, loader, events, strong, span, options } = fixture();
  loader.start(options);
  const frame = () => loader.advance(() => {
    events.push("draw");
    assert.equal(panel.hidden, false);
    assert.equal(menu.inert, true);
  });
  assert.equal(panel.hidden, false);
  assert.equal(menu.inert, true);
  assert.equal(panel.quiet, true);
  assert.equal(strong.textContent, options.destination);
  assert.equal(span.textContent, options.message);
  frame();
  assert.deepEqual(events, []);
  loader.start({ ...options, build: () => assert.fail("repeated start") });
  frame();
  assert.deepEqual(events, ["build"]);
  assert.notEqual(span.textContent, options.message);
  assert.equal(frame(), true);
  assert.deepEqual(events, ["build", "draw"]);
  assert.equal(loader.active, false);
  assert.equal(panel.hidden, true);
  assert.equal(menu.inert, false);
});

for (const stage of ["cancel", "build", "draw"]) {
  test("session " + stage + " interruption restores controls and permits a retry", () => {
    const { panel, menu, loader, events, options } = fixture();
    loader.start({ ...options, build() {
      if (stage === "build") throw new Error(stage);
      return stage !== "cancel";
    } });
    const step = () => loader.advance(() => { throw new Error("draw"); });
    step();
    step();
    if (stage === "draw") step();
    assert.deepEqual(events, stage === "cancel" ? [] : [stage]);
    assert.equal(panel.hidden, true);
    assert.equal(menu.inert, false);
    assert.equal(loader.active, false);
    loader.start(options);
    loader.advance();
    loader.advance();
    assert.equal(loader.advance(() => {}), true);
  });
}
