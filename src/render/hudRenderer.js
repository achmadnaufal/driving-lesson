import { COLORS, HEX } from '../config/colors.js';
import { RENDER, GAME } from '../config/constants.js';
import { clamp, toRad } from '../util/math.js';

export function buildHud(scene) {
  // Persistent Graphics objects
  const panels = scene.add.graphics().setDepth(10);
  const wheelG = scene.add.graphics().setDepth(11);
  const speedG = scene.add.graphics().setDepth(11);
  const dwellG = scene.add.graphics().setDepth(11);
  const flashG = scene.add.graphics().setDepth(20);

  const objectiveText = scene.add.text(20, 28, 'OBJECTIVE', {
    fontFamily: 'Inter, system-ui, sans-serif',
    fontSize: '11px',
    color: HEX(COLORS.textMuted),
  }).setDepth(12);
  const objectiveBody = scene.add.text(20, 44, '', {
    fontFamily: 'Inter, system-ui, sans-serif',
    fontSize: '13px',
    color: HEX(COLORS.hudLine),
    wordWrap: { width: 252 },
    lineSpacing: 2,
  }).setDepth(12);

  const stat = (x, y, label, color = COLORS.textMuted) =>
    scene.add.text(x, y, label, {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '11px',
      color: HEX(color),
    }).setDepth(12);

  const valueText = (x, y, color = COLORS.hudLine) =>
    scene.add.text(x, y, '', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '14px',
      fontStyle: 'bold',
      color: HEX(color),
    }).setDepth(12);

  const bonkLbl = stat(GAME.viewW - 180, 28, 'BONKS');
  const bonkVal = valueText(GAME.viewW - 180, 44);
  const timeLbl = stat(GAME.viewW - 110, 28, 'TIME');
  const timeVal = valueText(GAME.viewW - 110, 44);
  const dwellLbl = stat(GAME.viewW - 180, 76, 'HOLD');

  // Wheel widget labels
  const wheelLbl = stat(40, GAME.viewH - 40, 'WHEEL', COLORS.textMuted);
  const wheelVal = valueText(108, GAME.viewH - 42);
  const tireLbl = stat(180, GAME.viewH - 40, 'TIRE', COLORS.textMuted);
  const tireVal = valueText(228, GAME.viewH - 42);

  // Speed center bottom
  const speedVal = scene.add.text(GAME.viewW / 2, GAME.viewH - 78, '0 km/h', {
    fontFamily: 'Inter, system-ui, sans-serif',
    fontSize: '20px',
    fontStyle: 'bold',
    color: HEX(COLORS.hudLine),
  }).setOrigin(0.5).setDepth(12);

  // Gear bottom-right
  const gearVal = scene.add.text(GAME.viewW - 76, GAME.viewH - 60, 'N', {
    fontFamily: 'Inter, system-ui, sans-serif',
    fontSize: '34px',
    fontStyle: 'bold',
    color: HEX(COLORS.accent),
  }).setOrigin(0.5).setDepth(12);

  // Help hint — top center, between the objective and stats panels
  const helpHint = scene.add.text(GAME.viewW / 2, 36,
    'W/S accel·brake  ·  A/D steer  ·  Space handbrake  ·  R restart  ·  Esc menu',
    {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '11px',
      color: HEX(COLORS.textMuted),
    }
  ).setOrigin(0.5).setDepth(12);

  return {
    panels, wheelG, speedG, dwellG, flashG,
    objectiveText, objectiveBody,
    bonkLbl, bonkVal, timeLbl, timeVal, dwellLbl,
    wheelLbl, wheelVal, tireLbl, tireVal,
    speedVal, gearVal, helpHint,
  };
}

export function drawPanels(panels) {
  panels.clear();
  // Top-left objective panel — taller to fit multi-line hints + car name
  panel(panels, 12, 16, 280, 138);
  // Top-right stats panel
  panel(panels, GAME.viewW - 200, 16, 188, 92);
  // Bottom-left wheel area — widened a touch so TIRE value text doesn't clip the right edge
  panel(panels, 12, GAME.viewH - 192, 288, 180);
  // Bottom-center speedometer panel
  panel(panels, GAME.viewW / 2 - 140, GAME.viewH - 100, 280, 88);
  // Bottom-right gear panel
  panel(panels, GAME.viewW - 152, GAME.viewH - 100, 140, 88);
}

function panel(g, x, y, w, h) {
  g.fillStyle(COLORS.hudPanel, 0.85);
  g.fillRoundedRect(x, y, w, h, 8);
  g.lineStyle(1.5, COLORS.hudLine, 0.6);
  g.strokeRoundedRect(x, y, w, h, 8);
}

