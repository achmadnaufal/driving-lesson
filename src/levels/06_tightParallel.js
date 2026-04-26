// Tight parallel parking — gap is barely longer than the largest car.
const W = 1800;
const H = 700;
const T = 24;

// Cars used as the bookends are sized for an Innova (95L). Gap = innovaL + 28.
const parkedL = 95;
const parkedW = 38;
const gap = parkedL + 28;

const carAX = 700;
const parkedY = T + 12;
const carBX = carAX + parkedL + gap;

const targetX = carAX + parkedL + 14;
const targetW = gap - 28;

export const tightParallel = {
  id: '06_tightParallel',
  name: '6 · Tight Parallel',
  hint: 'Gap is just longer than your car. Slow approach, S-curve in. With Innova this needs textbook technique.',
  world: {
    size: { w: W, h: H },
    spawn: { x: 220, y: H - 140, thetaDeg: 0 },
    walls: [
      { x: 0, y: 0, w: W, h: T },
      { x: 0, y: H - T, w: W, h: T },
      { x: 0, y: 0, w: T, h: H },
      { x: W - T, y: 0, w: T, h: H },
      { x: carAX, y: parkedY, w: parkedL, h: parkedW },
      { x: carBX, y: parkedY, w: parkedL, h: parkedW },
    ],
    decor: [
      { kind: 'laneSolid', x1: T + 8, y1: T + 8, x2: W - T - 8, y2: T + 8, width: 2, color: 0xc9d1d9 },
      { kind: 'laneSolid', x1: T + 8, y1: H - T - 8, x2: W - T - 8, y2: H - T - 8, width: 2, color: 0xc9d1d9 },
      { kind: 'laneDashed', x1: T + 20, y1: H / 2, x2: W - T - 20, y2: H / 2 },
      { kind: 'parkedCar', x: carAX, y: parkedY, w: parkedL, h: parkedW },
      { kind: 'parkedCar', x: carBX, y: parkedY, w: parkedL, h: parkedW },
      { kind: 'text', x: 220, y: H - 200, text: 'START', size: 14, color: '#8b95a3' },
      { kind: 'text', x: (carAX + carBX) / 2 + parkedL / 2, y: parkedY + parkedW + 24, text: 'TIGHT', size: 12, color: '#ffb86b' },
    ],
  },
  target: {
    x: targetX, y: parkedY,
    w: targetW, h: parkedW + 12,
    thetaDeg: 0,
    headingToleranceDeg: 5,
    speedTolerance: 3,
    requiredDwellMs: 1500,
    requireAllCornersInside: true,
  },
  rules: { wallPenalty: 'bonk' },
};
