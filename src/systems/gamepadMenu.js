// Use the real buttons, form controls and focus targets. Lists in the journal,
// market, conversation and bell can be replaced while a menu stays open.
const targets = "button, input, select, summary, #journalMap, #pvpHistory";
const pages = '[role="tab"], .market-tab';
const visible = el => !el.disabled && !el.closest("[hidden], [inert]") &&
  el.getClientRects().length > 0 && getComputedStyle(el).visibility === "visible";

function focus(el) {
  if (!el) return;
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block:"nearest", inline:"nearest" });
}

function cycle(list, current, step) {
  return list[(list.indexOf(current) + step + list.length) % list.length];
}

export function neighbor(items, current, direction) {
  const horizontal = direction === "Left" || direction === "Right";
  const sign = direction === "Left" || direction === "Up" ? -1 : 1;
  const from = current.getBoundingClientRect();
  let best, score = Infinity;
  for (const item of items) {
    if (item === current) continue;
    const to = item.getBoundingClientRect();
    const x = to.left - from.left + (to.width - from.width) / 2;
    const y = to.top - from.top + (to.height - from.height) / 2;
    const distance = sign * (horizontal ? x : y);
    if (distance < 2) continue;
    const across = Math.abs(horizontal ? y : x);
    const cost = distance + 2 * across + across * across / distance;
    if (cost < score) { best = item; score = cost; }
  }
  // Document order also connects irregular layouts and single-row menus.
  return best || cycle(items, current, sign);
}

function adjust(el, step) {
  if (el.type === "range") el.stepUp(step);
  else if (el.tagName === "SELECT") {
    const choices = [...el.options].filter(option => !option.disabled);
    cycle(choices, el.selectedOptions[0], step).selected = true;
  } else return false;
  el.dispatchEvent(new Event("input", { bubbles:true }));
  el.dispatchEvent(new Event("change", { bubbles:true }));
  return true;
}

function scroll(root, current, delta) {
  let el = root.id === "handheldJournal" ? document.getElementById("journalDetails")
    : current.closest("#helpPanel") ? document.getElementById("helpBody") : current;
  while (el && root.contains(el)) {
    if (el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY)) {
      const before = el.scrollTop;
      el.scrollTop += delta;
      if (before !== el.scrollTop) return;
    }
    el = el.parentElement;
  }
}

function preferred(root) {
  const defaults = {
    overlay: {
      landing:"#resumeGameButton, #startSessionButton", joinSetup:"#roomCodeInput",
      pause:"#resumeButton", over:"#restartButton"
    }[root.dataset.phase] || ".character-card.selected, #restartButton",
    journeyTutorial:"#tutorialBegin", bell:"#keepSigil, [data-sigil]", handheldJournal:'[aria-selected="true"]',
    visit:"[data-station]", moonwake:'[data-action="launch"], [data-cell], [data-action="next"]',
    benchDialog:".selected", saveDialog:"#closeSave"
  }[root.id];
  return defaults && [...root.querySelectorAll(defaults)].find(visible);
}

