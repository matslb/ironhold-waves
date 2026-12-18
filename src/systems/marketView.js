import { comparedValue, weaponHighlights } from "./weaponHighlights.js";

// The shop only previews and requests purchases. Inventory, prices and
// whether an item can be worn always come back from the current save.
const marks = {
  lock: "M8 14h16v14H8zM11 14V9a5 5 0 0 1 10 0v5M16 20v3",
  shop: "M3 12l4-8h18l4 8M4 12q3 7 8 0 4 7 8 0 4 7 8 0M13 4l-1 8m7-8 1 8M6 16v12h20V16M6 21h20",
  coin: "M16 2a14 14 0 1 0 0 28 14 14 0 1 0 0-28ZM6 12l6 3 4-7 4 7 6-3-3 9H9zM10 24h12",
  turn: "M10 9C-2 11 0 21 12 23h10M9 5l3 4-5 4M22 23c12-2 10-12-2-14h-8m10 18-3-4 5-4",
  close: "M8 8l16 16M8 24 24 8",
  Kits: "M4 4l6 2 15 16-3 3L6 10zM19 26l7-7m-3 4 5 5M20 13l6-5 1-4-5 1-5 5M13 20l-4 5-3-3 5-5M6 19l7 7m-4-3-5 5",
  cinder: "M15 3q1 7-5 12L8 10q-9 17 8 19 17-2 8-20l-3 6q0-7-6-12ZM16 28q-7-4 1-11 5 8-1 11",
  gale: "M4 12h14a4 4 0 1 0-4-4M6 16h19a4 4 0 0 0 0-8M3 20h14a4 4 0 1 1-4 4",
  storm: "M19 3 6 18h9l-2 11 13-16h-9z",
  rime: "M16 3v26M5 10l22 12M5 22l22-12M12 5l4 4 4-4M12 27l4-4 4 4M5 14l5-1-1-6M23 7l-1 6 5 1M5 18l5 1-1 6M23 25l-1-6 5-1",
  thorn: "M5 27Q15 21 16 4l4 7 7-3-5 10 5 1q-6 5-15 5M9 22 4 9l8 5",
  dawn: "M3 22h26M9 26h14M8 21a8 8 0 0 1 16 0M16 4v5M6 8l3 3M26 8l-3 3M3 15l2 1M29 15l-2 1",
  dusk: "M26 20A12 12 0 1 1 13 4q-4 17 13 16ZM23 4l1 4 4 1-4 1-1 4-1-4-4-1 4-1z",
  stone: "M3 24 13 6l6 11 4-7 6 14ZM13 6l-1 12 7 6M19 17l-2 4",
  echo: "M12 6 4 16l8 10 8-10zM20 6l8 10-8 10M12 14l2 2-2 2-2-2z",
  void: "M20 16a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM16 7Q5 7 3 17 3 3 16 3M16 25q11 0 13-10 0 14-13 14M7 16q0 11 10 13Q3 29 3 16M25 16Q25 5 15 3q14 0 14 13",
  Outfits: "M11 4Q16 12 21 4l8 4-3 8-4-2 2 14H8l2-14-4 2-3-8zM10 20h12M16 8v6",
  Apparel: "M5 7l8-3 4 5 10-2v8l-7 2 6 9-7 2-6-10-8 2zM5 15l22-5M13 18l7-1",
  Coats: "M8 28q8-3 8-11l-8 5-5-5 8-9V3l6 4 4-4-1 6q8 4 9 19zM11 13h1m7 0q6 4 6 11",
  Armor: "M5 5q11 5 22 0v11q0 6-11 13Q5 22 5 16zM16 8v21M5 12l11 5 11-5M6 18l10 5 10-5",
  reed:"M5 28l9-12-2-6 4-6 12 4-10 1 3 9-5 9M9 22l-6-8 9 3M14 28l-3-3",
  kiln:"M15 3l9 11 2-4q7 17-10 19Q0 28 6 14l4 4zM16 28l-5-6 6-7 4 7z",
  nautilus:"M16 29Q-3 27 5 10 14-3 26 9q9 17-8 16-12-1-8-11 8-8 12 1 1 7-6 4v-3M10 5l3 7M5 10l6 3",
  antler:"M6 3l2 9 8 7 8-7 2-9M3 9l5 3 4-6m17 3-5 3-4-6M9 20l7 9 7-9-7-3z",
  flaskbelt:"M3 9l26-3v7L3 16zM13 11h6v6q11 10-3 11-14-1-3-11zM9 21h14",
  gorget:"M4 5l5-2q7 8 14 0l5 2-2 15-10 9-10-9zM6 9q10 10 20 0M16 14l4 5-4 5-4-5z",
  pinions:"M4 25l2-11L29 4l-4 10-6 2 4 2-5 4-5 1 3 3-8 2zM7 24l15-14",
  pine: "M16 5 9 15h4L6 23h20l-7-8h4zM16 24v3",
  rose: "M16 9Q16 1 10 9q-10 0-4 8-2 8 6 6 4 9 8 0 8 2 6-6 6-8-4-8-6-8-6 0ZM16 12l4 4-4 4-4-4z",
  star: "M16 3l3 10 10 3-10 3-3 10-3-10-10-3 10-3zM7 7l2 2M23 9l2-2M7 25l2-2M23 23l2 2",
  sash: "M4 14 28 5v9L4 23zm10 5 4 9 6-3-5-8m1-9v9",
  mint:"M10 4h12l6 24-12-4-12 4zM11 11l3 3 2-5 2 5 3-3-1 8h-8z",
  orchard:"M10 4h12l6 24-12-4-12 4zM12 21q-5-9 9-12 0 12-9 12l6-8",
  furnace:"M10 4h12l6 24-12-4-12 4zM16 8l5 7-5 6-5-6zM11 15h10",
  keel:"M10 4h12l6 24-12-4-12 4zM9 16h14l-4 5h-6zM16 16V8l5 6h-5",
  zenith:"M10 4h12l6 24-12-4-12 4zM16 8l2 5 5 2-5 2-2 5-2-5-5-2 5-2z",
  medic:"M11 4h10l6 21-11 3-11-3zM14 10h4v4h4v4h-4v4h-4v-4h-4v-4h4z",
  herald:"M11 4h10l6 21-11 3-11-3zM10 20l12-9-3 7-4 2z",
  carillon:"M11 4h10l6 21-11 3-11-3zM11 19l2-8 3-2 3 2 2 8zM15 22h2",
  bastion:"M11 4h10l6 21-11 3-11-3zM10 11l6-2 6 2-2 7-4 4-4-4z",
  bracers: "M7 6h18l-3 20H10zM8 10h16M10 22h12M16 12l3 4-3 4-3-4z",
  pearl: "M11 10q5-7 10 0 8-2 6 7l-7 8h-8l-7-8q-2-9 6-7ZM11 10l3 12M21 10l-3 12M16 11v9",
  ember: "M17 4q-11 7-6 15L6 15q-2 11 10 12 15-1 8-17l-4 6zM16 27q-5-5 1-9 5 6-1 9",
  orchid: "M16 19Q8 11 16 5q8 6 0 14ZM16 21Q12 10 5 12q0 11 11 9 11 2 11-9-7-2-11 9ZM9 26l7-5 7 5",
  scale: "M4 7h24M4 7q0 10 8 7 4 4 8 0 8 3 8-7M12 7v7m8-7v7M7 15q0 9 9 5 9 4 9-5M16 16v4M11 22q5 10 10 0",
  briarweave: "M16 28C4 24 3 12 5 5q8 1 11 8Q19 6 27 5c2 7 1 19-11 23ZM8 10l8 14 8-14M6 16l6 2m14-2-6 2M16 3l3 4-3 4-3-4z",
  breakwater: "M5 7l11-4 11 4v9q-1 8-11 13Q6 24 5 16zM6 17q4-3 7-7 4-5 10 1-6-2-6 4 4 5 9 1M8 21q4-4 8 0 4 3 8-1",
  sunhawk: "M10 9a6 6 0 0 1 12 0M2 10l10 4 4 6 4-6 10-4-3 7-5 1 3 2-6 4-3 5-3-5-6-4 3-2-5-1zM16 10v5",
  frosthart: "M5 4l3 9 8 5 8-5 3-9M3 10l5 3 3-7m18 4-5 3-3-7M16 12l5 8-5 9-5-9zM11 20h10m-5-6v13",
  plate: "M6 7l5-2q5 8 10 0l5 2q-4 8 0 10l-4 10H10L6 17q4-2 0-10ZM8 14l8 4 8-4M16 9v13M9 21l7 2 7-2"
};

