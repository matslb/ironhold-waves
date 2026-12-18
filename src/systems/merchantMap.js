// Merchants are public destinations. Listing them never discovers a
// settlement, grants travel, or turns an unvisited NPC into a contact.
export function merchantsByDistance(npcs, from) {
  return npcs.filter(npc => npc.serviceType === "market").map(npc => {
    const point = npc.group.position;
    return { name:npc.name, town:npc.marketTown, point, distance:Math.hypot(point.x - from.x, point.z - from.z) };
  }).sort((a, b) => a.distance - b.distance);
}

// Match the hanging striped shop signs. Draw upright on both maps.
export function drawMerchantSign(ctx, x, y, radius, tracked) {
  const ink = "#101d30", gold = "#ffc34d", cream = "#fff1c9";
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radius / 16, radius / 16);
  ctx.fillStyle = ink;
  ctx.strokeStyle = tracked ? "#84fff0" : gold;
  ctx.lineWidth = tracked ? 3.5 : 2.3;
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = gold;
  ctx.fillRect(-8, -1, 2, 9);
  ctx.fillRect(6, -1, 2, 9);
  ctx.fillRect(-8, 5, 16, 3);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? cream : "#ed9132";
    ctx.beginPath();
    ctx.moveTo(-8 + i * 3.2, -8);
    ctx.lineTo(-8 + (i + 1) * 3.2, -8);
    ctx.lineTo(-6 + i * 4, -1);
    ctx.quadraticCurveTo(-8 + i * 4, 2, -10 + i * 4, -1);
    ctx.fill();
  }
  ctx.restore();
}
