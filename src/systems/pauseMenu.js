import { roomCombatModes } from "./roomCombat.js";

// Only the local hero's encounter takes priority over the room scoreboard.
// A party elsewhere in the Crownring doesn't put this hero in the arena.
export function pauseSummary(state) {
  const { role, mode, board, localId, ring, activity, protectedHere } = state;
  const room = role && roomCombatModes[mode];
  const pvp = room && mode === "pvp" && board;
  const winner = pvp?.winner;
  const view = {
    title: room ? room.label : "Solo journey",
    exit: role === "host" ? "Close room" : role === "join" ? "Leave room" : "Return to title",
    rules: room?.detail,
    scores: pvp ? (winner && role === "host" ? "Standings & rematch" : "Standings & event log") : "",
    map: false
  };
  if (ring) {
    const bell = ring.phase === "intermission";
    return {
      ...view, title: "Crownring", topic: bell ? "At the bell" : "Trial in progress",
      objective: (bell ? "Next wave · " : "Wave ") + (ring.wave + Number(bell)),
      detail: [ring.localXpEarned + " XP earned", ring.pot + " XP at stake", ring.oath && "Blood oath"].filter(Boolean).join(" · "),
      yield: bell && ring.pot ? "Bank " + ring.pot + " XP & leave" : bell ? "Leave trial" : "Yield trial"
    };
  }
  if (activity) return { ...view, ...activity };
  if (room && mode === "pvp") {
    if (!pvp || !pvp.round) return {
      ...view, topic:"PvP lobby", objective: pvp ? "Waiting for the host" : "Syncing scores",
      detail:"Scoring starts when the host enters the valley."
    };
    const me = pvp.standings.find(row => row.id === localId);
    const ranked = pvp.standings.some(row => row.kos > 0);
    const goal = pvp.limit ? "First to " + pvp.limit + " KOs" : "Open play";
    return {
      ...view, stats:me, topic:"Round " + pvp.round + " · " + goal,
      objective: winner ? (winner.id === localId ? "You won!" : winner.name + " won")
        : me && ranked ? "Your rank · #" + me.rank : "Your score",
      detail: winner ? (role === "host" ? "Start the next round in standings." : "Waiting for the host to start the next round.")
        : protectedHere ? "Protected from player attacks" : "Player combat active"
    };
  }
  const route = state.route;
  return {
    ...view, topic:route ? "Current route" : "Exploration", map:true,
    objective:route || "Suncrest Vale",
    detail:room && mode === "friendly"
      ? (protectedHere ? "Protected from player attacks" : "Friendly hits leave at least 1 HP.")
      : state.distance || (room ? "Fight together for shared XP." : state.progress)
  };
}

export function createPauseMenu(doc, { exit, yieldTrial, journal, scores, help }) {
  const byId = id => doc.getElementById(id);
  const menu = byId("pauseMenu");
  const card = menu.closest(".start-card");
  const home = byId("pauseHome");
  const page = byId("pausePage");
  const text = (id, value) => {
    const node = byId(id);
    if (node.textContent !== String(value)) node.textContent = value;
  };
  const show = (id, visible) => {
    const node = byId(id);
    if (node.hidden !== !visible) node.hidden = !visible;
  };
  const sections = ["playSettings", "pauseParty", "pauseConfirm"];
  let from, action, state;
  function open(id, title, trigger) {
    from = trigger;
    home.hidden = true;
    page.hidden = false;
    for (const section of sections) show(section, section === id);
    text("pausePageTitle", title);
    text("pauseBack", id === "pauseConfirm" ? "Cancel" : "Back");
    card.scrollTop = 0;
    byId("pauseBack").focus({preventScroll:true});
  }
  function back() {
    if (page.hidden) return false;
    action = null;
    page.hidden = true;
    for (const section of sections) show(section, false);
    home.hidden = false;
    byId("fullscreenHint").hidden = true;
    card.scrollTop = 0;
    (from?.hidden ? byId("resumeButton") : from)?.focus();
    return true;
  }
  function confirm(trigger, label, warning, commit) {
    action = commit;
    text("pauseWarning", warning);
    text("pauseAccept", label);
    open("pauseConfirm", label + "?", trigger);
  }
  byId("pauseSettings").onclick = e => open("playSettings", "Settings", e.currentTarget);
  byId("pausePlayers").onclick = e => open("pauseParty", "Players", e.currentTarget);
  byId("pauseBack").onclick = back;
  byId("pauseHelp").onclick = help;
  byId("pauseScores").onclick = scores;
  byId("pauseMap").onclick = () => journal("placesTab");
  byId("pauseEffects").onclick = () => journal("buffsTab");
  byId("pauseExit").onclick = e => {
    const {role, ring} = state;
    if (!role && !ring) return exit();
    const warning = role === "host" ? "Everyone will be disconnected and the room will close."
      : role ? "You’ll disconnect from this room. You can rejoin while the host keeps it open."
      : "This ends your trial. Unbanked bonus XP will be lost.";
    confirm(e.currentTarget, byId("pauseExitLabel").textContent, warning, exit);
  };
  byId("handheldYieldButton").onclick = e => {
    const {ring} = state;
    if (!ring) return;
    if (ring.phase === "intermission") return yieldTrial();
    confirm(e.currentTarget, "Yield trial", "Return to the valley and lose any unbanked bonus XP.", yieldTrial);
  };
  byId("pauseAccept").onclick = () => {
    const commit = action;
    back();
    commit?.();
  };

  function render(next) {
    // A live room can finish the trial while the confirmation is open.
    if (action && (state.role !== next.role || state.ring?.phase !== next.ring?.phase)) back();
    state = next;
    const { role, mode, code, connected, hero, level, hp, weapon, count, save } = next;
    const view = pauseSummary(next);
    const live = role && connected;
    if (byId("pauseHero").dataset.hero !== hero.key) byId("pauseHero").dataset.hero = hero.key;
    menu.classList.toggle("live", !!live);
    text("pauseMode", role ? (role === "host" ? "Host" : "Guest") + (next.ring ? " · " + roomCombatModes[mode].label : "") : "Game paused");
    text("pauseTitle", view.title);
    show("pauseRoom", role);
    text("pauseRoom", "Room " + code);
    const status = role ? (live ? "Combat continues" : "Reconnecting…") : save;
    text("pauseStatus", status);
    text("pauseLiveNote", role ? status : "");
    show("pausePlayers", role);
    text("pauseCount", count);
    text("pauseRules", view.rules || "");
    text("pauseExitLabel", view.exit);
    text("pauseClass", hero.name);
    text("pauseLevel", "Lv " + level);
    text("pauseHealth", hp + " HP");
    text("pauseWeapon", weapon);
    text("pauseTopic", view.topic);
    text("pauseObjective", view.objective);
    text("pauseDetail", view.detail);
    show("pauseStats", view.stats);
    if (view.stats) {
      text("pauseKos", view.stats.kos);
      text("pauseAssists", view.stats.assists);
      text("pauseDeaths", view.stats.deaths);
      text("pauseStreak", view.stats.streak);
    }
    show("pauseScores", view.scores);
    const label = byId("pauseScores").firstElementChild;
    if (label.textContent !== view.scores) label.textContent = view.scores;
    show("pauseMap", view.map);
    show("handheldYieldButton", view.yield);
    if (view.yield) text("handheldYieldButton", view.yield);
  }

  return {
    render, back,
    get atHome() { return !menu.hidden && !card.hidden && !home.hidden; },
    setVisible(visible) {
      menu.hidden = !visible;
      if (visible) {
        back();
        byId("resumeButton").focus({preventScroll:true});
      }
    }
  };
}
