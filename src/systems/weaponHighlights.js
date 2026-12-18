// Shared by the Field Journal and the market. The score accounts for
// lower-is-better stats such as costs and cooldowns.
function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

export function comparedValue(tag, row, equipped) {
  const value = element(tag, "", row.value);
  if (row.score !== equipped.score) {
    const better = row.score > equipped.score;
    value.dataset.comparison = better ? "better" : "worse";
    value.title = better ? "Better than equipped" : "Worse than equipped";
    value.setAttribute("aria-description", value.title);
  }
  return value;
}

export function weaponHighlights(item, equipped, baselineLabel = "Equipped ") {
  const stats = element("div", "weapon-stats");
  for (const [i, row] of item.rows.slice(0, 3).entries()) {
    const stat = element("div", "");
    const before = equipped.rows[i];
    stat.append(element("small", "", row.name), comparedValue("strong", row, before));
    if (before.value !== row.value) {
      const baseline = element("small", "weapon-baseline");
      baseline.append(element("span", "", baselineLabel), element("span", "", before.value));
      stat.append(baseline);
    }
    stats.append(stat);
  }
  return stats;
}
