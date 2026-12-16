// Each world is self-contained. A dropped movement packet must never leave a
// monster alive, miss a new spawn or keep an old wind-up on the next frame.
const VERSION = 1;
const MAX_ACTORS = 1024;
const MAX_FIELDS = 128;
const record = value => value !== null && typeof value === "object" && !Array.isArray(value);

function validActors(actors, id) {
  if (!Array.isArray(actors) || actors.length > MAX_ACTORS) return false;
  const seen = new Set();
  for (const actor of actors) {
    if (!record(actor) || typeof actor[id] !== "string" || !actor[id] || seen.has(actor[id])
        || !Number.isFinite(actor.x) || !Number.isFinite(actor.z)) return false;
    seen.add(actor[id]);
  }
  return true;
}

function validWorld(world) {
  return record(world) && validActors(world.enemies, "enemyId")
    && validActors(world.fireballs, "fireballId") && validActors(world.potions, "potionId");
}

// Full precision random scale, radius, speed and cooldown often take 18+
// decimal characters each. Keep every bit in 8 little-endian bytes instead.
function packFloats(values) {
  const view = new DataView(new ArrayBuffer(values.length * 8));
  values.forEach((value, i) => view.setFloat64(i * 8, value || 0, true));
  return { f: btoa(String.fromCharCode(...new Uint8Array(view.buffer))) };
}

function unpackFloats(rows, key, encoded) {
  if (typeof encoded !== "string" || encoded.length !== 4 * Math.ceil(rows.length * 8 / 3)) return false;
  let bytes;
  try {
    bytes = atob(encoded);
  } catch {
    return false;
  }
  if (bytes.length !== rows.length * 8) return false;
  const view = new DataView(new ArrayBuffer(bytes.length));
  for (let i = 0; i < bytes.length; i++) view.setUint8(i, bytes.charCodeAt(i));
  for (let i = 0; i < rows.length; i++) {
    const value = view.getFloat64(i * 8, true);
    if (!Number.isFinite(value)) return false;
    rows[i][key] = value;
  }
  return true;
}

// Dense fields stay arrays. Constant fields are sent once. Rare effects
// and exceptions carry their row indices, with an optional shared default.
// An omitted property is distinct from false, 0, the empty string and null.
function packColumn(values) {
  const sample = values[Math.floor(values.length / 2)];
  let absent = false, different = 0, precise = 0;
  for (const value of values) {
    if (value === undefined) absent = true;
    if (value !== sample) different++;
    if (Number.isFinite(value) && Math.round(value * 1e6) / 1e6 !== value) precise++;
  }
  if (!different && (sample === null || typeof sample !== "object")) return sample;
  if (absent || different * 4 < values.length) {
    const base = absent ? undefined : sample;
    const sparse = base === undefined ? {} : { d: base };
    values.forEach((value, i) => {
      if (value !== base) sparse[i] = value;
    });
    return sparse;
  }
  if (values.length >= 8 && precise * 2 > values.length && values.every(Number.isFinite)) {
    return packFloats(values);
  }
  return values;
}

function packActors(actors, id) {
  const columns = Object.create(null);
  columns[id] = [];
  actors.forEach((actor, i) => {
    for (const key of Object.keys(actor)) {
      if (actor[key] === undefined) continue;
      (columns[key] ??= new Array(actors.length))[i] = actor[key];
    }
  });
  const keys = Object.keys(columns);
  if (keys.length > MAX_FIELDS || keys.includes("__proto__")) return null;
  for (const key of keys) {
    if (key !== id) columns[key] = packColumn(columns[key]);
  }
  return columns;
}

function unpackActors(columns, id) {
  if (!record(columns) || !Array.isArray(columns[id]) || columns[id].length > MAX_ACTORS) return null;
  const keys = Object.keys(columns);
  if (keys.length > MAX_FIELDS || keys.includes("__proto__")) return null;
  if (!columns[id].length && keys.length > 1) return null;
  const rows = Array.from({ length: columns[id].length }, () => ({}));
  for (const key of keys) {
    const data = columns[key];
    if (Array.isArray(data)) {
      if (data.length !== rows.length) return null;
      for (let i = 0; i < rows.length; i++) rows[i][key] = data[i];
    } else if (!record(data)) {
      for (const row of rows) row[key] = data;
    } else if (Object.hasOwn(data, "f")) {
      if (Object.keys(data).length !== 1 || !unpackFloats(rows, key, data.f)) return null;
    } else {
      if (Object.hasOwn(data, "d")) {
        for (const row of rows) row[key] = data.d;
      }
      for (const index of Object.keys(data)) {
        if (index === "d") continue;
        const i = Number(index);
        if (!Number.isInteger(i) || i < 0 || i >= rows.length || String(i) !== index) return null;
        rows[i][key] = data[index];
      }
    }
  }
  return rows;
}

export function encodeWorld(world) {
  if (!validWorld(world)) return null;
  const { enemies, fireballs, potions, ...header } = world;
  const tables = [packActors(enemies, "enemyId"), packActors(fireballs, "fireballId"), packActors(potions, "potionId")];
  return tables.includes(null) ? null : [VERSION, header, ...tables];
}

// Accept complete older snapshots too. Reject a damaged frame as a whole:
// applying a partial list would despawn every actor missing from it.
export function decodeWorld(payload) {
  if (!Array.isArray(payload)) return validWorld(payload) ? payload : null;
  if (payload.length !== 5 || payload[0] !== VERSION || !record(payload[1])) return null;
  const world = {
    ...payload[1],
    enemies: unpackActors(payload[2], "enemyId"),
    fireballs: unpackActors(payload[3], "fireballId"),
    potions: unpackActors(payload[4], "potionId")
  };
  return validWorld(world) ? world : null;
}
