// Skill order matches the dock, hero guide and touch buttons.
export const skillButtons = ["RT", "LT", "RB", "B", "LB"];
export const padActions = {
  RT:"attack", LT:"secondary", RB:"special", B:"utility", LB:"payoff",
  A:"rise", X:"interact", Y:"ride", Up:"drink", Left:"kit", Right:"mount", R3:"view"
};

// Keep the original keyboard-only attacks available alongside the WASD layout.
export const keyboardActions = {
  Space:"rise", KeyE:"interact", KeyR:"ride", KeyQ:"special", KeyF:"utility", KeyC:"payoff",
  Digit1:"drink", Digit2:"kit", Digit3:"mount", ShiftLeft:"secondary", ShiftRight:"secondary",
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

export function controllerLabels(id = "", preference = "auto") {
  if (preference === "xbox") return xbox;
  if (preference === "ps4") return dualShock;
  if (preference === "ps5") return dualSense;
  if (/dual\s?sense|\bps5\b|playstation\s*5|054c.*(?:0ce6|0df2)/i.test(id)) return dualSense;
  if (/dual\s?shock|play\s?station|\bps[34]\b|sony|054c/i.test(id)) return dualShock;
  return xbox;
}
