import { LEVELS } from '../data/levels/index.js';
import { SAVE_VERSION } from '../config/gameConfig.js';
import { EventBus } from './EventBus.js';
import { BadgeSystem } from '../systems/BadgeSystem.js';

function clone(value) {
  return typeof structuredClone === 'function'
    ? structuredClone(value)
    : JSON.parse(JSON.stringify(value));
}

function initialState() {
  return {
    version: SAVE_VERSION,
    voltPoints: 0,
    completed: {},
    missionPoints: {},
    badges: [],
    hints: 0,
  };
}

export class StateManager {
  constructor({ save }) {
    this.save = save;
    this.bus = new EventBus();
    const stored = save?.read?.();
    this.state = Object.assign(clone(initialState()), stored || {});
  }

  on(event, handler) {
    return this.bus.on(event, handler);
  }

  get points() {
    return this.state.voltPoints;
  }

  get badges() {
    return this.state.badges;
  }

  levelById(levelId) {
    return LEVELS.find((level) => level.id === levelId) || null;
  }

  levels() {
    return LEVELS;
  }

  missionKey(levelId, index) {
    return `${levelId}:${index}`;
  }

  isMissionCompleted(levelId, index) {
    return Boolean(this.state.completed[this.missionKey(levelId, index)]);
  }

  isMissionUnlocked(levelId, index) {
    if (index <= 0) return true;
    if (this.isMissionCompleted(levelId, index)) return true;
    return this.isMissionCompleted(levelId, index - 1);
  }

  completedCount(levelId) {
    const level = this.levelById(levelId);
    if (!level) return 0;
    return level.missions.filter((_, index) => this.isMissionCompleted(levelId, index)).length;
  }

  isLevelComplete(levelId) {
    const level = this.levelById(levelId);
    if (!level || !level.missions.length) return false;
    return level.missions.every((_, index) => this.isMissionCompleted(levelId, index));
  }

  isLevelUnlocked(levelId) {
    const index = LEVELS.findIndex((level) => level.id === levelId);
    if (index < 0) return false;
    const level = LEVELS[index];
    if (!level.playable) return false;
    if (index === 0) return true;
    const previous = LEVELS[index - 1];
    return previous.playable && this.isLevelComplete(previous.id);
  }

  levelPoints(levelId) {
    const level = this.levelById(levelId);
    if (!level) return 0;
    return level.missions.reduce((total, mission, index) => {
      if (!this.isMissionCompleted(levelId, index)) return total;
      const key = this.missionKey(levelId, index);
      const recorded = this.state.missionPoints?.[key];
      return total + (Number.isFinite(recorded) ? recorded : mission.points || 0);
    }, 0);
  }

  completeMission(levelId, index, { points, badge } = {}) {
    const key = this.missionKey(levelId, index);
    const alreadyDone = Boolean(this.state.completed[key]);
    let awardedPoints = 0;
    let awardedBadge = null;

    if (!alreadyDone) {
      this.state.completed[key] = true;
      awardedPoints = Number.isFinite(points) ? points : 0;
      this.state.missionPoints[key] = awardedPoints;
      this.state.voltPoints += awardedPoints;
      const badgeWithLevel = badge ? { ...badge, level: levelId } : null;
      awardedBadge = BadgeSystem.award(this.state, badgeWithLevel);
    }

    this.persist();
    const levelCompleted = this.isLevelComplete(levelId);
    const payload = {
      levelId,
      index,
      awarded: !alreadyDone,
      points: awardedPoints,
      badge: awardedBadge,
      levelCompleted,
      totalPoints: this.state.voltPoints,
    };
    this.bus.emit('mission:completed', payload);
    this.bus.emit('state:changed', this.state);
    if (levelCompleted) this.bus.emit('level:completed', { levelId, totalPoints: this.state.voltPoints });
    return payload;
  }

  registerHint() {
    this.state.hints += 1;
    this.persist();
  }

  resetProgress() {
    this.state = clone(initialState());
    this.persist();
    this.bus.emit('state:changed', this.state);
  }

  persist() {
    this.save?.write?.(this.state);
  }
}
