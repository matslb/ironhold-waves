function eventLabel(event) {
  if (event.kind === "start") return event.limit ? "Round started · First to " + event.limit : "Open play started";
  if (event.kind === "win") return event.name + " wins the round · " + event.kos + " knockouts";
  const labels = [event.attacker + " knocked out " + event.victim];
  if (event.move) labels.push(event.move);
  if (event.firstBlood) labels.push("First blood");
  if (event.shutdown) labels.push("Ended a " + event.shutdown + "-KO streak");
  if (event.streak) labels.push(event.streak + "-KO streak");
  if (event.assists.length) labels.push("Assisted by " + event.assists.join(", "));
  return labels.join(" · ");
}

function eventTime(event) {
  const minutes = Math.floor(event.seconds / 60);
  const seconds = String(event.seconds % 60).padStart(2, "0");
  return "Round " + event.round + " · " + minutes + ":" + seconds;
}

export function createPvpView(root, { close, rematch }) {
  const element = id => root.getElementById(id);
  const dialog = element("pvpStandings");
  const rows = element("pvpRows");
  const history = element("pvpHistory");
  const feed = element("pvpFeed");
  let feedTimer;
  element("pvpClose").addEventListener("click", close);
  element("pvpRematch").addEventListener("click", rematch);
  dialog.addEventListener("cancel", event => { event.preventDefault(); close(); });

  function eventRow(event, withTime) {
    const item = root.createElement("li");
    item.dataset.kind = event.kind;
    item.textContent = eventLabel(event);
    if (withTime) {
      const time = root.createElement("small");
      time.textContent = eventTime(event);
      item.append(time);
    }
    return item;
  }

  function render(board, localId, host, after = null) {
    const { standings, round, limit, winner } = board;
    element("pvpRound").textContent = winner
      ? winner.name + " won round " + round + (host ? "" : " · Waiting for the host")
      : (round ? "Round " + round : "Room lobby") + " · " + (limit ? "First to " + limit + " knockouts" : "Open play");
    element("pvpRematch").hidden = !(host && winner);
    element("pvpWinsHeading").hidden = !limit;
    element("pvpEmptyStandings").hidden = standings.length > 0;
    element("pvpEmptyHistory").hidden = board.history.length > 0;
    rows.replaceChildren(...standings.map(player => {
      const row = root.createElement("tr");
      row.dataset.local = String(player.id === localId);
      row.dataset.away = String(!player.present);
      for (const [index, value] of [player.rank, player.name, player.kos, player.assists, player.deaths, player.streak, player.wins].entries()) {
        const cell = root.createElement("td");
        cell.textContent = value;
        if (index === 1 && (player.id === localId || !player.present)) {
          const mark = root.createElement("small");
          mark.textContent = player.id === localId ? "You" : "Away";
          cell.append(mark);
        }
        if (index === 6) cell.hidden = !limit;
        row.append(cell);
      }
      return row;
    }));
    history.replaceChildren(...board.history.slice().reverse().map(event => eventRow(event, true)));

    if (after === null) return;
    const recent = board.history.filter(event => event.seq > after && (event.kind !== "start" || event.round > 1));
    if (!recent.length) return;
    for (const event of recent.slice(-3)) feed.prepend(eventRow(event, false));
    while (feed.children.length > 3) feed.lastElementChild.remove();
    feed.hidden = false;
    clearTimeout(feedTimer);
    feedTimer = setTimeout(clearFeed, 7200);
  }

  function clearFeed() {
    clearTimeout(feedTimer);
    feed.replaceChildren();
    feed.hidden = true;
  }

  return {
    render, clearFeed,
    get open() { return dialog.open; },
    show() { if (!dialog.open) dialog.showModal(); },
    hide() { if (dialog.open) dialog.close(); }
  };
}
