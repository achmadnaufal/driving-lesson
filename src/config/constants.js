export const PHYSICS = {
  wheelbasePx: 60,                  // fallback only — per-car wheelbase comes from car spec
  maxTireDeg: 30,
  maxWheelDeg: 450,
  wheelRotRateDegPerSec: 600,       // active turn — lock-to-lock ~1.5s
  wheelAutoCenterDegPerSec: 380,    // self-centering when no A/D held
  accelFwd: 120,                    // slower for learning — 0→max in ~2.7s
  accelRev: 80,
  brakeDecel: 320,
  handbrakeDecel: 700,
  rollingFriction: 50,
  maxSpeedFwd: 280,                 // ~34 km/h cosmetic — calmer pace for parking
  maxSpeedRev: 110,
  speedEpsilon: 4,
  steerRatio: 15,
};

export const RENDER = {
  worldGrid: 64,
  cameraLerp: 0.1,
  cameraRotateFactor: 0,
  carBodyL: 78,
  carBodyW: 38,
  speedToKmh: 0.12,
};

export const INPUT = {
  keys: {
    left: 'A',
    right: 'D',
    throttle: 'W',
    brake: 'S',
    handbrake: 'SPACE',
    restart: 'R',
    menu: 'ESC',
  },
};

export const GAME = {
  viewW: 1280,
  viewH: 800,
};
