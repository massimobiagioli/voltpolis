import { level1 } from './level1.js';
import { level2, level3, level4, level5 } from './level2to5.js';

export const LEVELS = [level1, level2, level3, level4, level5];

export function levelById(levelId) {
  return LEVELS.find((level) => level.id === levelId) || null;
}
