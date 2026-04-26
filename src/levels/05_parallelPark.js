// Parallel-park between two parked cars on the right shoulder.
const W = 1800;
const H = 700;
const T = 24;

// Two parked cars; gap between them is the target.
const carL = 78;
const carW = 38;
const gap = carL + 60; // generous 60-px buffer

const carAX = 700;
const parkedY = T + 12; // hugging the top curb
const carBX = carAX + carL + gap;

const targetX = carAX + carL + 12;
const targetW = gap - 24;

export const parallelPark = {
  id: '05_parallelPark',
  name: '5 · Parallel Park',
  hint: 'Drive past, stop level with the front car, then reverse and steer into the gap. Stop level with both cars.',
  world: {
    size: { w: W, h: H },
    spawn: { x: 220, y: H - 140, thetaDeg: 0 },
    walls: [
      // World perimeter
      { x: 0, y: 0, w: W, h: T },
      { x: 0, y: H - T, w: W, h: T },
      { x: 0, y: 0, w: T, h: H },
      { x: W - T, y: 0, w: T, h: H },
      // Two parked cars (collidable)
      { x: carAX, y: parkedY, w: carL, h: carW },
      { x: carBX, y: parkedY, w: carL, h: carW },
    ],
    decor: [
      { kind: 'laneSolid', x1: T + 8, y1: T + 8, x2: W - T - 8, y2: T + 8, width: 2, color: 0xc9d1d9 },
      { kind: 'laneSolid', x1: T + 8, y1: H - T - 8, x2: W - T - 8, y2: H - T - 8, width: 2, color: 0xc9d1d9 },
      { kind: 'laneDashed', x1: T + 20, y1: H / 2, x2: W - T - 20, y2: H / 2 },
      { kind: 'parkedCar', x: carAX, y: parkedY, w: carL, h: carW },
      { kind: 'parkedCar', x: carBX, y: parkedY, w: carL, h: carW },
      { kind: 'text', x: 220, y: H - 200, text: 'START', size: 14, color: '#8b95a3' },
    ],
  },
  target: {
    x: targetX - 4, y: parkedY,
    w: targetW + 8, h: carW + 12,
    thetaDeg: 0,
    headingToleranceDeg: 6,
    speedTolerance: 3,
    requiredDwellMs: 1500,
    requireAllCornersInside: true,
  },
  rules: { wallPenalty: 'bonk' },
};
