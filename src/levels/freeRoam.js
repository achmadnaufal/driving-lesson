// Open lot — no objective, get a feel for the controls.
const W = 2400;
const H = 1600;
const T = 30; // perimeter wall thickness

export const freeRoam = {
  id: 'freeRoam',
  name: 'Free Roam',
  hint: 'Just drive. Get a feel for the wheel and the brake. Press Esc to leave.',
  world: {
    size: { w: W, h: H },
    spawn: { x: 400, y: 800, thetaDeg: 0 },
    walls: [
      { x: 0, y: 0, w: W, h: T },
      { x: 0, y: H - T, w: W, h: T },
      { x: 0, y: 0, w: T, h: H },
      { x: W - T, y: 0, w: T, h: H },
      // A few interior obstacles to circle around
      { x: 900, y: 400, w: 200, h: 80 },
      { x: 1500, y: 900, w: 80, h: 240 },
      { x: 1100, y: 1180, w: 280, h: 60 },
    ],
    decor: [
      { kind: 'text', x: 400, y: 740, text: 'FREE ROAM', size: 28, color: '#8b95a3', alpha: 0.5 },
      { kind: 'arrow', x: 460, y: 800, dirDeg: 0, length: 50 },
    ],
  },
  target: null,
  rules: { wallPenalty: 'bonk' },
};