export function drawWheelWidget(g, wheelDeg) {
  g.clear();
  const cx = 146;
  const cy = GAME.viewH - 110;
  const r = 56;

  // Outer ring
  g.lineStyle(3, COLORS.hudLine, 0.95);
  g.strokeCircle(cx, cy, r);

  // Inner ring
  g.lineStyle(1.5, COLORS.hudLine, 0.4);
  g.strokeCircle(cx, cy, r * 0.6);

  // Static reference ticks every 90° on the outer ring (don't rotate with wheel).
  // 0° (12 o'clock) is highlighted in accent so the player can read offset at a glance.
  for (let i = 0; i < 4; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 2; // -90, 0, 90, 180 (deg)
    const isTop = i === 0;
    g.lineStyle(isTop ? 3 : 2, isTop ? COLORS.accent : COLORS.hudLine, isTop ? 1 : 0.7);
    g.beginPath();
    g.moveTo(cx + Math.cos(ang) * (r + 2), cy + Math.sin(ang) * (r + 2));
    g.lineTo(cx + Math.cos(ang) * (r + (isTop ? 12 : 8)), cy + Math.sin(ang) * (r + (isTop ? 12 : 8)));
    g.strokePath();
  }

  // Rotating spokes + 12 o'clock notch
  g.save();
  g.translateCanvas(cx, cy);
  g.rotateCanvas(toRad(wheelDeg));
  g.lineStyle(3, COLORS.hudLine, 0.85);
  for (let i = 0; i < 3; i++) {
    const a = (i * 120 * Math.PI) / 180;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92);
    g.strokePath();
  }

  // Hub
  g.fillStyle(COLORS.accent, 0.85);
  g.fillCircle(0, 0, 8);
  g.lineStyle(1.5, COLORS.hudPanel, 1);
  g.strokeCircle(0, 0, 8);

  // The wheel's own 12 o'clock notch (rotates with the wheel)
  g.lineStyle(3, COLORS.accent, 1);
  g.beginPath();
  g.moveTo(0, -r);
  g.lineTo(0, -r + 10);
  g.strokePath();

  g.restore();
}

export function drawSpeedometer(g, speedPx) {
  g.clear();
  const cx = GAME.viewW / 2;
  const cy = GAME.viewH - 36;
  const w = 240;
  const h = 14;
  const x0 = cx - w / 2;
  const y0 = cy - h / 2;

  // Track
  g.lineStyle(1, COLORS.hudLine, 0.6);
  g.strokeRoundedRect(x0, y0, w, h, 4);
  // Zero mark
  g.lineStyle(1, COLORS.hudLine, 0.6);
  const zeroFrac = 140 / (140 + 320);
  const zx = x0 + w * zeroFrac;
  g.beginPath();
  g.moveTo(zx, y0 - 4);
  g.lineTo(zx, y0 + h + 4);
  g.strokePath();

  // Tick marks every 5 km/h
  const kmhMin = -140 * RENDER.speedToKmh;
  const kmhMax = +320 * RENDER.speedToKmh;
  for (let kmh = Math.ceil(kmhMin / 10) * 10; kmh <= kmhMax; kmh += 10) {
    const f = (kmh - kmhMin) / (kmhMax - kmhMin);
    const tx = x0 + w * f;
    const tall = kmh % 20 === 0;
    g.lineStyle(1, COLORS.hudLine, tall ? 0.8 : 0.4);
    g.beginPath();
    g.moveTo(tx, y0 - (tall ? 5 : 3));
    g.lineTo(tx, y0 + h + (tall ? 5 : 3));
    g.strokePath();
  }

  // Needle
  const f = clamp((speedPx - (-140)) / (140 + 320), 0, 1);
  const nx = x0 + w * f;
  g.fillStyle(COLORS.accent, 1);
  g.fillRect(nx - 1.5, y0 - 7, 3, h + 14);
}

export function drawDwell(g, dwellMs, requiredMs, status) {
  g.clear();
  if (!requiredMs) return;
  const x = GAME.viewW - 180;
  const y = 92;
  const w = 168;
  const h = 8;
  g.lineStyle(1, COLORS.hudLine, 0.5);
  g.strokeRoundedRect(x, y, w, h, 3);
  const f = clamp(dwellMs / requiredMs, 0, 1);
  const color = status === 'inZone' ? COLORS.success : COLORS.hudDim;
  g.fillStyle(color, 0.95);
  g.fillRoundedRect(x + 1, y + 1, Math.max(0, (w - 2) * f), h - 2, 3);
}

export function flashHit(scene, flashG) {
  flashG.clear();
  flashG.fillStyle(COLORS.danger, 0.25);
  flashG.fillRect(0, 0, GAME.viewW, GAME.viewH);
  scene.tweens.add({
    targets: flashG,
    alpha: { from: 1, to: 0 },
    duration: 220,
    onComplete: () => {
      flashG.clear();
      flashG.alpha = 1;
    },
  });
}

export function fmtTime(ms) {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}
