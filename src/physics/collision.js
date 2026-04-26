import { dot } from '../util/math.js';

// Returns 4 corners of an OBB centered at (cx, cy), size (w, h), rotated by theta.
export function obbCorners(cx, cy, w, h, theta) {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const hx = w / 2;
  const hy = h / 2;
  const local = [
    [+hx, +hy],
    [+hx, -hy],
    [-hx, -hy],
    [-hx, +hy],
  ];
  return local.map(([lx, ly]) => ({
    x: cx + lx * c - ly * s,
    y: cy + lx * s + ly * c,
  }));
}

export function aabbCorners(rect) {
  return [
    { x: rect.x, y: rect.y },
    { x: rect.x + rect.w, y: rect.y },
    { x: rect.x + rect.w, y: rect.y + rect.h },
    { x: rect.x, y: rect.y + rect.h },
  ];
}

function projectMinMax(pts, ax, ay) {
  let min = Infinity;
  let max = -Infinity;
  for (const p of pts) {
    const proj = p.x * ax + p.y * ay;
    if (proj < min) min = proj;
    if (proj > max) max = proj;
  }
  return [min, max];
}

// SAT: 4 axes — car forward, car right, world X, world Y.
// Returns { hit: bool, normal: {x,y} pointing FROM rect TOWARD car, penetration }.
export function obbVsAabb(carCorners, carTheta, rect) {
  const rectCorners = aabbCorners(rect);
  const cx = (rect.x + rect.w / 2);
  const cy = (rect.y + rect.h / 2);
  // car center is mean of corners
  const carCx = (carCorners[0].x + carCorners[2].x) / 2;
  const carCy = (carCorners[0].y + carCorners[2].y) / 2;

  const axes = [
    { x: Math.cos(carTheta), y: Math.sin(carTheta) },
    { x: -Math.sin(carTheta), y: Math.cos(carTheta) },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
  ];

  let minOverlap = Infinity;
  let mtvX = 0;
  let mtvY = 0;

  for (const a of axes) {
    const [a0, a1] = projectMinMax(carCorners, a.x, a.y);
    const [b0, b1] = projectMinMax(rectCorners, a.x, a.y);
    const overlap = Math.min(a1, b1) - Math.max(a0, b0);
    if (overlap <= 0) return { hit: false };
    if (overlap < minOverlap) {
      minOverlap = overlap;
      // Direction from rect center to car center along axis
      const d = (carCx - cx) * a.x + (carCy - cy) * a.y;
      const sgn = d >= 0 ? 1 : -1;
      mtvX = a.x * sgn;
      mtvY = a.y * sgn;
    }
  }

  return { hit: true, normal: { x: mtvX, y: mtvY }, penetration: minOverlap };
}

// Returns { x, y, v, hit } — corrected position and zeroed velocity if driving into wall.
// carL = length along heading; carW = width perpendicular.
export function resolveCollisions(carState, carL, carW, walls) {
  let { x, y, v } = carState;
  const theta = carState.theta;
  let hit = false;

  for (const w of walls) {
    const corners = obbCorners(x, y, carL, carW, theta);
    const r = obbVsAabb(corners, theta, w);
    if (!r.hit) continue;
    hit = true;
    // Push back along normal
    x += r.normal.x * r.penetration;
    y += r.normal.y * r.penetration;
    // If driving into the wall, full stop (no slide).
    const headingX = Math.cos(theta);
    const headingY = Math.sin(theta);
    const intoWall = (headingX * -r.normal.x + headingY * -r.normal.y) * v;
    if (intoWall > 0) {
      v = 0;
    }
  }

  return { x, y, v, hit };
}

// Point-in-AABB
export function pointInRect(p, rect) {
  return (
    p.x >= rect.x &&
    p.x <= rect.x + rect.w &&
    p.y >= rect.y &&
    p.y <= rect.y + rect.h
  );
}

// Point inside OBB defined by center, size, rotation.
export function pointInOBB(p, cx, cy, w, h, theta) {
  const c = Math.cos(-theta);
  const s = Math.sin(-theta);
  const dx = p.x - cx;
  const dy = p.y - cy;
  const lx = dx * c - dy * s;
  const ly = dx * s + dy * c;
  return Math.abs(lx) <= w / 2 && Math.abs(ly) <= h / 2;
}
