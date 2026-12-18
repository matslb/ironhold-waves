// Distance is a local view preference shared across characters. Keep wheel
// fractions so a smooth trackpad and a notched mouse use the same scale.
const key = "ironhold-camera-distance";
const clamp = value => Math.max(65, Math.min(135, value));

export function readDistance(saved) {
  const value = Number(saved);
  return Number.isInteger(value) && value === clamp(value) ? value : 65;
}

export function wheelDistance(event) {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
      !Number.isFinite(event.deltaY) || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return 0;
  // One typical wheel notch is 100 pixels or three lines. Bound accelerated events.
  const steps = event.deltaMode === 1 ? event.deltaY / 3
    : event.deltaMode === 2 ? Math.sign(event.deltaY) : event.deltaY / 100;
  return Math.max(-3, Math.min(3, steps)) * 5;
}

export function setupCameraDistance(doc, read, save) {
  const range = doc.getElementById("cameraDistance");
  const output = doc.getElementById("cameraDistanceValue");
  const presets = doc.querySelectorAll("[data-camera-distance]");
  let distance = readDistance(read(key));
  let pending;
  function sync() {
    const value = Math.round(distance);
    range.value = value;
    output.value = value + "%";
    range.setAttribute("aria-valuetext", output.value);
    for (const button of presets) {
      button.setAttribute("aria-pressed", String(Number(button.dataset.cameraDistance) === value));
    }
  }
  function store() {
    clearTimeout(pending);
    pending = null;
    save(key, Math.round(distance));
  }
  function choose(value) {
    distance = clamp(value);
    sync();
    store();
  }
  for (const button of presets) button.addEventListener("click", () => choose(Number(button.dataset.cameraDistance)));
  range.addEventListener("input", () => choose(range.valueAsNumber));
  doc.defaultView.addEventListener("pagehide", () => { if (pending) store(); });
  sync();
  return {
    get scale() { return Math.round(distance) / 100; },
    wheel(event) {
      const change = wheelDistance(event);
      if (!change) return;
      event.preventDefault();
      const previous = Math.round(distance);
      distance = clamp(distance + change);
      if (Math.round(distance) === previous) return;
      sync();
      clearTimeout(pending);
      pending = setTimeout(store, 180);
    }
  };
}
