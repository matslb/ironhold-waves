import { setPromptText } from "./gamepadPrompts.js";
// Native modality keeps focus and pointer events inside the open sheet.
// A row invokes the same action for a tap, a number key or Enter.
export function createConversation(dialog, { leave, back, ask, move }) {
  const find = id => dialog.querySelector("#" + id);
  const form = find("askForm");
  const input = find("askText");
  // Tapping Ask must not move the form out from under the pointer while
  // the on-screen keyboard collapses.
  form.querySelector("button").addEventListener("pointerdown", event => {
    if (document.activeElement === input) event.preventDefault();
  });
  const list = find("dialogueTopics");
  const nearby = find("nearbyButton");
  const backButton = find("questBackButton");
  const close = find("questCloseButton");

  function goBack() {
    if (backButton.hidden) leave();
    else back();
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const query = input.value.trim();
    if (query) ask(query);
    else input.focus();
  });
  close.addEventListener("click", leave);
  backButton.addEventListener("click", back);
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    goBack();
  });

  function handleKey(event) {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    const { code, repeat } = event;
    if (code === "Escape") {
      event.preventDefault();
      if (!repeat) goBack();
      return;
    }
    if (event.target === input) return;
    if (/^(Digit|Numpad)[1-9]$/.test(code)) {
      event.preventDefault();
      if (!repeat) list.children[Number(code.slice(-1)) - 1]?.click();
      return;
    }
    if (code === "KeyE") {
      event.preventDefault();
      if (!repeat) goBack();
      return;
    }
    if (repeat && ["Enter", "NumpadEnter", "Space"].includes(code)) event.preventDefault();
    const previous = ["ArrowLeft", "ArrowUp", "KeyW"].includes(code);
    if (!previous && !["ArrowRight", "ArrowDown", "KeyS"].includes(code)) return;
    event.preventDefault();
    const controls = [...dialog.querySelectorAll("button:enabled, input")].filter(b => !b.closest("[hidden]"));
    const index = controls.indexOf(document.activeElement);
    controls[(index + controls.length + (previous ? -1 : 1)) % controls.length]?.focus();
    move();
  }

  function row({ title, detail, action, disabled, id }, index) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.action = id;
    const key = document.createElement("kbd");
    key.textContent = String(index + 1);
    const copy = document.createElement("span");
    copy.textContent = title;
    if (detail) {
      const note = document.createElement("small");
      note.textContent = detail;
      copy.append(note);
    }
    button.append(key, copy);
    button.disabled = !!disabled;
    button.addEventListener("click", action);
    return button;
  }

  function render(view) {
    // The tracking choice shares the numbered actions, focus trap and
    // back gesture, including for discoveries without a speaker.
    dialog.classList.toggle("quest-choice", !!view.choice);
    dialog.querySelector(".likeness").hidden = !!view.choice;
    dialog.querySelector(".conversation-controls").hidden = !!view.choice;
    const typing = view.asking && !form.hidden && document.activeElement === input;
    for (const [id, text] of Object.entries({
      speakerRole: view.role, speakerState: view.state, questDialogTitle: view.name,
      questDialogPlayerLine: view.query,
      taskTitle: view.task, taskXp: view.xp,
      choicesTitle: view.heading
    })) find(id).textContent = text || "";
    setPromptText(find("questDialogBody"), view.line || "");
    setPromptText(find("questDialogStatus"), view.reward || "");
    setPromptText(find("dialogueHint"), view.hint || "");
    find("questDialogPlayerLine").hidden = !view.query;
    find("questTerms").hidden = !view.task && !view.reward;
    form.hidden = !view.asking;
    if (!typing) input.value = "";
    nearby.hidden = !view.nearby;
    nearby.textContent = view.nearby?.title || "";
    nearby.onclick = view.nearby?.action || null;
    backButton.hidden = !view.submenu;
    list.replaceChildren(...view.rows.map(row));
    if (!dialog.open) {
      dialog.hidden = false;
      dialog.showModal();
    }
    if (!typing) {
      dialog.scrollTop = 0;
      const preferred = view.asking && !view.touch ? input : view.focus || list.querySelector(":enabled") || backButton;
      preferred.focus({ preventScroll: true });
    }
  }

  function hide() {
    dialog.close();
    dialog.hidden = true;
    input.value = "";
    find("questDialogPlayerLine").textContent = "";
    nearby.onclick = null;
    list.replaceChildren();
  }

  return { render, hide, handleKey };
}