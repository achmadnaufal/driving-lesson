import { RENDER, PHYSICS } from '../config/constants.js';
import { integrate } from '../physics/bicycle.js';
import { obbCorners, resolveCollisions } from '../physics/collision.js';
import { toRad } from '../util/math.js';

export class Car {
  constructor(spawn, spec) {
    this.spec = spec ?? null;
    this.bodyL = spec?.bodyL ?? RENDER.carBodyL;
    this.bodyW = spec?.bodyW ?? RENDER.carBodyW;
    this.wheelbase = spec?.wheelbase ?? PHYSICS.wheelbasePx;
    this.frontOverhang = spec?.frontOverhang ?? (this.bodyL - this.wheelbase) / 2;
    this.accent = spec?.accent ?? 0x6cf0ff;
    this.roofRatio = spec?.roofRatio ?? 0.55;
    this.spawn = spawn;
    this.bonks = 0;
    this.reset(spawn);
  }

  reset(spawn = this.spawn) {
    this.x = spawn.x;
    this.y = spawn.y;
    this.theta = toRad(spawn.thetaDeg ?? 0);
    this.v = 0;
    this.bonks = 0;
  }

  step(dt, input, walls) {
    const next = integrate(
      { x: this.x, y: this.y, theta: this.theta, v: this.v },
      input,
      dt,
      { wheelbasePx: this.wheelbase },
    );
    this.x = next.x;
    this.y = next.y;
    this.theta = next.theta;
    this.v = next.v;

    const before = this.v;
    const r = resolveCollisions(this, this.bodyL, this.bodyW, walls);
    this.x = r.x;
    this.y = r.y;
    if (r.hit && Math.abs(before) > 1) {
      this.bonks += 1;
    }
    this.v = r.v;

    return r.hit;
  }

  get gear() {
    if (this.v > 1) return 'D';
    if (this.v < -1) return 'R';
    return 'N';
  }

  getOBB() {
    return obbCorners(this.x, this.y, this.bodyL, this.bodyW, this.theta);
  }
}
