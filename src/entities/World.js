export class World {
  constructor(config) {
    this.size = config.size;
    this.walls = config.walls ?? [];
    this.decor = config.decor ?? [];
    this.spawn = config.spawn;
  }
}
