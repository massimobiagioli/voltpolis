export const DEFAULT_THEME_PRESET = 'default';

const baseColors = {
  background: 0x0b1020,
  backgroundAlt: 0x101a33,
  panel: 0x16203a,
  panelAlt: 0x1f2c4f,
  primary: 0x39e6a8,
  primaryDark: 0x1c8f6a,
  accent: 0xf5c542,
  danger: 0xff5f6d,
  info: 0x4fc3f7,
  text: 0xeaf2ff,
  textDim: 0x9fb0d0,
  wire: 0x8fa3c8,
  violet: 0xba68c8,
  orange: 0xffb74d,
  grey: 0x90a4ae,
  green: 0x81c784,
  red: 0xef5350,
  blue: 0x42a5f5,
};

export const THEME_PRESETS = {
  default: {
    name: 'VOLTPOLIS',
    tagline: 'Impara l’elettronica giocando',
    colors: { ...baseColors },
  },
  scuola: {
    name: 'VOLTPOLIS LAB',
    tagline: 'Laboratorio STEM per la classe',
    colors: {
      ...baseColors,
      background: 0x0d1b2a,
      backgroundAlt: 0x123047,
      panel: 0x17384f,
      panelAlt: 0x1f4a66,
      primary: 0x45c8ff,
      primaryDark: 0x1f7ba6,
      accent: 0xffd166,
    },
  },
  arcade: {
    name: 'VOLTPOLIS ARCADE',
    tagline: 'Circuito, scintilla, vittoria',
    colors: {
      ...baseColors,
      background: 0x1a0b1e,
      backgroundAlt: 0x2a1030,
      panel: 0x331543,
      panelAlt: 0x45205a,
      primary: 0xff5fd0,
      primaryDark: 0xa12a83,
      accent: 0x7bffb0,
    },
  },
};
