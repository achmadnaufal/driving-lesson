import { COLORS, HEX } from '../config/colors.js';
import { GAME } from '../config/constants.js';
import { LEVELS } from '../levels/index.js';
import { getSelectedCar } from '../cars/index.js';

const STORAGE_KEY = 'drivingLesson.progress';

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (_) {
    return {};
  }
}

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    const progress = loadProgress();
    const car = getSelectedCar();

    // Title
    this.add.text(GAME.viewW / 2, 60, 'Driving Lesson', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '38px',
      fontStyle: 'bold',
      color: HEX(COLORS.hudLine),
    }).setOrigin(0.5);

    this.add.text(GAME.viewW / 2, 100,
      'Practice turning, parking, and reverse parking with a real 900° steering wheel.', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '13px',
      color: HEX(COLORS.textMuted),
    }).setOrigin(0.5);

    // Garage button (top-right)
    this.makeGarageButton(GAME.viewW - 24, 36, car);

    // Level grid (4 cols x 3 rows, fits 12 — we have 10)
    const cols = 4;
    const cardW = 280;
    const cardH = 144;
    const gapX = 22;
    const gapY = 18;
    const totalW = cols * cardW + (cols - 1) * gapX;
    const startX = (GAME.viewW - totalW) / 2;
    const startY = 140;

    LEVELS.forEach((lvl, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * (cardW + gapX);
      const y = startY + row * (cardH + gapY);
      this.makeCard(x, y, cardW, cardH, lvl, progress[lvl.id]);
    });

    // Footer hint
    this.add.text(GAME.viewW / 2, GAME.viewH - 24,
      'Click a card or press 1–9 to start. G opens the garage. Esc returns here.', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '12px',
      color: HEX(COLORS.textMuted),
    }).setOrigin(0.5);

    // Number key shortcuts — keycodes 49..57 for 1..9
    const ONE = Phaser.Input.Keyboard.KeyCodes.ONE;
    for (let i = 0; i < Math.min(LEVELS.length, 9); i++) {
      this.input.keyboard.addKey(ONE + i).on('down', () => {
        this.startLevel(LEVELS[i].id);
      });
    }

    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.G).on('down', () => {
      this.scene.start('Garage');
    });
  }

  makeGarageButton(rightX, y, car) {
    const label = `🅖  ${car.brand} ${car.name}`;
    const txt = this.add.text(rightX, y, label, {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: HEX(car.accent),
    }).setOrigin(1, 0.5);

    const padX = 12;
    const padY = 8;
    const w = txt.width + padX * 2;
    const h = txt.height + padY * 2;
    const x = rightX - w;
    const yTop = y - h / 2;

    const g = this.add.graphics();
    const draw = (hover) => {
      g.clear();
      g.fillStyle(COLORS.hudPanel, 0.92);
      g.fillRoundedRect(x, yTop, w, h, 8);
      g.lineStyle(1.5, hover ? COLORS.accent : car.accent, hover ? 1 : 0.6);
      g.strokeRoundedRect(x, yTop, w, h, 8);
    };
    draw(false);
    txt.setDepth(1);

    const hit = this.add.zone(x, yTop, w, h).setOrigin(0).setInteractive({ useHandCursor: true });
    hit.on('pointerover', () => draw(true));
    hit.on('pointerout', () => draw(false));
    hit.on('pointerdown', () => this.scene.start('Garage'));
  }

  makeCard(x, y, w, h, level, progress) {
    const g = this.add.graphics();
    const drawCard = (hover) => {
      g.clear();
      g.fillStyle(COLORS.hudPanel, 0.92);
      g.fillRoundedRect(x, y, w, h, 10);
      g.lineStyle(2, hover ? COLORS.accent : COLORS.hudLine, hover ? 1 : 0.55);
      g.strokeRoundedRect(x, y, w, h, 10);
    };
    drawCard(false);

    this.add.text(x + 14, y + 12, level.name, {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '15px',
      fontStyle: 'bold',
      color: HEX(COLORS.hudLine),
      wordWrap: { width: w - 28 },
    });
    this.add.text(x + 14, y + 50, level.hint ?? '', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '11px',
      color: HEX(COLORS.textMuted),
      wordWrap: { width: w - 28 },
    });

    // Star indicator
    if (progress) {
      const star = progress.clean ? '★ Clean run' : '✓ Passed';
      const color = progress.clean ? HEX(COLORS.warning) : HEX(COLORS.success);
      this.add.text(x + 14, y + h - 22, star, {
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: '11px',
        color,
      });
    }

    // Number tag
    const idx = LEVELS.indexOf(level) + 1;
    this.add.text(x + w - 14, y + 14, `${idx}`, {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '15px',
      color: HEX(COLORS.textMuted),
    }).setOrigin(1, 0);

    const hit = this.add.zone(x, y, w, h).setOrigin(0, 0).setInteractive({ useHandCursor: true });
    hit.on('pointerover', () => drawCard(true));
    hit.on('pointerout', () => drawCard(false));
    hit.on('pointerdown', () => this.startLevel(level.id));
  }

  startLevel(levelId) {
    this.scene.start('Level', { levelId });
  }
}
