import { COLORS } from '../config/colors.js';
import { RENDER } from '../config/constants.js';

export function drawWorld(scene, world, layers) {
  const { background, walls, decor } = layers;

  // ---- Background ----
  background.clear();
  background.fillStyle(COLORS.asphalt, 1);
  background.fillRect(0, 0, world.size.w, world.size.h);

  // 64px grid for scale
  background.lineStyle(1, 0xffffff, 0.04);
  const g = RENDER.worldGrid;
  for (let x = 0; x <= world.size.w; x += g) {
    background.beginPath();
    background.moveTo(x, 0);
    background.lineTo(x, world.size.h);
    background.strokePath();
  }
  for (let y = 0; y <= world.size.h; y += g) {
    background.beginPath();
    background.moveTo(0, y);
    background.lineTo(world.size.w, y);
    background.strokePath();
  }

  // Subtle border
  background.lineStyle(2, COLORS.hudDim, 0.4);
  background.strokeRect(1, 1, world.size.w - 2, world.size.h - 2);

  // ---- Decor (lane lines, curbs, arrows, parking spots) ----
  decor.clear();
  scene.children.list
    .filter((c) => c.getData && c.getData('decorText'))
    .forEach((c) => c.destroy());

  for (const d of world.decor ?? []) {
    drawDecor(scene, decor, d);
  }

  // ---- Walls (red line-art) ----
  walls.clear();
  for (const w of world.walls ?? []) {
    drawWall(walls, w);
  }
}

function drawWall(g, w) {
  // Inner shadow first
  g.lineStyle(4, COLORS.wallShadow, 0.6);
  g.strokeRect(w.x + 2, w.y + 2, w.w, w.h);
  // Main stroke
  g.lineStyle(4, COLORS.wallStroke, 1);
  g.strokeRect(w.x, w.y, w.w, w.h);
  // Faint hatching to read as solid
  g.lineStyle(1, COLORS.wallStroke, 0.25);
  const step = 14;
  for (let i = -w.h; i < w.w; i += step) {
    const x1 = w.x + Math.max(0, i);
    const y1 = w.y + Math.max(0, -i);
    const x2 = w.x + Math.min(w.w, i + w.h);
    const y2 = w.y + Math.min(w.h, w.h - (i + w.h - w.w));
    if (x2 > x1 && y2 > y1) {
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.strokePath();
    }
  }
}

function drawDecor(scene, g, d) {
  switch (d.kind) {
    case 'laneDashed':
      drawDashedLine(g, d.x1, d.y1, d.x2, d.y2, 30, 20, COLORS.laneLine, 3, 0.9);
      break;
    case 'laneSolid':
      g.lineStyle(d.width ?? 3, d.color ?? COLORS.laneLine, 0.95);
      g.beginPath();
      g.moveTo(d.x1, d.y1);
      g.lineTo(d.x2, d.y2);
      g.strokePath();
      break;
    case 'curb':
      g.lineStyle(2, COLORS.curb, 0.9);
      g.strokeRect(d.x, d.y, d.w, d.h);
      g.lineStyle(2, COLORS.curb, 0.5);
      g.strokeRect(d.x + 6, d.y + 6, Math.max(0, d.w - 12), Math.max(0, d.h - 12));
      break;
    case 'parkingSpot':
      drawParkingSpot(scene, g, d);
      break;
    case 'parkedCar':
      drawParkedCar(g, d);
      break;
    case 'arrow':
      drawArrow(g, d);
      break;
    case 'text':
      drawDecorText(scene, d);
      break;
    case 'asphaltPatch':
      g.fillStyle(d.color ?? COLORS.asphaltLight, d.alpha ?? 1);
      g.fillRect(d.x, d.y, d.w, d.h);
      break;
    default:
      break;
  }
}

function drawDashedLine(g, x1, y1, x2, y2, dash, gap, color, width, alpha) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  const ux = dx / len;
  const uy = dy / len;
  g.lineStyle(width, color, alpha);
  let d = 0;
  while (d < len) {
    const a = d;
    const b = Math.min(len, d + dash);
    g.beginPath();
    g.moveTo(x1 + ux * a, y1 + uy * a);
    g.lineTo(x1 + ux * b, y1 + uy * b);
    g.strokePath();
    d += dash + gap;
  }
}

function drawDashedRect(g, x, y, w, h, dash, gap, color, width, alpha) {
  drawDashedLine(g, x, y, x + w, y, dash, gap, color, width, alpha);
  drawDashedLine(g, x + w, y, x + w, y + h, dash, gap, color, width, alpha);
  drawDashedLine(g, x + w, y + h, x, y + h, dash, gap, color, width, alpha);
  drawDashedLine(g, x, y + h, x, y, dash, gap, color, width, alpha);
}

function drawParkingSpot(scene, g, d) {
  drawDashedRect(g, d.x, d.y, d.w, d.h, 18, 12, COLORS.parkingDash, 3, 0.95);
  // P letter
  const tx = d.x + d.w / 2;
  const ty = d.y + d.h / 2;
  const t = scene.add.text(tx, ty, 'P', {
    fontFamily: 'Inter, system-ui, sans-serif',
    fontSize: '34px',
    fontStyle: 'bold',
    color: '#9bd17a',
  });
  t.setOrigin(0.5);
  t.setAlpha(0.55);
  t.setData('decorText', true);
}

