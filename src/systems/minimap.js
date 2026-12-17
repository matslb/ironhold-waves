import { MINIMAP_DPR, MINIMAP_LOGICAL_SIZE, TAU } from "../config/gameplay.js";

// Surveying the valley and drawing its markers run on the map timer.
// Turning only needs a rotated copy of that layer and four upright labels.
export function createMinimap(canvas) {
  const size = MINIMAP_LOGICAL_SIZE;
  const center = size / 2, mapRadius = center - 16;
  const layer = canvas.ownerDocument.createElement("canvas");
  canvas.width = canvas.height = layer.width = layer.height = size * MINIMAP_DPR;
  const ctx = layer.getContext("2d");
  const view = canvas.getContext("2d");
  view.scale(MINIMAP_DPR, MINIMAP_DPR);
  let playerPoint, lastYaw;

  function paint(yaw, headingUp) {
    const angle = headingUp ? yaw : 0;
    lastYaw = yaw;
    view.clearRect(0, 0, size, size);
    view.save();
    view.translate(center, center);
    view.rotate(angle);
    view.drawImage(layer, -center, -center, size, size);
    // In a dungeon the floor plan is centered, so rotate the arrow's
    // position with the room before turning the arrow itself upright.
    view.translate(playerPoint.x - center, playerPoint.y - center);
    view.rotate(-yaw);
    drawPlayer(view);
    view.restore();
    drawCompass(view, center, mapRadius, angle);
  }

  return {
    ctx, size, center, mapRadius,
    refresh(point, yaw, headingUp) {
      drawMapFrame(ctx, center, mapRadius);
      playerPoint = point;
      paint(yaw, headingUp);
    },
    turn(yaw) {
      if (playerPoint && yaw !== lastYaw) paint(yaw, true);
    }
  };
}

function drawPlayer(ctx) {
  ctx.fillStyle = "#f4efe4";
  ctx.strokeStyle = "rgba(5, 9, 10, 0.9)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(5.4, 5.8);
  ctx.lineTo(0, 3);
  ctx.lineTo(-5.4, 5.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawMapFrame(ctx, center, mapRadius) {
  ctx.save();
  ctx.strokeStyle = "#0b1b30";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(center, center, mapRadius + 2, 0, TAU);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.strokeStyle = "#efc16a";
  ctx.beginPath();
  ctx.arc(center, center, mapRadius - 2, 0, TAU);
  ctx.stroke();
  for (let i = 1; i < 40; i++) {
    if (i % 10 === 0) continue;
    const a = TAU * i / 40;
    const end = mapRadius + (i % 5 === 0 ? 3.8 : .7);
    ctx.beginPath();
    ctx.moveTo(center + Math.sin(a) * (mapRadius - 2), center - Math.cos(a) * (mapRadius - 2));
    ctx.lineTo(center + Math.sin(a) * end, center - Math.cos(a) * end);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCompass(ctx, center, mapRadius, angle) {
  const radius = mapRadius + 7;
  ctx.font = "800 12px 'Avenir Next', 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.strokeStyle = "#081322";
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const a = angle + i * Math.PI / 2;
    const x = center + Math.sin(a) * radius;
    const y = center - Math.cos(a) * radius;
    const label = "NESW"[i];
    ctx.strokeText(label, x, y);
    ctx.fillStyle = i === 0 ? "#ffda78" : "#f4efe4";
    ctx.fillText(label, x, y);
  }
}
