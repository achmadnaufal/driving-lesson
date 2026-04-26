// Drive forward along a straight road, stop inside the marked box.
const W = 2200;
const H = 600;
const T = 24;

export const straightStop = {
  id: '01_straightStop',
  name: '1 · Straight & Stop',
  hint: 'Drive forward in a straight line. Brake (S) to stop inside the green box. Hold still for ~1 second.',
  world: {
    size: { w: W, h: H },
    spawn: { x: 220, y: H / 2, thetaDeg: 0 },
    walls: [
      // top curb
      { x: 0, y: 0, w: W, h: T },
      // bottom curb
      { x: 0, y: H - T, w: W, h: T },
      // ends
      { x: 0, y: 0, w: T, h: H },
      { x: W - T, y: 0, w: T, h: H },
    ],
    decor: [
      // road edge lines
      { kind: 'laneSolid', x1: T + 8, y1: T + 8, x2: W - T - 8, y2: T + 8, width: 2, color: 0xc9d1d9 },
      { kind: 'laneSolid', x1: T + 8, y1: H - T - 8, x2: W - T - 8, y2: H - T - 8, width: 2, color: 0xc9d1d9 },
      // dashed center line
      { kind: 'laneDashed', x1: T + 8, y1: H / 2, x2: W - T - 8, y2: H / 2 },
      // start tag
      { kind: 'text', x: 220, y: H / 2 - 80, text: 'START', size: 16, color: '#8b95a3' },
      { kind: 'arrow', x: 280, y: H / 2 - 80, dirDeg: 0, length: 40 },
    ],
  },
  target: {
    x: 1820, y: H / 2 - 40, w: 140, h: 80,
    thetaDeg: 0,
    headingToleranceDeg: 8,
    headingDirAgnostic: false,
    speedTolerance: 4,
    requiredDwellMs: 1000,
    requireAllCornersInside: false,
  },
  rules: { wallPenalty: 'bonk' },
};
