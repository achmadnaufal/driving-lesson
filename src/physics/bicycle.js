import { PHYSICS } from '../config/constants.js';
import { clamp, sign } from '../util/math.js';

// Pure: returns a NEW state object. Does not mutate inputs.
// state: { x, y, theta, v }
// input: { throttle, brake, handbrake, tireRad }
// dt: seconds
// params: { wheelbasePx }  (per-car)
export function integrate(state, input, dt, params) {
  const { throttle, brake, handbrake, tireRad } = input;
  const wheelbase = params?.wheelbasePx ?? PHYSICS.wheelbasePx;

  let v = state.v;

  // Longitudinal forces
  if (handbrake) {
    const decel = PHYSICS.handbrakeDecel * dt;
    if (Math.abs(v) <= decel) v = 0;
    else v -= sign(v) * decel;
  } else if (throttle) {
    v += PHYSICS.accelFwd * dt;
  } else if (brake) {
    if (v > 0) {
      // brake while moving forward
      const decel = PHYSICS.brakeDecel * dt;
      v = Math.max(0, v - decel);
    } else {
      // accelerate in reverse
      v -= PHYSICS.accelRev * dt;
    }
  }

  // Rolling friction (always opposes motion)
  if (!throttle && !brake && !handbrake && v !== 0) {
    const friction = PHYSICS.rollingFriction * dt;
    if (Math.abs(v) <= friction) {
      v = 0;
    } else {
      v -= sign(v) * friction;
    }
  }

  // Snap to zero below epsilon if no input
  if (!throttle && !brake && Math.abs(v) < PHYSICS.speedEpsilon) {
    v = 0;
  }

  // Clamp speeds
  v = clamp(v, -PHYSICS.maxSpeedRev, PHYSICS.maxSpeedFwd);

  // Pose update — Ackermann bicycle
  let theta = state.theta;
  let x = state.x;
  let y = state.y;

  if (v !== 0) {
    const dTheta = (v / wheelbase) * Math.tan(tireRad) * dt;
    theta = state.theta + dTheta;
    // integrate position with the average heading for slightly better arc fidelity
    const midTheta = state.theta + dTheta * 0.5;
    x = state.x + v * Math.cos(midTheta) * dt;
    y = state.y + v * Math.sin(midTheta) * dt;
  }

  return { x, y, theta, v };
}
