import { drawMerchantSign } from "./merchantMap.js";
import { MINIMAP_DPR, MINIMAP_LOGICAL_SIZE, TAU } from "../config/gameplay.js";

const mapRadius = MINIMAP_LOGICAL_SIZE / 2 - 16;
const buildingsByAtlas = new WeakMap();

// Use the same oriented footprints as movement. The valley rebuilds its
// atlas on each generation, so we only sift through scenery once per map.
export function drawFieldBuildings(ctx, world, focus, project, scale) {
  const { atlas, colliders, origin } = world;
  if (!atlas || !colliders?.length) return;
  let buildings = buildingsByAtlas.get(atlas);
  if (!buildings) {
    // Omit thin walls, porches and small props.
    buildings = colliders.filter(({ kind, box }) =>
      kind === "structure" && box && box.halfX >= 2 && box.halfZ >= 2);
    buildingsByAtlas.set(atlas, buildings);
  }
  const range = mapRadius / scale;
  for (const building of buildings) {
    const { x, z, box } = building;
    if (building.disabled || (x - focus.x) ** 2 + (z - focus.z) ** 2 > (range + building.radius) ** 2
        || !atlas.known(x - origin.x, z - origin.z)) continue;
    const point = project(building);
    const w = box.halfX * scale, h = box.halfZ * scale;
    ctx.save();
    ctx.transform(box.cos, -box.sin, box.sin, box.cos, point.x, point.y);
    ctx.fillStyle = "#d5ad79";
    ctx.fillRect(-w, -h, 2 * w, h);
    ctx.fillStyle = "#966344";
    ctx.fillRect(-w, 0, 2 * w, h);
    ctx.strokeStyle = "#112132";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-w, -h, 2 * w, 2 * h);
    ctx.restore();
  }
}

// A direction marker needs room between the arrowhead and the north label.
// The full map retains the exact position for placing and clearing pins.
export function compactBearing(player, target, radius) {
  const x = target.x - player.x, y = target.y - player.y;
  const distance = Math.hypot(x, y);
  if (!distance) return player;
  const ratio = Math.max(26, Math.min(distance, radius - 20)) / distance;
  return { x: player.x + ratio * x, y: player.y + ratio * y };
}

// Surveying the valley and drawing its markers run on the map timer.
// Turning only needs a rotated copy of that layer and the upright labels.
export function createMinimap(canvas) {
  const size = MINIMAP_LOGICAL_SIZE;
  const center = size / 2;
  const layer = canvas.ownerDocument.createElement("canvas");
  canvas.width = canvas.height = layer.width = layer.height = size * MINIMAP_DPR;
  const ctx = layer.getContext("2d");
  const view = canvas.getContext("2d");
  view.scale(MINIMAP_DPR, MINIMAP_DPR);
  let playerPoint, lastYaw, compactView, merchants;

  function paint(yaw, headingUp) {
    const angle = headingUp ? yaw : 0;
    lastYaw = yaw;
    view.clearRect(0, 0, size, size);
    view.save();
    view.translate(center, center);
    view.rotate(angle);
    view.drawImage(layer, -center, -center, size, size);
    for (const shop of merchants) {
      const x = shop.x - center, y = shop.y - center;
      const distance = Math.hypot(x, y);
      if (distance > mapRadius) continue;
      const radius = compactView ? 16 : 12;
      const offset = Math.max(compactView ? 33 : 25, Math.min(mapRadius - radius - 10, distance));
      view.save();
      view.translate(distance ? x * offset / distance : 0, distance ? y * offset / distance : -offset);
      view.rotate(-angle);
      drawMerchantSign(view, 0, 0, radius, shop.tracked);
      view.restore();
    }
    // In a dungeon the floor plan is centered, so rotate the arrow's
    // position with the room before turning the arrow itself upright.
    view.translate(playerPoint.x - center, playerPoint.y - center);
    view.rotate(-yaw);
    view.fillStyle = "#051426bf";
    view.beginPath();
    view.arc(0, 0, compactView ? 16 : 11, 0, TAU);
    view.fill();
    if (compactView) view.scale(1.9, 1.9);
    drawPlayer(view);
    view.restore();
    drawCompass(view, center, mapRadius, angle, compactView);
  }

  return {
    ctx, size, center, mapRadius,
    refresh(point, yaw, headingUp, compact = false, shops = []) {
      merchants = shops;
      compactView = compact;
      drawMapFrame(ctx, center, mapRadius, compact);
      playerPoint = point;
      paint(yaw, headingUp);
    },
    turn(yaw) {
      if (playerPoint && yaw !== lastYaw) paint(yaw, true);
    }
  };
}

function drawPlayer(ctx) {
  ctx.fillStyle = "#fffaf0";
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

function drawMapFrame(ctx, center, mapRadius, compact) {
  ctx.save();
  ctx.strokeStyle = "#0b1b30";
  ctx.lineWidth = compact ? 12 : 11;
  ctx.beginPath();
  ctx.arc(center, center, mapRadius + 2, 0, TAU);
  ctx.stroke();
  ctx.lineWidth = compact ? 2.5 : 1.6;
  ctx.strokeStyle = "#efc16a";
  ctx.beginPath();
  ctx.arc(center, center, mapRadius - 2, 0, TAU);
  ctx.stroke();
  // At phone size the fine tick marks merge into a single fuzzy band.
  const ticks = compact ? 8 : 24;
  for (let i = 1; i < ticks; i++) {
    if (!compact && i % 6 === 0) continue;
    const a = TAU * i / ticks;
    const end = mapRadius + (compact || i % 3 === 0 ? 3.8 : .7);
    ctx.beginPath();
    ctx.moveTo(center + Math.sin(a) * (mapRadius - 2), center - Math.cos(a) * (mapRadius - 2));
    ctx.lineTo(center + Math.sin(a) * end, center - Math.cos(a) * end);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCompass(ctx, center, mapRadius, angle, compact) {
  const radius = mapRadius + (compact ? 2 : 4);
  const labels = compact ? "N" : "NESW";
  ctx.font = compact ? "900 22px system-ui, sans-serif" : "800 15px 'Avenir Next', 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.strokeStyle = "#081322";
  ctx.lineWidth = compact ? 6 : 4;
  for (let i = 0; i < labels.length; i++) {
    const a = angle + i * Math.PI / 2;
    const x = center + Math.sin(a) * radius;
    const y = center - Math.cos(a) * radius;
    const label = labels[i];
    ctx.strokeText(label, x, y);
    ctx.fillStyle = i === 0 ? "#ffda78" : "#f4efe4";
    ctx.fillText(label, x, y);
  }
}
