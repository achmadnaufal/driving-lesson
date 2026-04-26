// Approach a T-junction, turn right, stop in the destination box.
const W = 1800;
const H = 1400;
const T = 24;
const ROAD = 220;

// Layout: vertical road from south up to a horizontal road that exits east.
// Spawn at south, drive north, turn right (east), stop in the bay.
const vx = 240; // vertical road centerline x
const hy = 280; // horizontal road centerline y

export const rightTurn = {
  id: '02_rightTurn',
  name: '2 · Right Turn',
  hint: 'Drive north, slow before the junction, turn right (D + W) and stop in the box.',
  world: {
    size: { w: W, h: H },
    spawn: { x: vx, y: H - 200, thetaDeg: -90 }, // facing north
    walls: [
      // West wall of vertical road (full height down to bottom)
      { x: vx - ROAD / 2 - T, y: hy + ROAD / 2, w: T, h: H - (hy + ROAD / 2) },
      // East wall of vertical road (only south of junction)
      { x: vx + ROAD / 2, y: hy + ROAD / 2, w: T, h: H - (hy + ROAD / 2) },
      // Bottom cap
      { x: 0, y: H - T, w: W, h: T },
      // North wall of horizontal road
      { x: vx - ROAD / 2 - T, y: hy - ROAD / 2 - T, w: W - (vx - ROAD / 2 - T), h: T },
      // South wall of horizontal road (east of junction only)
      { x: vx + ROAD / 2, y: hy + ROAD / 2, w: W - (vx + ROAD / 2), h: T },
      // East cap
      { x: W - T, y: hy - ROAD / 2 - T, w: T, h: ROAD + 2 * T },
      // World perimeter (top and side caps not part of road)
      { x: 0, y: 0, w: W, h: T },
      { x: 0, y: 0, w: T, h: H },
    ],
    decor: [
      { kind: 'laneDashed', x1: vx, y1: hy + ROAD / 2, x2: vx, y2: H - 40 },
      { kind: 'laneDashed', x1: vx + ROAD / 2, y1: hy, x2: W - 40, y2: hy },
      { kind: 'text', x: vx, y: H - 130, text: 'START', size: 14, color: '#8b95a3' },
      { kind: 'arrow', x: vx, y: H - 100, dirDeg: -90, length: 40 },
      { kind: 'text', x: W - 220, y: hy - 80, text: 'STOP HERE', size: 14, color: '#8b95a3' },
    ],
  },
  target: {
    x: W - 220, y: hy - 40, w: 140, h: 80,
    thetaDeg: 0,
    headingToleranceDeg: 10,
    speedTolerance: 4,
    requiredDwellMs: 1000,
    requireAllCornersInside: false,
  },
  rules: { wallPenalty: 'bonk' },
};
