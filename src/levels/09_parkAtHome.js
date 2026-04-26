// Park at Home — corner house at the dead end of the road.
//
// Layout (matches the user's surroundings):
//   - Jl. Cinangka Paradisa: vertical 5 m road from the north, bends east at the bottom
//   - Jl. Paradisa VII:      short horizontal 5 m extension west of the bend
//   - The home is at the INSIDE corner of the L, sitting at the WEST end of the EW
//     extension — the road dead-ends just past the user's house ("last home").
//   - Garage opens SOUTH onto Jl. Paradisa VII, on the east half of the front face.
//
// Tight by design: after rounding the corner, the player has only ~100 px of forward
// room past the garage opening before hitting the dead-end barrier.

const W = 1400;
const H = 980;
const T = 24;
const ROAD = 100;       // 5 m
const PLOT_W = 100;     // 5 m
const PLOT_H = 240;     // 12 m
const HOME_WALL_T = 4;

// NS road (Jl. Cinangka Paradisa)
const NS_X = 1120;
const NS_Y = 80;
const NS_H = 620;       // top to corner at y = 700
const NS_ROAD = { x: NS_X, y: NS_Y, w: ROAD, h: NS_H };

// Home is positioned first so the EW road can dead-end flush with its west wall.
const EW_Y = 600;
const HOME_X = 820;
const HOME_Y = EW_Y - PLOT_H;        // 360
const HOME = { x: HOME_X, y: HOME_Y, w: PLOT_W, h: PLOT_H };

// EW road (Jl. Paradisa VII): dead-ends FLUSH with the home's west wall — no buffer.
const EW_DEAD_X = HOME_X;            // 820, exactly the home's west face
const EW_CORNER_END_X = NS_X + ROAD; // overlaps the NS road through the bend
const EW_ROAD = { x: EW_DEAD_X, y: EW_Y, w: EW_CORNER_END_X - EW_DEAD_X, h: ROAD };

// Garage opens SOUTH onto Jl. Paradisa VII. The CLEAR interior of the garage cavity is
// 2.5 m × 5 m — those are the dimensions a car has to fit into. Walls live OUTSIDE the
// cavity, so the visible door in the south face is exactly 2.5 m (50 px) wide, which is
// exactly half the 5 m road width.
const G_CAVITY_W = 50;                                    // 2.5 m clear interior width
const G_CAVITY_D = 100;                                   // 5 m clear interior depth
const G_CAVITY_X_E = HOME.x + HOME.w - HOME_WALL_T;       // 916 (inside face of east exterior wall)
const G_CAVITY_X_W = G_CAVITY_X_E - G_CAVITY_W;           // 866
const G_CAVITY_Y_N = HOME.y + HOME.h - G_CAVITY_D;        // 500 (inside face of garage rear wall would sit here)
const G_CAVITY_Y_S = HOME.y + HOME.h;                     // 600 (south face = door, no wall)

// House walls — exterior perimeter (with the south face cut for the garage door)
// plus interior partitions enclosing the garage cavity.
const homeWalls = [
  // North exterior
  { x: HOME.x, y: HOME.y, w: HOME.w, h: HOME_WALL_T },
  // West exterior
  { x: HOME.x, y: HOME.y, w: HOME_WALL_T, h: HOME.h },
  // East exterior — also forms the east boundary of the garage cavity
  { x: G_CAVITY_X_E, y: HOME.y, w: HOME_WALL_T, h: HOME.h },
  // South exterior — only the WEST piece. The east 50 px is the open garage door.
  { x: HOME.x, y: HOME.y + HOME.h - HOME_WALL_T, w: G_CAVITY_X_W - HOME.x, h: HOME_WALL_T },
  // Garage west partition (interior wall, west of the cavity)
  { x: G_CAVITY_X_W - HOME_WALL_T, y: G_CAVITY_Y_N, w: HOME_WALL_T, h: G_CAVITY_D },
  // Garage rear wall (north of the cavity, spanning west partition to east exterior)
  { x: G_CAVITY_X_W - HOME_WALL_T, y: G_CAVITY_Y_N - HOME_WALL_T, w: G_CAVITY_W + HOME_WALL_T, h: HOME_WALL_T },
];

// Spawn: top of NS road, facing south.
// Path: drive south down Jl. Cinangka, RIGHT turn at the corner (now facing west on
// Jl. Paradisa VII), garage on right just past the corner, overshoot ~50 px, reverse-RIGHT
// (D + S) to back into the garage. Dead-end wall sits 100 px west of the garage.
const SPAWN_X = NS_X + ROAD / 2;
const SPAWN_Y = 160;