export function createGamepadMenu({ back, journal, placePin, rotate, station }) {
  const editor = document.getElementById("padKeyboard");
  const keys = editor.querySelector(".pad-keys");
  const output = editor.querySelector("output");
  const marker = document.getElementById("padMarker");
  let last, phase, field, cursor;

  function edit(input) {
    field = input;
    const numeric = field.inputMode === "numeric";
    editor.classList.toggle("numbers", numeric);
    editor.querySelector("h2").textContent = field.getAttribute("aria-label");
    output.textContent = field.value;
    const chars = numeric ? "1234567890" : "1234567890qwertyuiopasdfghjkl-zxcvbnm_?!";
    keys.replaceChildren();
    const labels = numeric ? ["Erase","Done"] : ["Shift","Space","Erase","Clear","Done"];
    for (const label of [...chars, ...labels]) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.onclick = () => type(button.textContent);
      keys.append(button);
    }
    editor.showModal();
    focus(keys.children[numeric ? 0 : 10]);
  }

  function finish(commit) {
    const input = field;
    field = null;
    editor.close();
    if (!commit || !visible(input)) return;
    input.value = output.textContent;
    input.dispatchEvent(new Event("input", { bubbles:true }));
    input.dispatchEvent(new Event("change", { bubbles:true }));
    if (input.form) input.form.requestSubmit();
    else if (input.id === "roomCodeInput") focus(document.getElementById("joinButton"));
  }

  function type(key) {
    if (key === "Done") return finish(true);
    if (key === "Shift") {
      for (const b of keys.children) {
        const s = b.textContent;
        if (s.length === 1) b.textContent = s === s.toLowerCase() ? s.toUpperCase() : s.toLowerCase();
      }
    } else if (key === "Erase") output.textContent = output.textContent.slice(0, -1);
    else if (key === "Clear") output.textContent = "";
    else if (output.textContent.length < field.maxLength) output.textContent += key === "Space" ? " " : key;
    output.scrollTop = output.scrollHeight;
  }

  function stopPin() {
    cursor = null;
    marker.hidden = true;
  }

  function aim(left, step, dt) {
    const x = cursor.x + left.x * dt * .46 + (step === "Left" ? -.01 : step === "Right" ? .01 : 0);
    const y = cursor.y + left.z * dt * .46 + (step === "Up" ? -.01 : step === "Down" ? .01 : 0);
    const limit = Math.max(1, Math.hypot(x,y) / .444);
    cursor = { x:x / limit, y:y / limit };
    marker.style.transform = "translate(" + cursor.x * 100 + "%," + cursor.y * 100 + "%)";
    marker.hidden = false;
  }

  function reset() {
    if (field) finish(false);
    stopPin();
    last = null;
  }

  function update(root, pressed, step, left, right, dt) {
    if (field && (!editor.open || field.closest("[hidden], .hidden") || field.disabled)) {
      finish(false);
      return;
    }
    const mode = root.dataset.phase || root.dataset.mode;
    const returning = last === editor || (last?.id === "valleyMarket" && root.id === "questDialog")
      || (last?.id === "playSettings" && root.id === "overlay");
    const changed = last !== root || phase !== mode;
    if (changed) {
      last = root;
      phase = mode;
      stopPin();
    }
    if ((root.id === "handheldJournal" || (root.id === "overlay" && mode === "pause")) &&
        (pressed("View") || pressed("Map"))) {
      stopPin();
      return journal(pressed("Map") && !pressed("View"));
    }
    if (cursor) {
      if (pressed("B") || pressed("Menu")) stopPin();
      else if (pressed("A")) {
        if (placePin(.5 + cursor.x, .5 + cursor.y)) stopPin();
      } else if (left.x || left.z || step) aim(left, left.x || left.z ? null : step, dt);
      return;
    }
    if (root === editor) {
      if (pressed("B")) return finish(false);
      if (pressed("Menu")) return finish(true);
      if (pressed("X")) return type("Erase");
      if (pressed("Y") && field.inputMode !== "numeric") return type("Space");
    }
    if (pressed("B") || pressed("Menu")) {
      back(root, pressed("Menu"));
      return;
    }
    if (root.id === "visit" && pressed("X")) return station();
    if (root.id === "moonwake" && mode === "flying") return;
    if (right.x && (root.id === "valleyMarket" || (root.id === "handheldJournal" &&
        root.querySelector(".gear-stage canvas")?.getClientRects().length))) rotate(right.x * dt * 4);
    let current = document.activeElement;
    const bump = Number(pressed("RB")) - Number(pressed("LB"));
    const page = Number(pressed("RT")) - Number(pressed("LT"));
    const input = step || bump || page || pressed("A");
    if (!changed && !input && current.matches(targets) && root.contains(current) &&
        !current.disabled && !current.closest("[hidden]")) {
      if (right.z) scroll(root, current, right.z * 640 * dt);
      return;
    }

    const items = [...root.querySelectorAll(targets)].filter(visible);
    if (!items.length) return;
    if ((changed && !returning) || !items.includes(current)) {
      current = preferred(root) || (items.includes(current) ? current : items[0]);
      focus(current);
    }
    // A combat press on the frame the bell opens must not accept a choice or retire.
    if (changed && root.id === "bell") return;
    if (page) {
      const tabs = items.filter(el => el.matches(pages));
      if (tabs.length) {
        const tab = cycle(tabs, tabs.find(el => el.matches('[aria-selected="true"], [aria-pressed="true"]')), page);
        focus(tab);
        tab.click();
      }
    } else if (bump) {
      focus(cycle(items, current, bump));
    } else if (pressed("A")) {
      if (current.id === "journalMap") {
        cursor = { x:0, y:0 };
        aim(left, null, 0);
      } else if (current.type === "text") edit(current);
      else if (current.tagName === "SELECT") adjust(current, 1);
      else current.click();
    } else if (step) {
      if ((step === "Left" || step === "Right") && adjust(current, step === "Left" ? -1 : 1)) return;
      focus(neighbor(items, current, step));
    } else if (right.z) scroll(root, current, right.z * 640 * dt);
  }

  return { update, reset, get editing() { return !!field; } };
}
