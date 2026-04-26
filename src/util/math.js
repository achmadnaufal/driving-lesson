export const TAU = Math.PI * 2;

export function clamp(v, lo, hi) {
  if (v < lo) return lo;
  if (v > hi) return hi;
  return v;
}

export function toRad(deg) {
  return (deg * Math.PI) / 180;
}

export function toDeg(rad) {
  return (rad * 180) / Math.PI;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function sign(v) {
  return v > 0 ? 1 : v < 0 ? -1 : 0;
}

export function approxZero(v, eps = 1e-6) {
  return Math.abs(v) < eps;
}

// shortest signed delta from a to b in radians, in (-PI, PI]
export function angleDelta(a, b) {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d <= -Math.PI) d += TAU;
  return d;
}

// normalize to (-PI, PI]
export function normalizeAnglePi(a) {
  let r = a % TAU;
  if (r > Math.PI) r -= TAU;
  if (r <= -Math.PI) r += TAU;
  return r;
}

export function dot(ax, ay, bx, by) {
  return ax * bx + ay * by;
}

export function len(x, y) {
  return Math.hypot(x, y);
}

export function rotatePoint(x, y, cosT, sinT) {
  return { x: x * cosT - y * sinT, y: x * sinT + y * cosT };
}
