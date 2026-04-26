// Reverse-park into a perpendicular bay between two parked cars.
const W = 1800;
const H = 1100;
const T = 24;

// Lane runs east-west along y = laneY. Parking bays are above (north of) the lane.
const laneY = 700;
const bayY = laneY - 280; // top of bays
const bayH = 200;
const bayW = 90;
const bayGap = 6;

// Place 5 bays; the 3rd is empty (target).
const bayStartX = 700;
const bays = [];
for (let i = 0; i < 5; i++) {
  bays.push({ x: bayStartX + i * (bayW + bayGap), y: bayY, w: bayW, h: bayH });
}
const targetBay = bays[2];

const decorParkedCars = bays
  .filter((b, i) => i !== 2)
  .map((b) => ({
    kind: 'parkedCar',
    x: b.x + 6,
    y: b.y + 12,
    w: b.w - 12,
    h: b.h - 24,
  }));

// Walls: end-bays' side walls become collidable (they're parked cars). Add edges so the player
// physically can't slide into a parked car.
const parkedWalls = bays
  .filter((b, i) => i !== 2)
  .map((b) => ({ x: b.x + 6, y: b.y + 12, w: b.w - 12, h: b.h - 24 }));

// North wall (behind bays)
const northWall = { x: 0, y: 0, w: W, h: bayY };

export const perpendicularPark = {
  id: '04_perpendicularPark',
  name: '4 · Reverse Park',
  hint: 'Drive past the empty bay, stop, then reverse (S) into it. All four wheels must be inside.',
  world: {
    size: { w: W, h: H },
    spawn: { x: 200, y: laneY + 60, thetaDeg: 0 },
    walls: [
      // Lane walls
      { x: 0, y: 0, w: W, h: T },
      { x: 0, y: H - T, w: W, h: T },
      { x: 0, y: 0, w: T, h: H },
      { x: W - T, y: 0, w: T, h: H },
      // South curb of lane (between lane and rest of asphalt) — keep open for simplicity
      ...parkedWalls,
    ],
    decor: [
      { kind: 'asphaltPatch', x: T, y: T, w: W - 2 * T, h: bayY - T, color: 0x1a1d22, alpha: 1 },
      // lane center line
      { kind: 'laneDashed', x1: T + 20, y1: laneY + 30, x2: W - T - 20, y2: laneY + 30 },
      { kind: 'laneSolid', x1: T + 20, y1: bayY + bayH + 6, x2: W - T - 20, y2: bayY + bayH + 6, width: 2, color: 0xc9d1d9 },
      // marked target bay
      { kind: 'parkingSpot', x: targetBay.x + 4, y: targetBay.y + 4, w: targetBay.w - 8, h: targetBay.h - 8 },
      // visual outlines of the other (occupied) bays
      ...decorParkedCars,
      { kind: 'text', x: 200, y: laneY + 100, text: 'START', size: 14, color: '#8b95a3' },
    ],
  },
  target: {
    // Sized so all 4 corners of the largest car (Innova 95L × 37W) fit with modest slack.
    x: targetBay.x + 4 + (targetBay.w - 8) / 2 - 26,
    y: targetBay.y + 8,
    w: 52, h: targetBay.h - 16,
    thetaDeg: 90, // facing south; with dirAgnostic, also accepts -90
    headingToleranceDeg: 8,
    headingDirAgnostic: true,
    speedTolerance: 3,
    requiredDwellMs: 1500,
    requireAllCornersInside: true,
  },
  rules: { wallPenalty: 'bonk' },
};
