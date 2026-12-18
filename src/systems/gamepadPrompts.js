// Draw the four face buttons independently of the device's symbol fonts.
// Keep the original text for plain-text readers and cheap HUD comparisons.
const faces = new Map([["✕", "Cross"], ["○", "Circle"], ["□", "Square"], ["△", "Triangle"]]);

export function setPromptText(node, text) {
  if (node.textContent === text) return;
  if (!/[✕○□△]/.test(text)) {
    node.textContent = text;
    return;
  }
  const parts = text.split(/([✕○□△])/);
  for (let i = 1; i < parts.length; i += 2) {
    const name = faces.get(parts[i]);
    const face = document.createElement("span");
    face.className = "pad-face pad-" + name.toLowerCase();
    face.setAttribute("role", "img");
    face.setAttribute("aria-label", name);
    face.textContent = parts[i];
    parts[i] = face;
  }
  node.replaceChildren(...parts);
}

export function plainPrompt(text) {
  return text.replace(/[✕○□△]/g, symbol => faces.get(symbol));
}