function icon(mark) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 32 32");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", marks[mark]);
  svg.append(path);
  return svg;
}

export { icon as marketIcon };

function node(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text) el.textContent = text;
  return el;
}

function button(className, action) {
  const el = node("button", className);
  el.type = "button";
  el.addEventListener("click", action);
  return el;
}

export function createMarketView({ root, preview, select, readWeapon, trade, close }) {
  let state, item;
  const head = node("header", "market-head");
  const purse = node("span", "market-purse");
  const balance = node("strong", "market-balance");
  purse.append(icon("coin"), balance, "crowns");
  const exit = button("market-exit", close);
  exit.setAttribute("aria-label", "Close market");
  exit.append(icon("close"));
  const title = node("h2", "market-title");
  head.append(icon("shop"), title, purse, exit);

  const stage = node("div", "market-stage");
  preview.setAttribute("role", "img");
  const turn = node("span", "market-turn", "Drag to turn");
  turn.prepend(icon("turn"));
  const level = node("strong", "market-level");
  stage.append(preview, turn, level);
  const caption = node("div", "market-caption");
  const name = node("h3", "market-name");
  const summary = node("p", "market-summary");
  const detail = node("p", "market-detail");
  const effect = node("div", "market-effect");
  effect.append(summary, detail);
  const fitting = node("div", "market-fitting");
  fitting.append(stage, caption);
  caption.append(name, effect);
  caption.setAttribute("aria-live", "polite");

  const tabs = node("div", "market-tabs");
  tabs.setAttribute("role", "group");
  tabs.setAttribute("aria-label", "Category");
  const stock = node("div", "market-stock");
  stock.setAttribute("role", "group");
  const action = button("market-action", () => trade(item.id));
  const note = node("div", "market-note");
  note.setAttribute("role", "status");
  root.replaceChildren(head, fitting, tabs, stock, action, note);

  function show(selected, notice = "") {
    const changed = item?.category !== selected.category;
    item = selected;
    const kit = item.category === "Kits";
    if (changed) {
      for (const tab of tabs.children) tab.setAttribute("aria-pressed", tab.dataset.category === item.category);
      stock.classList.toggle("market-kits", kit);
      fitting.classList.toggle("market-weapons", kit);
      stock.setAttribute("aria-label", item.category);
      stock.replaceChildren(...state.items.filter(entry => entry.category === item.category).map(entry => {
        const row = button("market-item", () => show(state.items.find(i => i.id === entry.id)));
        row.dataset.item = entry.id;
        const badge = node("span", "market-badge");
        if (kit) row.dataset.affix = entry.affix;
        badge.append(icon(kit ? entry.affix : marks[entry.id] ? entry.id : entry.category));
        row.append(badge, node("strong", "market-label", entry.name), node("span", "market-price"));
        return row;
      }));
      stock.scrollTop = 0;
    }
    for (const row of stock.children) {
      const entry = state.items.find(i => i.id === row.dataset.item);
      row.setAttribute("aria-pressed", entry.id === item.id);
      const price = row.lastElementChild;
      const owned = entry.equipped ? "Equipped" : entry.owned ? "Owned" : "";
      const rating = kit ? ", weapon level " + entry.weaponLevel : "";
      const requirement = entry.locked ? ", unlocks at hero level " + entry.level : "";
      row.setAttribute("aria-label", entry.name + rating + ", " + (owned || entry.price + " crowns" + requirement));
      price.classList.toggle("market-locked", kit && entry.locked);
      if (owned) price.textContent = owned;
      else if (kit && entry.locked) price.replaceChildren(icon("lock"));
      else if (entry.locked) price.textContent = "Lv " + entry.level;
      else price.replaceChildren(icon("coin"), String(entry.price));
      if (kit) price.prepend(node("span", "market-rating", "Lv " + entry.weaponLevel));
      price.classList.toggle("market-worn", entry.equipped);
    }

    name.textContent = item.name;
    if (kit) {
      const card = readWeapon(item.id);
      const equipped = item.equipped ? card : readWeapon();
      stage.dataset.affix = summary.dataset.affix = item.affix;
      level.textContent = "Weapon Lv " + card.level;
      summary.replaceChildren(icon(item.affix), node("span", "", item.summary));
      detail.textContent = card.effect.total;
      // Show secondary modifiers at their effective values. Static catalog
      // penalties are relative to the starter weapon, not the equipped one.
      card.rows.forEach((row, i) => {
        if (i < 3 || !row.relevant) return;
        if (detail.textContent) detail.append(" · ");
        detail.append(row.name + " ", comparedValue("b", row, equipped.rows[i]));
      });
      caption.replaceChildren(name, effect, weaponHighlights(card, equipped, "vs "));
    } else {
      delete stage.dataset.affix;
      delete summary.dataset.affix;
      level.textContent = "";
      summary.textContent = item.summary;
      detail.textContent = item.detail || "";
      caption.replaceChildren(name, effect);
    }
    const selectedRow = stock.querySelector('[aria-pressed="true"]');
    preview.setAttribute("aria-label", item.name + (kit ? ", weapon level " + item.weaponLevel : "") + " preview");
    balance.textContent = state.balance;
    const short = item.price - state.balance;
    action.disabled = !!(item.equipped || item.blocked || (!item.owned && short > 0));
    action.textContent = item.blocked ? item.blocked + (item.locked ? " · " + item.price + " crowns" : "") : (item.equipped ? "Equipped"
      : item.owned ? "Equip" : short > 0 ? "Need " + short + " more crown" + (short === 1 ? "" : "s")
      : "Buy & equip · " + item.price + " crowns");
    if (kit && !notice && state.equippedName) {
      note.replaceChildren("Equipped · ", node("strong", "", state.equippedName));
    } else {
      note.textContent = notice || "Earn crowns from fallen enemies, quests, treasure and arena wins.";
    }
    note.classList.toggle("market-notice", !!notice);
    selectedRow.scrollIntoView({block:"nearest"});
    select(item);
  }

  function choose(category) {
    const options = state.items.filter(entry => entry.category === category);
    show(options.find(entry => !entry.owned && !entry.blocked)
      || options.find(entry => !entry.owned) || options.find(entry => entry.equipped) || options[0]);
  }

  root.addEventListener("cancel", event => {
    event.preventDefault();
    close();
  });
  root.addEventListener("keydown", event => {
    event.stopPropagation();
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const horizontal = ["ArrowLeft", "ArrowRight"].includes(event.key);
    if (!horizontal && !["ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    const group = horizontal ? tabs : stock;
    const choices = [...group.children];
    const step = ["ArrowLeft", "ArrowUp"].includes(event.key) ? -1 : 1;
    const index = choices.indexOf(group.querySelector('[aria-pressed="true"]'));
    const next = choices[(index + choices.length + step) % choices.length];
    next.click();
    next.focus();
  });

  return {
    open(next, merchant) {
      title.textContent = merchant;
      root.setAttribute("aria-label", "Trade with " + merchant);
      state = next;
      item = null;
      const categories = [...new Set(state.items.map(entry => entry.category))];
      tabs.replaceChildren(...categories.map(category => {
        const tab = button("market-tab", () => choose(category));
        tab.dataset.category = category;
        const label = category === "Armor" || category === "Coats" ? "Mount " + category.toLowerCase() : category;
        tab.append(icon(category), label);
        return tab;
      }));
      root.hidden = false;
      if (!root.open) root.showModal();
      stage.prepend(preview);
      choose(categories[0]);
      stock.querySelector('[aria-pressed="true"]').focus();
    },
    refresh(next) {
      if (!root.open) return;
      state = next;
      const buying = action === document.activeElement;
      show(state.items.find(entry => entry.id === item.id), state.notice);
      if (buying && action.disabled) stock.querySelector('[aria-pressed="true"]').focus();
    },
    close() {
      root.close();
      root.hidden = true;
    }
  };
}