function drawParkedCar(g, d) {
  // Filled-ish rectangle with outline
  g.fillStyle(COLORS.carBodyDim, 0.25);
  g.fillRoundedRect(d.x, d.y, d.w, d.h, 6);
  g.lineStyle(2, COLORS.carBodyDim, 0.95);
  g.strokeRoundedRect(d.x, d.y, d.w, d.h, 6);
  // Inner accent line
  g.lineStyle(1, COLORS.carBodyDim, 0.5);
  g.strokeRoundedRect(d.x + 3, d.y + 3, Math.max(0, d.w - 6), Math.max(0, d.h - 6), 4);
  // Windshield (assume car length runs along the longer dimension)
  const horiz = d.w >= d.h;
  if (horiz) {
    const wx = d.x + d.w * 0.65;
    g.lineStyle(2, COLORS.carWindow, 0.6);
    g.beginPath();
    g.moveTo(wx, d.y + 4);
    g.lineTo(wx, d.y + d.h - 4);
    g.strokePath();
  } else {
    const wy = d.y + d.h * 0.35;
    g.lineStyle(2, COLORS.carWindow, 0.6);
    g.beginPath();
    g.moveTo(d.x + 4, wy);
    g.lineTo(d.x + d.w - 4, wy);
    g.strokePath();
  }
}

function drawArrow(g, d) {
  const len = d.length ?? 60;
  const half = 12;
  const cx = d.x;
  const cy = d.y;
  const dirRad = ((d.dirDeg ?? 0) * Math.PI) / 180;
  const c = Math.cos(dirRad);
  const s = Math.sin(dirRad);
  const tip = { x: cx + c * len, y: cy + s * len };
  const tail = { x: cx - c * len * 0.2, y: cy - s * len * 0.2 };
  const wing1 = { x: tip.x - c * 18 + -s * half, y: tip.y - s * 18 + c * half };
  const wing2 = { x: tip.x - c * 18 - -s * half, y: tip.y - s * 18 - c * half };
  g.lineStyle(3, COLORS.accent, 0.85);
  g.beginPath();
  g.moveTo(tail.x, tail.y);
  g.lineTo(tip.x, tip.y);
  g.moveTo(tip.x, tip.y);
  g.lineTo(wing1.x, wing1.y);
  g.moveTo(tip.x, tip.y);
  g.lineTo(wing2.x, wing2.y);
  g.strokePath();
}

function drawDecorText(scene, d) {
  const t = scene.add.text(d.x, d.y, d.text, {
    fontFamily: 'Inter, system-ui, sans-serif',
    fontSize: `${d.size ?? 18}px`,
    color: d.color ?? '#c9d1d9',
  });
  t.setOrigin(d.originX ?? 0.5, d.originY ?? 0.5);
  t.setAlpha(d.alpha ?? 0.7);
  t.setData('decorText', true);
}

// Target is an axis-aligned rect. thetaDeg (if any) is purely the required car heading,
// indicated visually by an arrow inside the target.
export function drawTarget(g, target, status) {
  g.clear();
  if (!target) return;
  const fillColor = status === 'inZone' ? COLORS.success : COLORS.parkingDash;
  const fillAlpha = status === 'inZone' ? 0.22 : 0.08;
  const strokeAlpha = status === 'inZone' ? 1 : 0.85;

  g.fillStyle(fillColor, fillAlpha);
  g.fillRect(target.x, target.y, target.w, target.h);

  drawDashedLine(g, target.x, target.y, target.x + target.w, target.y, 14, 8, fillColor, 3, strokeAlpha);
  drawDashedLine(g, target.x + target.w, target.y, target.x + target.w, target.y + target.h, 14, 8, fillColor, 3, strokeAlpha);
  drawDashedLine(g, target.x + target.w, target.y + target.h, target.x, target.y + target.h, 14, 8, fillColor, 3, strokeAlpha);
  drawDashedLine(g, target.x, target.y + target.h, target.x, target.y, 14, 8, fillColor, 3, strokeAlpha);

  // Heading hint arrow (small, in target center)
  if (target.thetaDeg != null) {
    const cx = target.x + target.w / 2;
    const cy = target.y + target.h / 2;
    const dirRad = (target.thetaDeg * Math.PI) / 180;
    const len = 26;
    const tipX = cx + Math.cos(dirRad) * len;
    const tipY = cy + Math.sin(dirRad) * len;
    const tailX = cx - Math.cos(dirRad) * len * 0.4;
    const tailY = cy - Math.sin(dirRad) * len * 0.4;
    g.lineStyle(2.5, fillColor, strokeAlpha);
    g.beginPath();
    g.moveTo(tailX, tailY);
    g.lineTo(tipX, tipY);
    // arrow head
    const ax = -Math.sin(dirRad) * 7;
    const ay = Math.cos(dirRad) * 7;
    g.moveTo(tipX, tipY);
    g.lineTo(tipX - Math.cos(dirRad) * 12 + ax, tipY - Math.sin(dirRad) * 12 + ay);
    g.moveTo(tipX, tipY);
    g.lineTo(tipX - Math.cos(dirRad) * 12 - ax, tipY - Math.sin(dirRad) * 12 - ay);
    g.strokePath();
  }
}
