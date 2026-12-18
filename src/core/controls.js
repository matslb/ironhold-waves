// Skill order matches the dock, hero guide and touch buttons.
export const skillButtons = ["RT", "LT", "RB", "B", "LB"];
export const padActions = {
  RT:"attack", LT:"secondary", RB:"special", B:"utility", LB:"payoff",
  A:"rise", X:"interact", Y:"ride", Up:"drink", Left:"kit", Right:"mount", R3:"view"
};

// Keep the original keyboard-only attacks available alongside the WASD layout.
export const keyboardActions = {
  Space:"rise", KeyE:"interact", KeyR:"ride", KeyQ:"special", KeyF:"utility", KeyC:"payoff",
  Digit1:"weapon1", Digit2:"weapon2", Digit3:"weapon3", Digit4:"weapon4", Digit5:"weapon5",
  KeyT:"mount", ShiftLeft:"secondary", ShiftRight:"secondary",
  KeyI:"attack", KeyK:"secondary", KeyJ:"special", KeyL:"special", KeyH:"drink", KeyG:"kit"
};

// Standard button positions stay the same for both families. The browser
// may expose a model name, only a USB vendor/product pair, or neither.
const xbox = {
  name:"Xbox", A:"A", B:"B", X:"X", Y:"Y", LB:"LB", RB:"RB", LT:"LT", RT:"RT", Menu:"Menu", View:"View"
};
const dualShock = {
  name:"PlayStation", A:"✕", B:"○", X:"□", Y:"△", LB:"L1", RB:"R1", LT:"L2", RT:"R2", Menu:"Options", View:"Share"
};
const dualSense = { ...dualShock, View:"Create" };
const touchpad4 = { ...dualShock, View:"Touchpad", Map:"Share" };
const touchpad5 = { ...dualSense, View:"Touchpad", Map:"Create" };
const touchpadXbox = { ...xbox, View:"Touchpad", Map:"View" };

// Only some browsers expose a separate touchpad click. Keep the original
// journal shortcut on compact layouts, including PlayStation pads with 17 buttons.
export function controllerLabels(id = "", preference = "auto", buttonCount = 0) {
  const labels = controllerFamily(id, preference);
  if (buttonCount <= 17 || /xbox|045e/i.test(id)) return labels;
  // A prompt override must not disable the physical touchpad.
  if (labels === xbox && controllerFamily(id, "auto") !== xbox) return touchpadXbox;
  if (labels === dualSense) return touchpad5;
  if (labels === dualShock) return touchpad4;
  return labels;
}

function controllerFamily(id, preference) {
  if (preference === "xbox") return xbox;
  if (preference === "ps4") return dualShock;
  if (preference === "ps5") return dualSense;
  if (/dual\s?sense|\bps5\b|playstation\s*5|054c.*(?:0ce6|0df2)/i.test(id)) return dualSense;
  if (/dual\s?shock|play\s?station|\bps[34]\b|sony|054c/i.test(id)) return dualShock;
  return xbox;
}
