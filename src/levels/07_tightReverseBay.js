// Reverse straight into a single tight bay between two parked cars.
const W = 1600;
const H = 1000;
const T = 24;

const laneY = 660;          // lane centerline
const bayY = laneY - 280;   // top of bay
const bayH = 200;
const bayW = 50;            // 2.5 m at our 20 px/m scale — TIGHT

// Two flanking parked cars (each ~95 long × 37 wide, like Innova-sized neighbors)
const flankL = 95;
const flankW = 37;
const flankGap = 6;         // very tight clearance

const targetCenterX = W / 2;
const bayX = targetCenterX - bayW / 2;
const flankAX = bayX - flankGap - flankW;
const flankBX = bayX + bayW + flankGap;

export const tightReverseBay = {
  id: '07_tightReverseBay',
  name: '7 · Tight Reverse Bay',
  hint: '2.5 m wide bay between two parked cars. Drive past, stop, and reverse straight in.',
  world: {
    size: { w: W, h: H },
    spawn: { x: 200, y: laneY + 60, thetaDeg: 0 },
    walls: [
      { x: 0, y: 0, w: W, h: T },
      { x: 0, y: H - T, w: W, h: T },
      { x: 0, y: 0, w: T, h: H },
      { x: W - T, y: 0, w: T, h: H },
      // Two flanking parked cars (oriented length north-south, like perpendicular parked vehicles)
      { x: flankAX, y: bayY, w: flankW, h: flankL },
      { x: flankBX, y: bayY, w: flankW, h: flankL },
      // Back wall of the bay (so player cannot drive through)
      { x: bayX - flankGap, y: bayY - 12, w: bayW + 2 * flankGap, h: 12 },
    ],
    decor: [
      { kind: 'asphaltPatch', x: T, y: T, w: W - 2 * T, h: bayY - T, color: 0x1a1d22, alpha: 1 },
      { kind: 'laneDashed', x1: T + 20, y1: laneY + 30, x2: W - T - 20, y2: laneY + 30 },
      { kind: 'laneSolid', x1: T + 20, y1: bayY + flankL + 6, x2: W - T - 20, y2: bayY + flankL + 6, width: 2, color: 0xc9d1d9 },
      { kind: 'parkingSpot', x: bayX, y: bayY, w: bayW, h: bayH },
      { kind: 'parkedCar', x: flankAX, y: bayY, w: flankW, h: flankL },
      { kind: 'parkedCar', x: flankBX, y: bayY, w: flankW, h: flankL },
      { kind: 'text', x: 200, y: laneY + 100, text: 'START', size: 14, color: '#8b95a3' },
      { kind: 'text', x: targetCenterX, y: bayY - 26, text: '2.5 m bay — TIGHT', size: 12, color: '#ffb86b' },
    ],
  },
  target: {
    x: bayX + 2, y: bayY + 8,
    w: bayW - 4, h: flankL,
    thetaDeg: 90,
    headingDirAgnostic: true,
    headingToleranceDeg: 6,
    speedTolerance: 3,
    requiredDwellMs: 1500,
    requireAllCornersInside: true,
  },
  rules: { wallPenalty: 'bonk' },
};
