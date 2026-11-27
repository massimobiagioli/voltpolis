import { GAME_WIDTH, GAME_HEIGHT } from './config/gameConfig.js';
import { theme } from './core/services.js';
import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { LevelSelectScene } from './scenes/LevelSelectScene.js';
import { LevelIntroScene } from './scenes/LevelIntroScene.js';
import { MissionSelectScene } from './scenes/MissionSelectScene.js';
import { MissionScene } from './scenes/MissionScene.js';
import { RecapScene } from './scenes/RecapScene.js';
import { HighScoreScene } from './scenes/HighScoreScene.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: theme.css('background'),
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  render: {
    antialias: true,
  },
  audio: {
    noAudio: true,
  },
  disableContextMenu: true,
  input: {
    activePointers: 2,
  },
  scene: [
    BootScene,
    MenuScene,
    LevelSelectScene,
    LevelIntroScene,
    MissionSelectScene,
    MissionScene,
    RecapScene,
    HighScoreScene,
  ],
};

function start() {
  window.__VOLTPOLIS__ = new Phaser.Game(config);
}

if (document.readyState === 'complete') start();
else window.addEventListener('load', start, { once: true });
