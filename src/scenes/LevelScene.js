import { COLORS } from '../config/colors.js';
import { GAME, RENDER } from '../config/constants.js';
import { Car } from '../entities/Car.js';
import { SteeringWheel } from '../entities/SteeringWheel.js';
import { World } from '../entities/World.js';
import { createControls } from '../input/controls.js';
import { LEVELS_BY_ID } from '../levels/index.js';
import { CARS_BY_ID, getSelectedCar } from '../cars/index.js';
import { drawCar, maybeAppendSkid } from '../render/carRenderer.js';
import { drawWorld, drawTarget } from '../render/worldRenderer.js';
import { pointInRect } from '../physics/collision.js';
import { angleDelta, toRad } from '../util/math.js';

const STORAGE_KEY = 'drivingLesson.progress';

function saveProgress(levelId, payload) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const all = raw ? JSON.parse(raw) : {};
    const prev = all[levelId] ?? {};
    all[levelId] = { ...prev, ...payload };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch (_) { /* ignore */ }
}

export class LevelScene extends Phaser.Scene {
  constructor() {
    super('Level');
  }

  init(data) {
    this.levelId = data.levelId;
    this.carId = data.carId ?? null;
  }

  create() {
    const cfg = LEVELS_BY_ID[this.levelId];
    if (!cfg) {
      this.scene.start('Menu');
      return;
    }
    const carSpec = (this.carId && CARS_BY_ID[this.carId]) ? CARS_BY_ID[this.carId] : getSelectedCar();
    this.carSpec = carSpec;
    this.cfg = cfg;
    this.world = new World(cfg.world);
    this.car = new Car(cfg.world.spawn, carSpec);
    this.wheel = new SteeringWheel();
    this.controls = createControls(this);

    this.dwellMs = 0;
    this.elapsedMs = 0;
    this.status = 'driving';
    this.passed = false;
    this.failed = false;

    // Render layers (z-order)
    this.background = this.add.graphics().setDepth(0);
    this.decor = this.add.graphics().setDepth(1);
    this.skidLayer = this.add.graphics().setDepth(2);
    this.targetG = this.add.graphics().setDepth(3);
    this.walls = this.add.graphics().setDepth(4);
    this.carG = this.add.graphics().setDepth(5);

    drawWorld(this, this.world, {
      background: this.background,
      walls: this.walls,
      decor: this.decor,
    });

    // Camera
    this.cameras.main.setBounds(0, 0, this.world.size.w, this.world.size.h);
    this.followZone = this.add.zone(this.car.x, this.car.y, 1, 1);
    this.cameras.main.startFollow(this.followZone, true, RENDER.cameraLerp, RENDER.cameraLerp);
    this.cameras.main.setBackgroundColor('#0e1116');
    if (cfg.cameraZoom) {
      this.cameras.main.setZoom(cfg.cameraZoom);
    }

    // HUD scene runs in parallel, gets a reference to us
    this.scene.launch('HUD', { levelScene: this });
    this.scene.bringToTop('HUD');

    // Lifecycle
    this.events.once('shutdown', () => {
      if (this.scene.isActive('HUD')) this.scene.stop('HUD');
    });
  }

  update(_time, dtMs) {
    if (!this.cfg) return;
    const dt = Math.min(dtMs / 1000, 1 / 30);

    const input = this.controls.poll();

    if (input.menu) {
      this.scene.stop('HUD');
      this.scene.start('Menu');
      return;
    }
    if (input.restart) {
      this.resetLevel();
      return;
    }

    // Don't accept driving input after pass — keep car frozen, let HUD overlay handle nav
    const drivingInput = this.passed
      ? { left: false, right: false, throttle: false, brake: true, handbrake: true, tireRad: 0 }
      : { ...input, tireRad: 0 };

    if (!this.passed) {
      this.wheel.step(dt, input);
    }
    drivingInput.tireRad = this.wheel.tireRad();

    const prevBonks = this.car.bonks;
    this.car.step(dt, drivingInput, this.world.walls);
    if (this.car.bonks > prevBonks) {
      this.cameras.main.shake(120, 0.005);
      this.events.emit('hud-bonk');
    }

    if (!this.passed) {
      this.elapsedMs += dtMs;
      this.status = this.evalCompletion(dt);
      if (this.status === 'passed') {
        this.passed = true;
        const clean = this.car.bonks === 0;
        saveProgress(this.levelId, { passed: true, clean: clean, bestMs: this.elapsedMs });
        this.events.emit('hud-passed', { clean, bonks: this.car.bonks, ms: this.elapsedMs });
      }
    }

    // Render
    this.followZone.setPosition(this.car.x, this.car.y);
    drawTarget(this.targetG, this.cfg.target, this.status);
    drawCar(this.carG, this.car, this.wheel.tireDeg(), input.brake || input.handbrake);
    maybeAppendSkid(this.skidLayer, this.car, this.wheel.tireDeg());

    this.events.emit('hud-frame', {
      speed: this.car.v,
      gear: this.car.gear,
      wheelDeg: this.wheel.angleDeg,
      tireDeg: this.wheel.tireDeg(),
      objective: this.cfg.hint ?? '',
      status: this.status,
      dwellMs: this.dwellMs,
      requiredDwellMs: this.cfg.target?.requiredDwellMs ?? 0,
      bonks: this.car.bonks,
      elapsedMs: this.elapsedMs,
      handbrake: input.handbrake,
    });
  }

  resetLevel() {
    this.car.reset();
    this.wheel.reset();
    this.skidLayer.clear();
    this.dwellMs = 0;
    this.elapsedMs = 0;
    this.status = 'driving';
    this.passed = false;
    this.failed = false;
    this.events.emit('hud-reset');
  }

  evalCompletion(dt) {
    const target = this.cfg.target;
    if (!target) return 'driving';

    // Center of car inside axis-aligned target rect.
    const centerInside = pointInRect({ x: this.car.x, y: this.car.y }, target);

    let cornersInside = true;
    if (target.requireAllCornersInside) {
      const corners = this.car.getOBB();
      for (const c of corners) {
        if (!pointInRect(c, target)) {
          cornersInside = false;
          break;
        }
      }
    }

    let headingOK = true;
    if (target.thetaDeg != null && target.headingToleranceDeg != null) {
      const tTheta = toRad(target.thetaDeg);
      let delta = Math.abs(angleDelta(this.car.theta, tTheta));
      if (target.headingDirAgnostic) {
        delta = Math.min(delta, Math.abs(angleDelta(this.car.theta, tTheta + Math.PI)));
      }
      headingOK = delta <= toRad(target.headingToleranceDeg);
    }

    const stopped = Math.abs(this.car.v) <= (target.speedTolerance ?? 8);

    if (centerInside && cornersInside && headingOK && stopped) {
      this.dwellMs += dt * 1000;
      if (this.dwellMs >= (target.requiredDwellMs ?? 800)) return 'passed';
      return 'inZone';
    } else {
      this.dwellMs = 0;
      return 'driving';
    }
  }
}
