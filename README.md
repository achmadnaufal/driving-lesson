# Driving Lesson

A 2D top-down browser game to practice the basics of driving — turning, parking, reverse parking, parallel parking, three-point turn — with a realistic 900° steering wheel.

Built with [Phaser 3](https://phaser.io/) and vanilla ES modules. No build step.

## Run

ES modules require a real HTTP server (cannot open `index.html` from `file://`).

```bash
cd driving-lesson
python3 -m http.server 5173
# then open http://localhost:5173
```

## Controls

| Key      | Action                                                |
| -------- | ----------------------------------------------------- |
| `W`      | Accelerate forward                                    |
| `S`      | Brake while moving forward; reverse from a stop       |
| `A`      | Rotate steering wheel left (hold to keep turning)     |
| `D`      | Rotate steering wheel right (hold to keep turning)    |
| `Space`  | Handbrake                                             |
| `R`      | Restart the current level                             |
| `Esc`    | Back to menu                                          |

The steering wheel turns up to **±450°** (900° total, like a real car). It does **not** auto-return — you have to turn it back yourself with the opposite key. Tire angle = wheel angle ÷ 15 (max ±30°).

## Levels

1. **Free Roam** — open lot to get a feel for the controls.
2. **Straight & Stop** — drive forward, stop inside the box.
3. **Right Turn** — approach a junction and turn right into the bay.
4. **Three-Point Turn** — reverse the car's direction in a narrow road.
5. **Perpendicular Park** — reverse into a marked bay.
6. **Parallel Park** — slot in between two parked cars.

A level is **passed** when the car is inside the target zone, heading within tolerance, fully stopped, and held there for ~0.8 seconds. Bumping a wall counts as a "bonk" — the car stops dead but the level continues. A clean run (0 bonks) earns a star, saved in `localStorage`.

## Project layout

```
src/
  main.js                 Phaser config + scene registration
  config/                 Tuning constants and color palette
  scenes/                 Boot, Menu, Level, HUD
  entities/               Car, SteeringWheel, World
  physics/                Bicycle model + SAT collision
  render/                 Line-art Graphics drawing
  input/                  Keyboard polling
  levels/                 Level configs
  util/                   Math helpers, debug overlay
```