export const parkAtHome = {
  id: '09_parkAtHome',
  name: '9 · Park at Home',
  hint: 'Free roam at home. Try parking into your 2.5 m garage — no time limit, no auto-pass. Esc to leave when you\'re done.',
  cameraZoom: 1.8,
  world: {
    size: { w: W, h: H },
    spawn: { x: SPAWN_X, y: SPAWN_Y, thetaDeg: 90 },
    walls: [
      // World perimeter
      { x: 0, y: 0, w: W, h: T },
      { x: 0, y: H - T, w: W, h: T },
      { x: 0, y: 0, w: T, h: H },
      { x: W - T, y: 0, w: T, h: H },
      // Off-road blocks. The legal area is: NS road, EW road, and the home plot interior.
      // Everything west of the home (EW road now ends at HOME.x, so all of that is non-road).
      { x: T, y: T, w: HOME.x - T, h: EW_Y + ROAD - T },
      // Above the home plot (north of HOME.y, x = HOME.x..HOME.x+HOME.w)
      { x: HOME.x, y: T, w: HOME.w, h: HOME.y - T },
      // North of the area between the home and the NS road
      { x: HOME.x + HOME.w, y: T, w: NS_X - (HOME.x + HOME.w), h: EW_Y - T },
      // South of the EW road
      { x: T, y: EW_Y + ROAD, w: W - 2 * T, h: H - (EW_Y + ROAD) - T },
      // East of NS road (river side)
      { x: NS_X + ROAD, y: T, w: W - (NS_X + ROAD) - T, h: H - 2 * T },
      // The user's home walls
      ...homeWalls,
    ],
    decor: [
      // Asphalt fills for both road segments
      { kind: 'asphaltPatch', x: EW_ROAD.x, y: EW_ROAD.y, w: EW_ROAD.w, h: EW_ROAD.h, color: 0x1a1d22, alpha: 1 },
      { kind: 'asphaltPatch', x: NS_ROAD.x, y: NS_ROAD.y, w: NS_ROAD.w, h: NS_ROAD.h, color: 0x1a1d22, alpha: 1 },
      // Lane center lines
      { kind: 'laneDashed', x1: EW_ROAD.x + 16, y1: EW_ROAD.y + ROAD / 2, x2: EW_ROAD.x + EW_ROAD.w - 16, y2: EW_ROAD.y + ROAD / 2 },
      { kind: 'laneDashed', x1: NS_ROAD.x + ROAD / 2, y1: NS_ROAD.y + 16, x2: NS_ROAD.x + ROAD / 2, y2: NS_ROAD.y + NS_ROAD.h - 16 },
      // The home's west wall IS the dead end — no separate barrier needed.
      { kind: 'text', x: EW_DEAD_X + 30, y: EW_Y + ROAD / 2 + 22, text: 'DEAD END →', size: 10, color: '#ffb86b' },
      // Street name labels
      { kind: 'text', x: NS_X + ROAD / 2, y: 220, text: 'Jl. Cinangka Paradisa', size: 10, color: '#8b95a3' },
      { kind: 'text', x: EW_DEAD_X + 130, y: EW_Y + ROAD / 2 - 14, text: 'Jl. Paradisa VII', size: 10, color: '#8b95a3' },
      // The user's home plot — pink fill + label
      { kind: 'asphaltPatch', x: HOME.x, y: HOME.y, w: HOME.w, h: HOME.h, color: 0xd99090, alpha: 0.5 },
      { kind: 'text', x: HOME.x + HOME.w / 2, y: HOME.y + 24, text: 'E-7 · YOUR HOME', size: 11, color: '#3a3a3a' },
      // Garage interior — green fill + dashed parking spot, sized to the clear cavity (2.5 m × 5 m)
      { kind: 'asphaltPatch', x: G_CAVITY_X_W, y: G_CAVITY_Y_N, w: G_CAVITY_W, h: G_CAVITY_D, color: 0x7bd88f, alpha: 0.18 },
      { kind: 'parkingSpot', x: G_CAVITY_X_W, y: G_CAVITY_Y_N, w: G_CAVITY_W, h: G_CAVITY_D },
      // START label
      { kind: 'text', x: SPAWN_X, y: SPAWN_Y - 30, text: 'START', size: 12, color: '#8b95a3' },
      { kind: 'arrow', x: SPAWN_X, y: SPAWN_Y, dirDeg: 90, length: 36 },
    ],
  },
  target: null,                   // free roam — no auto-pass, no overlay
  rules: { wallPenalty: 'bonk' },
};
