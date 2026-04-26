// Wide lot with 7 perpendicular bays. 5 are occupied, 2 are empty. Only one (the green
// one) is the valid target — pulling into the other empty bay does NOT pass.
const W = 2200;
const H = 1400;
const T = 24;

const laneY = 1100;
const bayY = laneY - 320;
const bayH = 220;
const bayW = 100;
const bayGap = 8;

const bayStartX = 320;
const TOTAL = 7;

// Build bay rects
const bays = [];
for (let i = 0; i < TOTAL; i++) {
  bays.push({ x: bayStartX + i * (bayW + bayGap), y: bayY, w: bayW, h: bayH });
}

// Occupied bay indices (collidable, drawn as parked cars)
const OCCUPIED = [0, 1, 3, 5, 6];
// Empty bays: 2 (decoy, also dashed) and 4 (TARGET, dashed + green fill)
const TARGET_IDX = 4;

const parkedWalls = OCCUPIED.map((i) => {
  const b = bays[i];
  return { x: b.x + 8, y: b.y + 16, w: b.w - 16, h: b.h - 32 };
});

const parkedDecor = OCCUPIED.map((i) => {
  const b = bays[i];
  return { kind: 'parkedCar', x: b.x + 8, y: b.y + 16, w: b.w - 16, h: b.h - 32 };
});

const allBaySpots = bays.map((b, i) => ({
  kind: 'parkingSpot',
  x: b.x + 4, y: b.y + 4, w: b.w - 8, h: b.h - 8,
}));

const targetBay = bays[TARGET_IDX];

// Two planters in the lane to make navigation interesting
const planters = [
  { x: 700, y: laneY + 80, w: 60, h: 60 },
  { x: 1500, y: laneY + 80, w: 60, h: 60 },
];

export const crowdedLot = {
  id: '08_crowdedLot',
  name: '8 · Crowded Lot',
  hint: 'Five bays are taken, two are empty. Only the GREEN one passes — the other empty bay is a decoy.',
  world: {
    size: { w: W, h: H },
    spawn: { x: 200, y: H - 120, thetaDeg: 0 },
    walls: [
      { x: 0, y: 0, w: W, h: T },
      { x: 0, y: H - T, w: W, h: T },
      { x: 0, y: 0, w: T, h: H },
      { x: W - T, y: 0, w: T, h: H },
      ...parkedWalls,
      ...planters,
    ],
    decor: [
      { kind: 'asphaltPatch', x: T, y: T, w: W - 2 * T, h: bayY - T, color: 0x1a1d22, alpha: 1 },
      { kind: 'laneDashed', x1: T + 20, y1: laneY + 30, x2: W - T - 20, y2: laneY + 30 },
      { kind: 'laneSolid', x1: T + 20, y1: bayY + bayH + 8, x2: W - T - 20, y2: bayY + bayH + 8, width: 2, color: 0xc9d1d9 },
      ...allBaySpots,
      ...parkedDecor,
      // Planter visuals
      { kind: 'curb', x: planters[0].x, y: planters[0].y, w: planters[0].w, h: planters[0].h },
      { kind: 'curb', x: planters[1].x, y: planters[1].y, w: planters[1].w, h: planters[1].h },
      { kind: 'text', x: 200, y: H - 180, text: 'START', size: 14, color: '#8b95a3' },
      // Decoy callout
      { kind: 'text', x: bays[2].x + bayW / 2, y: bayY - 22, text: 'NOT THIS ONE', size: 11, color: '#ffb86b' },
      { kind: 'text', x: targetBay.x + bayW / 2, y: bayY - 22, text: 'YOUR SPOT', size: 11, color: '#7bd88f' },
    ],
  },
  target: {
    x: targetBay.x + 4 + (targetBay.w - 8) / 2 - 26,
    y: targetBay.y + 8,
    w: 52, h: targetBay.h - 16,
    thetaDeg: 90,
    headingDirAgnostic: true,
    headingToleranceDeg: 8,
    speedTolerance: 3,
    requiredDwellMs: 1500,
    requireAllCornersInside: true,
  },
  rules: { wallPenalty: 'bonk' },
};
