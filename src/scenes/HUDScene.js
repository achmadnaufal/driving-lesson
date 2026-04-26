import { COLORS, HEX } from '../config/colors.js';
import { GAME, RENDER } from '../config/constants.js';
import {
  buildHud, drawPanels, drawWheelWidget, drawSpeedometer,
  drawDwell, flashHit, fmtTime,
} from '../render/hudRenderer.js';

export class HUDScene extends Phaser.Scene {
  constructor() {
    super('HUD');
  }

  init(data) {
    this.levelScene = data.levelScene;
  }

  create() {
    this.hud = buildHud(this);
    drawPanels(this.hud.panels);

    this.overlay = null;

    const ev = this.levelScene.events;
    ev.on('hud-frame', this.onFrame, this);
    ev.on('hud-bonk', this.onBonk, this);
    ev.on('hud-passed', this.onPassed, this);
    ev.on('hud-reset', this.onReset, this);

    // Pull initial config directly (events may not be subscribed in time for an init emit)
    this.applyInit(this.levelScene.cfg, this.levelScene.carSpec);

    this.events.once('shutdown', () => {
      ev.off('hud-frame', this.onFrame, this);
      ev.off('hud-bonk', this.onBonk, this);
      ev.off('hud-passed', this.onPassed, this);
      ev.off('hud-reset', this.onReset, this);
    });
  }

  applyInit(cfg, carSpec) {
    if (!cfg) return;
    const carLabel = carSpec ? `\n— ${carSpec.brand} ${carSpec.name}` : '';
    this.hud.objectiveBody.setText((cfg.hint ?? cfg.name ?? '') + carLabel);
  }

  onFrame(s) {
    const wheelDeg = Math.round(s.wheelDeg);
    const tireDeg = Math.round(s.tireDeg * 10) / 10;
    const speedKmh = Math.abs(Math.round(s.speed * RENDER.speedToKmh));
    const sign = s.speed < -1 ? '-' : '';

    this.hud.wheelVal.setText(`${wheelDeg}°`);
    this.hud.tireVal.setText(`${tireDeg.toFixed(1)}°`);
    this.hud.speedVal.setText(`${sign}${speedKmh} km/h`);
    this.hud.gearVal.setText(s.gear);
    this.hud.gearVal.setColor(
      s.gear === 'D' ? HEX(COLORS.success) :
      s.gear === 'R' ? HEX(COLORS.warning) :
      HEX(COLORS.accent)
    );
    this.hud.bonkVal.setText(`${s.bonks}`);
    this.hud.bonkVal.setColor(s.bonks > 0 ? HEX(COLORS.danger) : HEX(COLORS.hudLine));
    this.hud.timeVal.setText(fmtTime(s.elapsedMs));

    drawWheelWidget(this.hud.wheelG, s.wheelDeg);
    drawSpeedometer(this.hud.speedG, s.speed);
    drawDwell(this.hud.dwellG, s.dwellMs, s.requiredDwellMs, s.status);
  }

  onBonk() {
    flashHit(this, this.hud.flashG);
  }

  onReset() {
    this.removeOverlay();
  }

  onPassed({ clean, bonks, ms }) {
    this.showOverlay(clean ? 'Clean Run!' : 'Passed', `bonks: ${bonks} · time: ${fmtTime(ms)}`);
  }

  showOverlay(title, subtitle) {
    this.removeOverlay();
    const w = 460;
    const h = 220;
    const x = (GAME.viewW - w) / 2;
    const y = (GAME.viewH - h) / 2;

    const dim = this.add.graphics().setDepth(30);
    dim.fillStyle(0x000000, 0.55);
    dim.fillRect(0, 0, GAME.viewW, GAME.viewH);

    const panel = this.add.graphics().setDepth(31);
    panel.fillStyle(COLORS.hudPanel, 0.95);
    panel.fillRoundedRect(x, y, w, h, 12);
    panel.lineStyle(2, COLORS.success, 0.95);
    panel.strokeRoundedRect(x, y, w, h, 12);

    const t1 = this.add.text(GAME.viewW / 2, y + 56, title, {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '34px',
      fontStyle: 'bold',
      color: HEX(COLORS.success),
    }).setOrigin(0.5).setDepth(32);

    const t2 = this.add.text(GAME.viewW / 2, y + 100, subtitle, {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '14px',
      color: HEX(COLORS.textMuted),
    }).setOrigin(0.5).setDepth(32);

    const btn = (bx, label, action, color) => {
      const bw = 130;
      const bh = 40;
      const g = this.add.graphics().setDepth(32);
      const draw = (hover) => {
        g.clear();
        g.fillStyle(hover ? color : COLORS.hudPanel, hover ? 0.4 : 0.85);
        g.fillRoundedRect(bx, y + h - 64, bw, bh, 8);
        g.lineStyle(1.5, color, 0.95);
        g.strokeRoundedRect(bx, y + h - 64, bw, bh, 8);
      };
      draw(false);
      const txt = this.add.text(bx + bw / 2, y + h - 64 + bh / 2, label, {
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: HEX(COLORS.hudLine),
      }).setOrigin(0.5).setDepth(33);
      const z = this.add.zone(bx, y + h - 64, bw, bh).setOrigin(0).setInteractive({ useHandCursor: true }).setDepth(33);
      z.on('pointerover', () => draw(true));
      z.on('pointerout', () => draw(false));
      z.on('pointerdown', action);
      return [g, txt, z];
    };

    const left = btn(x + 28, 'Retry', () => {
      this.removeOverlay();
      this.levelScene.resetLevel();
    }, COLORS.accent);

    const right = btn(x + w - 28 - 130, 'Menu', () => {
      this.scene.stop('HUD');
      this.scene.stop('Level');
      this.scene.start('Menu');
    }, COLORS.success);

    this.overlay = [dim, panel, t1, t2, ...left, ...right];
  }

  removeOverlay() {
    if (!this.overlay) return;
    for (const g of this.overlay) g.destroy();
    this.overlay = null;
  }
}
