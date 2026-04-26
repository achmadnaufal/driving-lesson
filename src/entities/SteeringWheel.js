import { PHYSICS } from '../config/constants.js';
import { clamp, sign, toRad } from '../util/math.js';

export class SteeringWheel {
  constructor() {
    this.angleDeg = 0;
    this.maxDeg = PHYSICS.maxWheelDeg;
    this.rateDegPerSec = PHYSICS.wheelRotRateDegPerSec;
    this.autoCenterDegPerSec = PHYSICS.wheelAutoCenterDegPerSec;
  }

  reset() {
    this.angleDeg = 0;
  }

  step(dt, input) {
    const left = !!input.left;
    const right = !!input.right;
    if (left && !right) {
      this.angleDeg = clamp(
        this.angleDeg - this.rateDegPerSec * dt,
        -this.maxDeg,
        this.maxDeg,
      );
    } else if (right && !left) {
      this.angleDeg = clamp(
        this.angleDeg + this.rateDegPerSec * dt,
        -this.maxDeg,
        this.maxDeg,
      );
    } else {
      // Both keys or neither — auto-center toward 0
      const decay = this.autoCenterDegPerSec * dt;
      if (Math.abs(this.angleDeg) <= decay) {
        this.angleDeg = 0;
      } else {
        this.angleDeg -= sign(this.angleDeg) * decay;
      }
    }
  }

  tireDeg() {
    return clamp(this.angleDeg / PHYSICS.steerRatio, -PHYSICS.maxTireDeg, PHYSICS.maxTireDeg);
  }

  tireRad() {
    return toRad(this.tireDeg());
  }
}
