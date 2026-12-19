// The northern saddle is at the end of the East Meadow road, inside the 460 m rim.
export const observatory = { id: "moonwake", name: "Moonwake Observatory", x: 22, z: -403 };
export function reservedForMoonwake(x,z) {
  const dx=x-observatory.x, dz=z-observatory.z;
  return dx*dx+dz*dz < 26*26 || (dz>0 && dz<48 && Math.abs(dx)<10);
}
export const flightLength = 42;
export const flightGoal = 14;

// / and \ are turning mirrors. A prism (p) also transmits the incident
// beam. The two brass gears (g) share one axle. Capitals flip the face.
export const charts = [
  { name: "Sunfish", color: "#ffbd69", crowns: 12, xp: 35,
    lesson: "Turn mirrors to light the star. Restore three charts to ride the starwhale.",
    rows: ["..\\..\\.", "....#..", ">.\\....", "...../*", "...#..."] },
  { name: "Moon Ray", color: "#72f5e1", crowns: 18, xp: 55,
    lesson: "A prism splits light. Turn its crystal to light both stars at once.",
    rows: ["...\\..*", "./..#..", ">..P./.", "...#..\\", ".*...\\."] },
  { name: "Starwhale", color: "#e0b0ff", crowns: 25, xp: 80,
    lesson: "Gold gears turn together. Feed all three stars with the same beam.",
    rows: ["/.\\..g*", "...#.*.", ">.P.p.\\", ".*.#../", ".g..\\.."] }
].map(chart => {
  const cells = chart.rows.join("");
  let gear = 0, count = 0;
  const bits = Array.from(cells, c => {
    if (!"/\\pPgG".includes(c)) return 0;
    if (c.toLowerCase() === "g") return gear ||= 1 << count++;
    return 1 << count++;
  });
  const board = { ...chart, cells, bits, size: 1 << count, stars: cells.split("*").length - 1 };
  board.par = chartGuide(board, 0).distance;
  return board;
});

export function slantsDown(chart, mask, i) {
  return "\\PG".includes(chart.cells[i]) !== !!(mask & chart.bits[i]);
}

// Branches can cross or loop. Each directed edge is traced at most once.
export function traceLight(chart, mask) {
  const work = [[chart.cells.indexOf(">"), 0]];
  const rays = [], lit = new Set(), seen = new Set();
  while (work.length) {
    const [from, d] = work.pop();
    const key = from * 4 + d;
    if (seen.has(key)) continue;
    seen.add(key);
    const x = from % 7 + [1,0,-1,0][d], y = Math.floor(from / 7) + [0,1,0,-1][d];
    const i = x + y * 7;
    const cell = x >= 0 && x < 7 && y >= 0 && y < 5 ? chart.cells[i] : "";
    rays.push([from, x, y, !cell || cell === "#"]);
    if (!cell || cell === "#" || cell === ">") continue;
    if (cell === "*") { lit.add(i); continue; }
    if (chart.bits[i]) {
      work.push([i, d ^ (slantsDown(chart, mask, i) ? 1 : 3)]);
      if (cell.toLowerCase() !== "p") continue;
    }
    work.push([i, d]);
  }
  return { rays, lit, solved: lit.size === chart.stars };
}

function turns(n) {
  let total = 0;
  while (n) { total++; n &= n - 1; }
  return total;
}

// Every control is an involution. The nearest solved mask gives an exact
// minimum, even after a detour. Hints mark one useful control, never turn it.
export function chartGuide(chart, mask) {
  let distance = Infinity, next = -1;
  for (let m = 0; m < chart.size; m++) {
    const cost = turns(m ^ mask);
    if (cost >= distance || !traceLight(chart,m).solved) continue;
    distance = cost;
    next = chart.bits.findIndex(b => (mask ^ m) & b);
  }
  return { distance, next };
}

function bounded(n, max) {
  return Number.isSafeInteger(n) && n >= 0 && n <= max ? n : 0;
}
export function readMoonwake(raw) {
  const best = [];
  for (const [i, chart] of charts.entries()) {
    const n = bounded(raw?.best?.[i], 9999);
    if (!n || n < chart.par) break;
    best.push(n);
  }
  const draft = raw?.draft;
  const index = bounded(draft?.index, charts.length - 1);
  const mask = bounded(draft?.mask, charts[index].size - 1);
  const moves = bounded(draft?.moves, 9999);
  return {
    best, record: best.length === charts.length ? bounded(raw?.record, stars.length) : 0,
    draft: draft && index === draft.index && index <= best.length && mask === draft.mask
      && moves === draft.moves && moves >= turns(mask)
      && !traceLight(charts[index], mask).solved ? { index, mask, moves } : null
  };
}

export function turnLens(save, index, cell) {
  const chart = charts[index], bit = chart?.bits[cell];
  if (!bit || index > save.best.length) return;
  const old = save.draft?.index === index ? save.draft : null;
  const mask = (old?.mask || 0) ^ bit;
  const moves = Math.min(9999, (old?.moves || 0) + 1);
  const solved = traceLight(chart, mask).solved;
  const first = solved && !save.best[index];
  save.draft = solved ? null : { index, mask, moves };
  if (solved) save.best[index] = Math.min(save.best[index] || Infinity, moves);
  return { mask, moves, solved, first };
}

// A star stream crosses the whale's flight plane. Blue suns give the next
// few pickups a wider reach, so a player can recover before the next bend.
export const stars = Array.from({length: 20}, (_,i) => ({
  time: 4 + i * 1.86,
  x: Math.sin(i * .94) * (i < 6 ? 4.4 : 6.2),
  y: Math.sin(i * 1.47) * (i < 8 ? 1.8 : 3.1),
  tide: i % 5 === 3
}));

export function newFlight() {
  return { time: 0, x: 0, y: 0, roll: 0, pitch: 0, next: 0, score: 0, tide: 0, chain: 0 };
}

export function steerFlight(run, dt, input) {
  const clamp = (n, limit) => Math.max(-limit, Math.min(limit,n));
  const step = Math.min(dt, flightLength - run.time);
  const dx = clamp(input.x - run.x, 8 * step), dy = clamp(input.y - run.y, 6 * step);
  run.x = clamp(run.x + dx, 7);
  run.y = clamp(run.y + dy, 3.7);
  const ease = 1 - Math.exp(-5 * step);
  run.roll += (clamp(-dx / Math.max(.001, step) * .052, .42) - run.roll) * ease;
  run.pitch += (clamp(dy / Math.max(.001, step) * .05, .3) - run.pitch) * ease;
  run.time += step;
  run.tide = Math.max(0, run.tide - step);
  const star = stars[run.next];
  if (!star || run.time < star.time) return;
  run.next++;
  const hit = Math.hypot(run.x - star.x, run.y - star.y) <= (run.tide > 0 ? 3.5 : 2.05);
  run.chain = hit ? run.chain + 1 : 0;
  if (hit) {
    run.score++;
    if (star.tide) run.tide = 6;
  }
  return { hit, tide: hit && star.tide };
}

export function landFlight(save, run) {
  if (save.best.length < charts.length || run.time < flightLength) return;
  const first = save.record < flightGoal && run.score >= flightGoal;
  save.record = Math.max(save.record, run.score);
  return { first };
}
