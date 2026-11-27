import { THEME_PRESETS, DEFAULT_THEME_PRESET } from '../config/theme.js';

function toNumber(value) {
  if (typeof value === 'number') return value;
  return parseInt(String(value).replace('#', ''), 16);
}

function toCss(value) {
  return `#${toNumber(value).toString(16).padStart(6, '0')}`;
}

export class ThemeProvider {
  constructor(overrides = {}) {
    const presetName = overrides.preset || DEFAULT_THEME_PRESET;
    const preset = THEME_PRESETS[presetName] || THEME_PRESETS[DEFAULT_THEME_PRESET];
    this.data = {
      ...preset,
      ...overrides,
      colors: { ...preset.colors, ...(overrides.colors || {}) },
    };
  }

  get name() {
    return this.data.name;
  }

  get tagline() {
    return this.data.tagline;
  }

  color(key) {
    return toNumber(this.data.colors[key] ?? 0x000000);
  }

  css(key) {
    return toCss(this.data.colors[key] ?? 0x000000);
  }

  alpha(key, alpha) {
    return { color: this.color(key), alpha };
  }
}
