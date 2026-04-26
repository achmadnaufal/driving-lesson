import { COLORS, HEX } from '../config/colors.js';
import { GAME } from '../config/constants.js';
import { CARS, getSelectedCarId, setSelectedCar } from '../cars/index.js';
import { drawCar } from '../render/carRenderer.js';

export class GarageScene extends Phaser.Scene {
  constructor() {
    super('Garage');
  }

  create() {
    this.add.text(GAME.viewW / 2, 56, 'Garage', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '38px',
      fontStyle: 'bold',
      color: HEX(COLORS.hudLine),
    }).setOrigin(0.5);

    this.add.text(GAME.viewW / 2, 96,
      'Pick the car you want to drive. Smaller cars turn tighter and fit narrow bays.', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '13px',
      color: HEX(COLORS.textMuted),
    }).setOrigin(0.5);

    const cols = 3;
    const cardW = 360;
    const cardH = 220;
    const gapX = 24;
    const gapY = 20;
    const totalW = cols * cardW + (cols - 1) * gapX;
    const startX = (GAME.viewW - totalW) / 2;
    const startY = 140;

    this.selectedId = getSelectedCarId();

    this.cardRedraws = [];
    CARS.forEach((spec, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * (cardW + gapX);
      const y = startY + row * (cardH + gapY);
      this.makeCard(x, y, cardW, cardH, spec);
    });

    // Back button
    const back = this.add.text(GAME.viewW / 2, GAME.viewH - 36, '← Back to menu (Esc)', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '14px',
      color: HEX(COLORS.accent),
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    back.on('pointerdown', () => this.scene.start('Menu'));

    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC).on('down', () => {
      this.scene.start('Menu');
    });
  }

  makeCard(x, y, w, h, spec) {
    const border = this.add.graphics();
    const draw = (hover) => {
      border.clear();
      const isSelected = this.selectedId === spec.id;
      const strokeColor = isSelected ? COLORS.success : (hover ? spec.accent : COLORS.hudLine);
      const strokeAlpha = isSelected ? 1 : (hover ? 0.95 : 0.55);
      const strokeWidth = isSelected ? 3 : (hover ? 2.5 : 1.5);
      border.fillStyle(COLORS.hudPanel, 0.92);
      border.fillRoundedRect(x, y, w, h, 10);
      border.lineStyle(strokeWidth, strokeColor, strokeAlpha);
      border.strokeRoundedRect(x, y, w, h, 10);
    };
    draw(false);
    this.cardRedraws.push(() => draw(false));

    // Header: brand · name
    this.add.text(x + 18, y + 18, `${spec.brand}`, {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '12px',
      color: HEX(COLORS.textMuted),
    });
    this.add.text(x + 18, y + 32, `${spec.name}`, {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '24px',
      fontStyle: 'bold',
      color: HEX(COLORS.hudLine),
    });
    this.add.text(x + 18, y + 64, `${spec.type}`, {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '12px',
      color: HEX(spec.accent),
    });

    // Car preview (line art) — drawn into a graphics object positioned at card center-bottom-ish
    const previewG = this.add.graphics();
    const stub = {
      x: x + w / 2,
      y: y + h / 2 + 10,
      theta: 0,
      bodyL: spec.bodyL,
      bodyW: spec.bodyW,
      accent: spec.accent,
      roofRatio: spec.roofRatio,
    };
    drawCar(previewG, stub, 0, false);

    // Stats (bottom)
    this.add.text(x + 18, y + h - 56,
      `Length  ${spec.lengthM.toFixed(2)} m   ·   Width  ${spec.widthM.toFixed(2)} m`, {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '11px',
      color: HEX(COLORS.textMuted),
    });
    this.add.text(x + 18, y + h - 40,
      `Wheelbase  ${spec.wheelbaseM.toFixed(2)} m`, {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '11px',
      color: HEX(COLORS.textMuted),
    });
    this.add.text(x + 18, y + h - 22, spec.note, {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '11px',
      color: HEX(COLORS.accent),
    });

    // Selected badge
    if (this.selectedId === spec.id) {
      this.add.text(x + w - 18, y + 22, 'SELECTED', {
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: HEX(COLORS.success),
      }).setOrigin(1, 0);
    }

    const hit = this.add.zone(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true });
    hit.on('pointerover', () => draw(true));
    hit.on('pointerout', () => draw(false));
    hit.on('pointerdown', () => {
      setSelectedCar(spec.id);
      // Visually flash and refresh
      this.scene.restart();
    });
  }
}
