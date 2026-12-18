import { controllerLabels, padActions } from "../core/controls.js";
import { stickAxes } from "./handheldInput.js";

// Browser standard layout, named by position on the Xbox-style prompts.
const buttons = ["A", "B", "X", "Y", "LB", "RB", "LT", "RT", "View", "Menu", "L3", "R3",
  "Up", "Down", "Left", "Right"];
// Button 16 belongs to the system. On a PlayStation pad with a separate
// touchpad click (17), Create/Share (8) can go straight to the map.
const touchpadButtons = [...buttons, null, "View"];
touchpadButtons[8] = "Map";
const actions = Object.entries(padActions);

function direction(down, stick) {
  for (const key of ["Up", "Down", "Left", "Right"]) if (down.has(key)) return key;
  if (Math.max(Math.abs(stick.x), Math.abs(stick.z)) < .48) return null;
  return Math.abs(stick.x) > Math.abs(stick.z)
    ? stick.x > 0 ? "Right" : "Left"
    : stick.z > 0 ? "Down" : "Up";
}

function read(pad, layout) {
  const down = new Set();
  const names = layout.Map ? touchpadButtons : buttons;
  names.forEach((name, i) => {
    if (!name) return;
    const b = pad.buttons[i];
    if (b?.pressed || b?.value >= .5) down.add(name);
  });
  const stick = i => stickAxes(pad.axes[i] || 0, pad.axes[i+1] || 0, 1, .18);
  const left = stick(0), right = stick(2);
  return { down, left, right, active: !!(down.size || left.x || left.z || right.x || right.z) };
}

// A control held across a screen change belongs to the old screen until
// released. In particular, confirming a journey must never jump or fire.
export function createGamepadInput({ navigator, screen, preference, onMode, onConnection, onLoss, onCancel, onRelease,
    onAction, onLook, onMenu }) {
  const held = new Set();
  const indoor = { x: 0, z: 0 };
  const move = { x: 0, z: 0 };
  let previous = new Set(), blocked = new Set(), index = null, active = false;
  let controllerId, controllerLayout, lastScreen, lastPhase, repeat, delay = 0, waitLeft, waitRight, suspended = false;

  let leftWasHeld = false, rightWasHeld = false;

  function cancel() {
    indoor.x = indoor.z = move.x = move.z = 0;
    if (held.size) onCancel(held);
    held.clear();
    repeat = null;
  }

  function deactivate() {
    cancel();
    if (active) onMode(false);
    active = false;
    lastScreen = undefined;
  }

  function disconnect() {
    const playing = active && lastScreen === null;
    deactivate();
    index = null;
    onConnection?.(null);
    previous.clear();
    blocked.clear();
    if (playing) onLoss();
  }

  function update(dt) {
    if (suspended) return;
    let pads;
    try { pads = navigator.getGamepads?.(); }
    catch { pads = null; } // The browser may disallow gamepads in an embedded page.
    if (index !== null && (!pads?.[index]?.connected || pads[index].mapping !== "standard")) disconnect();
    if (!pads) return;
    let sample;
    for (let i = 0; i < pads.length; i++) {
      const pad = pads[i];
      if (!pad?.connected || pad.mapping !== "standard") continue;
      const layout = controllerLabels(pad.id, preference?.(), pad.buttons.length);
      const state = read(pad, layout);
      // The browser can expose a pad after its first tap has already
      // ended. Show its menu hints without moving focus or taking input.
      if (!state.active && index !== null && i !== index) continue;
      if (i !== index || controllerId !== pad.id) {
        if (active && !state.active) deactivate();
        else cancel();
        index = i;
        controllerId = pad.id;
        controllerLayout = layout;
        onConnection?.(controllerId, layout);
        active = false;
        previous.clear();
        lastScreen = undefined;
      } else if (layout !== controllerLayout) {
        controllerLayout = layout;
        onConnection?.(controllerId, layout);
      }
      sample = state;
      if (state.active) break;
    }
    if (!sample) return;
    const { down, left, right } = sample;
    const pressed = key => down.has(key) && !previous.has(key);
    if (!active && sample.active) {
      active = true;
      onMode(true, controllerId);
    }
    if (!active) { previous = down; return; }
    const root = screen();
    const phase = root?.dataset.phase || root?.dataset.mode;
    if (lastScreen !== root || phase !== lastPhase) {
      cancel();
      blocked = new Set(previous);
      waitLeft = lastScreen !== undefined && leftWasHeld;
      waitRight = lastScreen !== undefined && rightWasHeld;
      lastScreen = root;
      lastPhase = phase;
    }
    for (const key of blocked) if (!down.has(key)) blocked.delete(key);
    leftWasHeld = !!(left.x || left.z);
    rightWasHeld = !!(right.x || right.z);
    if (!leftWasHeld) waitLeft = false;
    if (!rightWasHeld) waitRight = false;
    if (waitLeft) left.x = left.z = 0;
    if (waitRight) right.x = right.z = 0;
    if (root) {
      if (root.id === "visit" || root.dataset.mode === "flying") {
        indoor.x = left.x;
        indoor.z = left.z;
      }
      const nav = direction(down, root.id === "visit" ? move : left);
      delay -= dt;
      const step = nav && !blocked.has(nav) && (nav !== repeat || delay <= 0);
      if (step) delay = nav === repeat ? .115 : .36;
      repeat = nav;
      onMenu(root, pressed, step ? nav : null, left, right, dt);
    } else {
      move.x = left.x;
      move.z = left.z;
      for (const key of ["Menu", "View", "Map", "Down", "L3"]) {
        if (pressed(key) && onAction(key)) {
          cancel();
          previous = down;
          return;
        }
      }
      if (right.x || right.z) {
        const gain = .35 + .65 * Math.hypot(right.x, right.z);
        onLook(right.x * gain * 3.3 * dt, right.z * gain * 2.25 * dt);
      }
      for (const [key, action] of actions) {
        if (!down.has(key) && held.delete(action)) onRelease(action);
        if (!pressed(key)) continue;
        held.add(action);
        if (onAction(action)) { cancel(); break; }
      }
    }
    previous = down;
  }
  return {
    move, indoor, held: action => held.has(action), update, deactivate,
    get active() { return active; },
    suspend() { suspended = true; cancel(); },
    resume() { suspended = false; },
    disconnected(i) { if (index === i) disconnect(); }
  };
}
