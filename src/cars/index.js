import { CARS } from './specs.js';

export { CARS };

export const CARS_BY_ID = Object.fromEntries(CARS.map((c) => [c.id, c]));

const STORAGE_KEY = 'drivingLesson.car';
const DEFAULT_ID = 'ignis';

export function getSelectedCarId() {
  try {
    const id = localStorage.getItem(STORAGE_KEY);
    if (id && CARS_BY_ID[id]) return id;
  } catch (_) { /* ignore */ }
  return DEFAULT_ID;
}

export function getSelectedCar() {
  return CARS_BY_ID[getSelectedCarId()];
}

export function setSelectedCar(id) {
  if (!CARS_BY_ID[id]) return;
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch (_) { /* ignore */ }
}
