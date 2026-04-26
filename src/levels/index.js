import { freeRoam } from './freeRoam.js';
import { straightStop } from './01_straightStop.js';
import { rightTurn } from './02_rightTurn.js';
import { threePointTurn } from './03_threePointTurn.js';
import { perpendicularPark } from './04_perpendicularPark.js';
import { parallelPark } from './05_parallelPark.js';
import { tightParallel } from './06_tightParallel.js';
import { tightReverseBay } from './07_tightReverseBay.js';
import { crowdedLot } from './08_crowdedLot.js';
import { parkAtHome } from './09_parkAtHome.js';

export const LEVELS = [
  freeRoam,
  straightStop,
  rightTurn,
  threePointTurn,
  perpendicularPark,
  parallelPark,
  tightParallel,
  tightReverseBay,
  crowdedLot,
  parkAtHome,
];

export const LEVELS_BY_ID = Object.fromEntries(LEVELS.map((l) => [l.id, l]));
