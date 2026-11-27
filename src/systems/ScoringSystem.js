import { BONUSES } from '../data/bonuses.js';

export const DEFAULT_MISSION_POINTS = 50;
export const HINT_PENALTY = 10;
export const MIN_MISSION_POINTS = 10;

export class ScoringSystem {
  static missionPoints(mission, hintsUsed = 0) {
    const base = Number.isFinite(mission?.points) ? mission.points : DEFAULT_MISSION_POINTS;
    const penalty = Math.max(0, hintsUsed) * HINT_PENALTY;
    return Math.max(MIN_MISSION_POINTS, base - penalty);
  }

  static missionBonuses(mission, { seconds = Infinity, failedChecks = 0, crossings = 0, wires = 0, untangled = false, catTaps = 0 } = {}) {
    const rules = {
      tidy: () => mission?.kind === 'circuit' && wires > 0 && crossings === 0 && !untangled,
      fast: (bonus) => seconds <= bonus.seconds,
      'first-try': () => failedChecks === 0,
      'cat-cuddles': (bonus) => catTaps >= bonus.taps,
    };
    return BONUSES.filter((bonus) => rules[bonus.id]?.(bonus));
  }

  static bonusPoints(bonuses = []) {
    return bonuses.reduce((sum, bonus) => sum + bonus.points, 0);
  }
}
