export class BadgeSystem {
  static award(state, badge) {
    if (!badge || !badge.id) return null;
    if (state.badges.some((existing) => existing.id === badge.id)) return null;
    const awarded = { id: badge.id, name: badge.name, level: badge.level ?? null };
    state.badges.push(awarded);
    return awarded;
  }

  static has(state, badgeId) {
    return state.badges.some((badge) => badge.id === badgeId);
  }

  static ofLevel(state, levelId) {
    return state.badges.filter((badge) => badge.level === levelId);
  }
}
