export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const STORAGE_NAMESPACE = 'voltpolis';
export const LOGO_TEXTURE = 'brand-logo';
export const LOGO_PATH = 'assets/logo.png';
export const SAVE_VERSION = 1;

export const SCENES = {
  BOOT: 'Boot',
  MENU: 'Menu',
  LEVEL_SELECT: 'LevelSelect',
  LEVEL_INTRO: 'LevelIntro',
  MISSION_SELECT: 'MissionSelect',
  MISSION: 'Mission',
  RECAP: 'Recap',
  HIGH_SCORE: 'HighScore',
};

export const COMPONENT_SCALE = 0.6;
export const COMPONENT_TEXT_BOOST = 1.35;
export const TOUCH_TARGET = 44;
export const TERMINAL_TARGET = 68;
export const SNAP_DISTANCE = 60;

export const MISSION_LAYOUT = {
  board: { x: 40, y: 200, width: 1200, height: 372 },
  controlsY: 606,
  tray: { x: 40, y: 640, width: 1200, height: 72 },
};

export const DEPTH = {
  characters: 3,
  board: 4,
  boardHint: 5,
  lince: 6,
  props: 7,
  boardTab: 7,
  boardTabLabel: 8,
  repair: 10,
  wireHint: 11,
  wires: 12,
  crossings: 13,
  repairCables: 15,
  components: 20,
  targets: 24,
  preview: 25,
  flow: 26,
  sparks: 27,
  tray: 30,
  trayItems: 31,
  blastSmoke: 35,
  blastDebris: 36,
  blastSparks: 38,
  blastFlash: 39,
  blastText: 40,
  dragging: 40,
  hud: 40,
  hudPill: 45,
  tutorialOverlay: 45,
  hudContent: 50,
  controls: 60,
  speech: 1200,
  tutorialPanel: 1300,
  tutorialControls: 1301,
  toast: 2200,
  floatText: 2300,
  tooltip: 2400,
  panel: 2500,
  confetti: 2550,
  reward: 2600,
  dialogue: 3000,
};

export const FULL_TURN = 360;

export const SCRIM = { color: 0x000000, alpha: 0.55 };

export const FONT_BODY = 'Verdana, Geneva, sans-serif';
export const FONT_TITLE = 'Trebuchet MS, Verdana, sans-serif';
