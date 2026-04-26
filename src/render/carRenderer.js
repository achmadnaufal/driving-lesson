import { COLORS } from '../config/colors.js';
import { toRad } from '../util/math.js';

// Draws the car using a single Graphics object that we save/translate/rotate.
// Front of car points toward +x in local space.
export function drawCar(g, car, tireDeg, brakeOn) {
  g.clear();
  g.save();
  g.translateCanvas(car.x, car.y);
  g.rotateCanvas(car.theta);

  const L = car.bodyL;
  const W = car.bodyW;
  const halfL = L / 2;
  const halfW = W / 2;

  // Body fill (very subtle so the line art reads)
  g.fillStyle(COLORS.carBody, 0.08);
  g.fillRoundedRect(-halfL, -halfW, L, W, 8);

  // Outer body outline
  g.lineStyle(2.5, COLORS.carBody, 1);
  g.strokeRoundedRect(-halfL, -halfW, L, W, 8);

  // Inner accent stroke (the "double-line" automotive look) — uses brand accent
  const accent = car.accent ?? COLORS.accent;
  g.lineStyle(1.4, accent, 0.7);
  g.strokeRoundedRect(-halfL + 3, -halfW + 3, L - 6, W - 6, 6);

  // Roof / windshield zone — rectangle around middle, longer
  const roofW = W - 10;
  const roofL = L * (car.roofRatio ?? 0.55);
  g.lineStyle(1.5, COLORS.carWindow, 0.55);
  g.strokeRoundedRect(-roofL / 2, -roofW / 2, roofL, roofW, 4);

  // Windshield line (front of cabin) + rear window line
  const winFront = roofL / 2;
  const winBack = -roofL / 2;
  g.lineStyle(2, COLORS.carWindow, 0.85);
  g.beginPath();
  g.moveTo(winFront, -roofW / 2);
  g.lineTo(winFront, roofW / 2);
  g.moveTo(winBack, -roofW / 2);
  g.lineTo(winBack, roofW / 2);
  g.strokePath();

  // Headlights (front)
  g.lineStyle(0);
  g.fillStyle(COLORS.headlight, 1);
  g.fillRect(halfL - 4, -halfW + 4, 4, 6);
  g.fillRect(halfL - 4, halfW - 10, 4, 6);

  // Taillights (rear)
  g.fillStyle(brakeOn ? COLORS.danger : COLORS.taillight, brakeOn ? 1 : 0.85);
  g.fillRect(-halfL, -halfW + 4, 4, 6);
  g.fillRect(-halfL, halfW - 10, 4, 6);

  // Heading chevron ahead of bumper (use brand accent for color identity)
  const cx = halfL + 14;
  g.lineStyle(2.5, accent, 0.95);
  g.beginPath();
  g.moveTo(cx - 8, -8);
  g.lineTo(cx, 0);
  g.lineTo(cx - 8, 8);
  g.strokePath();

  // Wheels — placed at real per-car axle positions.
  // Front axle sits `frontOverhang` px back from the front bumper.
  // Rear axle sits `(bodyL - wheelbase - frontOverhang)` px in from the rear bumper.
  // FWD cars have frontOverhang > rearOverhang; RWD MPVs are roughly balanced.
  const wheelbase = car.wheelbase ?? L * 0.78;
  const frontOverhang = car.frontOverhang ?? (L - wheelbase) / 2;
  const frontAxleX = halfL - frontOverhang;
  const rearAxleX = frontAxleX - wheelbase;
  const wheelW = 12;
  const wheelH = 5;
  // Track: outer edge of the wheel sits flush with the inside of the bodywork
  const trackY = halfW - wheelH / 2;

  drawWheel(g, frontAxleX, -trackY, wheelW, wheelH, toRad(tireDeg));
  drawWheel(g, frontAxleX, +trackY, wheelW, wheelH, toRad(tireDeg));
  drawWheel(g, rearAxleX, -trackY, wheelW, wheelH, 0);
  drawWheel(g, rearAxleX, +trackY, wheelW, wheelH, 0);

  g.restore();
}

function drawWheel(g, x, y, w, h, rad) {
  g.save();
  g.translateCanvas(x, y);
  g.rotateCanvas(rad);
  g.fillStyle(0x0a0c10, 1);
  g.fillRoundedRect(-w / 2, -h / 2, w, h, 2);
  g.lineStyle(1, COLORS.carBody, 0.7);
  g.strokeRoundedRect(-w / 2, -h / 2, w, h, 2);
  g.restore();
}

// Skid marks layer — appends segments at the rear axle positions to a persistent Graphics.
export function maybeAppendSkid(skidLayer, car, tireDeg) {
  if (Math.abs(tireDeg) < 25) return;
  if (Math.abs(car.v) < 100) return;
  const c = Math.cos(car.theta);
  const s = Math.sin(car.theta);
  const halfL = car.bodyL / 2;
  const halfW = car.bodyW / 2;
  const wheelbase = car.wheelbase ?? car.bodyL * 0.78;
  const frontOverhang = car.frontOverhang ?? (car.bodyL - wheelbase) / 2;
  const rearAxleX = halfL - frontOverhang - wheelbase;
  const trackY = halfW - 2.5;
  const rear = [
    { lx: rearAxleX, ly: -trackY },
    { lx: rearAxleX, ly: +trackY },
  ];
  for (const p of rear) {
    const wx = car.x + p.lx * c - p.ly * s;
    const wy = car.y + p.lx * s + p.ly * c;
    skidLayer.fillStyle(0x000000, 0.35);
    skidLayer.fillCircle(wx, wy, 1.4);
  }
}

