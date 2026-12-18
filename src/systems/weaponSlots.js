// Keep empty positions stable. An explicitly cleared layout must survive a reload.
export function readWeaponSlots(saved, equipped, available) {
  const source = Array.isArray(saved) ? saved : [equipped];
  return Array.from({length:5}, (_, index) => {
    const id = source[index];
    return typeof id === "string" && available.includes(id) && source.indexOf(id) === index ? id : "";
  });
}

// Selecting the same slot clears it. Moving a bound weapon to an occupied
// slot swaps the two so the other shortcut is preserved.
export function changeWeaponSlot(slots, index, id) {
  const next = slots.slice();
  const previous = slots.indexOf(id);
  if (previous !== -1) next[previous] = slots[index];
  next[index] = previous === index ? "" : id;
  return next;
}
