import { graphicsKey, presets, presetName, readGraphics, scales, distances, limits } from "./graphics.js";

const hints = {
  scale:"Lower the 3D resolution for smoother play. Text stays sharp.",
  fpsLimit:"Limit frames per second to reduce GPU load and power use.",
  fov:"Widen the vertical view to see more around your character.",
  brightness:"Adjust the brightness of the world without changing menus.",
  sharpen:"Bring out fine details, especially at lower render scales.",
  showFps:"Display the current frame rate beside your health bars.",
  shadows:"Higher settings give sunlight more defined shadows.",
  distance:"Shorter distances hide far scenery in mist.",
  grass:"Reduce the range of grass, flowers and shrubs for smoother travel.",
  filter:"Keep roads and ground textures sharp when viewed at an angle.",
  occlusion:"Add soft shading where nearby surfaces meet.",
  ink:"Add drawn outlines and the original illustrated colors.",
  aa:"Smooth jagged edges. Higher levels use more graphics memory.",
  performance:"Reduce resolution and visual effects for faster play.",
  balanced:"Automatically scale resolution to fit this device.",
  high:"Use native resolution and richer detail. This requires more GPU power."
};

export function setupSettings(doc, { graphics, caps, canvas, apply, save, firstPerson, handheld }) {
  const byId = id => doc.getElementById(id);
  const dialog = byId("playSettings");
  const tabs = [...dialog.querySelectorAll('[role="tab"]')];
  const profiles = presets(caps);
  const buttons = dialog.querySelectorAll("[data-preset]");
  const controls = Object.fromEntries([...dialog.querySelectorAll("[data-graphics]")].map(el => [el.dataset.graphics, el]));
  const labels = {
    scale: { auto:"Auto", low:"Low power", 100:"100% · Native" },
    shadows: { off:"Off", auto:"Auto", 512:"Low", 1024:"Medium", 2048:"High" },
    distance: { 400:"Near", 460:"Medium", 520:"Far" }
  };
  function options(field, values, label) {
    const select = controls[field];
    select.replaceChildren(...values.map(value => new Option(label(value), value)));
    select.disabled = values.length < 2;
  }
  options("scale", scales, v => labels.scale[v] || v + "%");
  options("shadows", caps.shadows, v => labels.shadows[v]);
  options("distance", distances, v => labels.distance[v]);
  options("grass", [false,true], v => v ? "Full" : "Reduced");
  options("filter", caps.filters, v => v === 1 ? "Off" : v + "×");
  for (const key of ["ink", "occlusion", "sharpen"]) {
    options(key, caps.ink ? [false,true] : [false], v => !caps.ink ? "Unavailable" : v ? "On" : "Off");
  }
  options("aa", caps.samples, n => n ? n + "× MSAA" : caps.samples.length > 1 ? "Off" : "Unavailable");
  options("fpsLimit", limits, v => v ? v + " FPS" : "Unlimited");

  const tip = byId("graphicsTip");
  for (const el of [...Object.values(controls), ...buttons]) {
    const area = el.closest("label") || el;
    const hint = el.disabled ? "This feature is unavailable on this device." : hints[el.dataset.graphics || el.dataset.preset];
    el.setAttribute("aria-description", hint);
    area.addEventListener("pointerenter", () => { tip.textContent = hint; });
    area.addEventListener("pointerleave", () => { tip.textContent = ""; });
    el.addEventListener("focus", () => { tip.textContent = hint; });
    el.addEventListener("blur", () => { tip.textContent = ""; });
  }

  function showResolution() {
    byId("renderSize").textContent = canvas.width + " × " + canvas.height;
    const auto = controls.shadows.querySelector('[value="auto"]');
    if (auto) {
      const size = Math.min(handheld() ? 1024 : 2048, Number(caps.shadows.at(-1)));
      auto.textContent = "Auto · " + labels.shadows[size];
    }
  }
  function refresh() {
    const profile = presetName(graphics, profiles);
    byId("customProfile").hidden = profile !== "custom";
    for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.preset === profile));
    const offset = firstPerson.checked ? 16 : 0;
    controls.fov.min = 50 + offset;
    controls.fov.max = 74 + offset;
    for (const [field, el] of Object.entries(controls)) {
      if (el.type === "checkbox") el.checked = graphics[field];
      else if (el.type === "range") {
        el.value = graphics[field] + (field === "fov" ? offset : 0);
        const text = el.value + (field === "fov" ? "°" : "%");
        el.nextElementSibling.value = text;
        el.setAttribute("aria-valuetext", text);
      } else el.value = graphics[field];
    }
    showResolution();
  }
  function change(values) {
    const previous = { ...graphics };
    Object.assign(graphics, values);
    apply(previous);
    refresh();
    const stored = save(graphicsKey, JSON.stringify(graphics));
    byId("graphicsNote").textContent = stored ? "Saved on this device" : "Storage unavailable. Changes last for this session.";
  }
  for (const [field, el] of Object.entries(controls)) {
    el.addEventListener(el.type === "range" ? "input" : "change", () => {
      let value = el.value;
      if (el.type === "checkbox") value = el.checked;
      else if (typeof graphics[field] === "number") value = Number(value);
      else if (typeof graphics[field] === "boolean") value = value === "true";
      if (field === "fov" && firstPerson.checked) value -= 16;
      change({ [field]:value });
    });
  }
  for (const button of buttons) button.onclick = () => change(profiles[button.dataset.preset]);
  byId("resetGraphics").onclick = () => change(readGraphics(null, false, caps));
  firstPerson.addEventListener("change", refresh);

  function select(tab) {
    for (const item of tabs) {
      item.tabIndex = item === tab ? 0 : -1;
      item.setAttribute("aria-selected", String(item === tab));
      byId(item.getAttribute("aria-controls")).hidden = item !== tab;
    }
    dialog.querySelector(".settings-scroll").scrollTop = 0;
  }
  for (const tab of tabs) {
    tab.onclick = () => select(tab);
    tab.onkeydown = event => {
      const i = tabs.indexOf(tab);
      const next = { ArrowRight:i+1, ArrowLeft:i-1, Home:0, End:tabs.length-1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      const target = tabs[(next + tabs.length) % tabs.length];
      select(target);
      target.focus();
    };
  }
  function open(event) {
    byId("pauseLiveNote").hidden = event.currentTarget.id !== "pauseSettings";
    tip.textContent = "";
    byId("graphicsNote").textContent = "Changes apply immediately";
    byId("settingsFullscreenHint").hidden = true;
    select(tabs[0]);
    refresh();
    dialog.showModal();
    tabs[0].focus({ preventScroll:true });
  }
  byId("pauseSettings").onclick = byId("titleSettings").onclick = open;
  byId("settingsDone").onclick = () => dialog.close();
  return { dialog, showResolution };
}
