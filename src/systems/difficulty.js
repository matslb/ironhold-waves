// Scale enemy hits before guard, armor and other defenses. In a room the
// host sends the adjusted hit, so a delayed packet never changes difficulty.
const percent = {
  easy: { damage:65, health:85 },
  medium: { damage:85, health:93 },
  hard: { damage:100, health:100 },
  veryHard: { damage:125, health:110 }
};
const valid = value => typeof value === "string" && Object.hasOwn(percent, value);
const key = "ironhold-difficulty";

// Retain the original maximum so switching modes never compounds a health change.
// Keep fractional progress as in party resizing, without reviving defeated foes.
function remaining(current, previous, next) {
  if (previous === next || current <= 1) return current;
  if (current === previous) return next;
  return Math.max(1, current * next / previous);
}

export function setEnemyHealth(enemy, { base = enemy.baseMaxHealth ?? enemy.maxHealth, rate = enemy.healthRate ?? 100 }) {
  const next = Math.max(1, Math.round(base * rate / 100));
  enemy.baseMaxHealth = base;
  enemy.healthRate = rate;
  enemy.health = remaining(enemy.health, enemy.maxHealth, next);
  enemy.maxHealth = next;
}

export function setSkyHealth(foe, rate = 100) {
  // Sky watches store current/max as hp/health, including while dismounted.
  foe.baseMaxHealth ??= foe.health;
  const next = Math.max(1, Math.round(foe.baseMaxHealth * rate / 100));
  foe.hp = remaining(foe.hp, foe.health, next);
  foe.health = next;
}

export function createDifficulty(online, saved, { save, publish, render, game }) {
  let preferred = valid(saved) ? saved : "medium";
  let rule;
  function sync() {
    // Shared monsters arrive in host snapshots with final HP. Island watches
    // are personal, so every client applies the room setting to its own sky.
    const rate = percent[rule[0]].health;
    if (online.role !== "join") {
      for (const enemy of game?.enemies ?? []) {
        if (!enemy.dead && !enemy.remoteControlled) setEnemyHealth(enemy, { rate });
      }
    }
    for (const site of game?.exploration?.sky?.sites ?? []) {
      if (site.growth == null) continue;
      for (const foe of site.foes) setSkyHealth(foe, rate);
    }
    render(rule[0], online.role);
  }
  function resetRoom() {
    // Until the welcome arrives, use the unchanged rules of older hosts.
    rule = online.role === "join" ? ["hard", -1] : [preferred, 0];
    sync();
  }
  resetRoom();
  return {
    resetRoom,
    get healthRate() { return percent[rule[0]].health; },
    get rule() { return online.role === "host" ? rule : undefined; },
    choose(value) {
      if (online.role === "join" || !valid(value) || value === preferred) return sync();
      preferred = value;
      rule = [value, rule[1] + 1];
      save(key, value);
      sync();
      if (online.role === "host") publish();
    },
    receive(sender, next) {
      if (online.role !== "join" || !online.hostId || sender !== online.hostId ||
          !Array.isArray(next) || !valid(next[0]) || !Number.isSafeInteger(next[1]) || next[1] <= rule[1]) return;
      rule = [next[0], next[1]];
      sync();
    },
    damage(amount) {
      if (rule[0] === "hard" || !(amount > 1)) return amount;
      return Math.max(1, Math.round(amount * percent[rule[0]].damage / 100));
    }
  };
}

export function setupDifficulty(doc, online, read, save, publish, game) {
  const choices = doc.querySelectorAll("[data-difficulty]");
  const lobby = doc.getElementById("roomDifficulty");
  const lobbyLabel = doc.getElementById("roomDifficultyLabel");
  const note = doc.getElementById("difficultyNote");
  function render(value, role) {
    const guest = role === "join";
    for (const button of choices) {
      button.disabled = guest;
      button.setAttribute("aria-pressed", String(button.dataset.difficulty === value));
    }
    lobby.hidden = lobby.disabled = guest;
    lobby.value = value;
    lobbyLabel.hidden = !guest;
    lobbyLabel.textContent = lobby.selectedOptions[0].textContent;
    note.textContent = guest ? "The host sets difficulty for everyone in this room."
      : role === "host" ? "Changes apply immediately to everyone in your room."
      : "Applies to solo play and rooms you host.";
  }
  const difficulty = createDifficulty(online, read(key), { save, publish, render, game });
  for (const button of choices) button.addEventListener("click", () => difficulty.choose(button.dataset.difficulty));
  lobby.addEventListener("change", () => difficulty.choose(lobby.value));
  return difficulty;
}
