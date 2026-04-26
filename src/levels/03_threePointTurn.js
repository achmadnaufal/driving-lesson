// Reverse the car's facing direction within a narrow road using a three-point turn.
const W = 1600;
const H = 600;
const T = 24;

export const threePointTurn = {
  id: '03_threePointTurn',
  name: '3 · Three-Point Turn',
  hint: 'You start facing east. Turn the car around (face west) and stop in the box. The road is too narrow to U-turn — use forward, reverse, forward.',
  world: {
    size: { w: W, h: H },
    spawn: { x: W / 2 - 200, y: H / 2, thetaDeg: 0 }, // facing east
    walls: [
      { x: 0, y: 0, w: W, h: T },
      { x: 0, y: H - T, w: W, h: T },
      { x: 0, y: 0, w: T, h: H },
      { x: W - T, y: 0, w: T, h: H },
    ],
    decor: [
      { kind: 'laneSolid', x1: T + 8, y1: T + 8, x2: W - T - 8, y2: T + 8, width: 2, color: 0xc9d1d9 },
      { kind: 'laneSolid', x1: T + 8, y1: H - T - 8, x2: W - T - 8, y2: H - T - 8, width: 2, color: 0xc9d1d9 },
      { kind: 'laneDashed', x1: T + 8, y1: H / 2, x2: W - T - 8, y2: H / 2 },
      { kind: 'text', x: W / 2 - 200, y: H / 2 - 70, text: 'START · facing east', size: 14, color: '#8b95a3' },
      { kind: 'text', x: W / 2 + 200, y: H / 2 - 70, text: 'END · face west', size: 14, color: '#9bd17a' },
    ],
  },
  target: {
    x: W / 2 + 130, y: H / 2 - 40, w: 140, h: 80,
    thetaDeg: 180, // facing west
    headingToleranceDeg: 12,
    speedTolerance: 4,
    requiredDwellMs: 1200,
    requireAllCornersInside: false,
  },
  rules: { wallPenalty: 'bonk' },
};
