import { SCENES, FONT_BODY, FONT_TITLE } from '../config/gameConfig.js';
import { theme, state } from '../core/services.js';
import { createHUD } from '../ui/HUD.js';
import { showToast } from '../ui/Overlay.js';
import { createLabScenery } from '../ui/Scenery.js';
import { CharacterArt } from '../ui/CharacterArt.js';

export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super(SCENES.LEVEL_SELECT);
  }

  create() {
    this.cameras.main.setBackgroundColor(theme.css('background'));
    createLabScenery(this, { vignette: false });
    new CharacterArt(this, 'frankie', { x: 74, y: 720, scale: 0.52, depth: 8 });
    new CharacterArt(this, 'lince', { x: 1228, y: 190, scale: 0.46, depth: 9 });
    this.add
      .text(this.scale.width / 2, 130, 'Scegli il quartiere', {
        fontFamily: FONT_TITLE,
        fontSize: '42px',
        fontStyle: 'bold',
        color: theme.css('text'),
      })
      .setOrigin(0.5);

    createHUD(this, {
      title: 'VOLTPOLIS',
      subtitle: 'Mappa della città',
      onBack: () => this.scene.start(SCENES.MENU),
    });

    const positions = [
      { x: 250, y: 290 },
      { x: 640, y: 290 },
      { x: 1030, y: 290 },
      { x: 445, y: 490 },
      { x: 835, y: 490 },
    ];

    state.levels().forEach((level, index) => {
      this.createLevelCard(level, positions[index].x, positions[index].y);
    });
  }

  createLevelCard(level, x, y) {
    const width = 360;
    const height = 170;
    const unlocked = state.isLevelUnlocked(level.id);
    const completed = state.isLevelComplete(level.id);
    const playable = level.playable;

    const root = this.add.container(x, y);
    const graphics = this.add.graphics();

    const draw = (hover = false) => {
      const border = completed
        ? theme.color('primary')
        : unlocked
          ? theme.color('accent')
          : theme.color('panelAlt');
      graphics.clear();
      graphics.fillStyle(hover && unlocked ? theme.color('panelAlt') : theme.color('panel'), 1);
      graphics.fillRoundedRect(-width / 2, -height / 2, width, height, 18);
      graphics.lineStyle(3, border, unlocked ? 1 : 0.5);
      graphics.strokeRoundedRect(-width / 2, -height / 2, width, height, 18);
      graphics.fillStyle(border, unlocked ? 0.9 : 0.4);
      graphics.fillCircle(-width / 2 + 44, -height / 2 + 44, 24);
    };
    draw(false);
    root.add(graphics);

    const number = this.add
      .text(-width / 2 + 44, -height / 2 + 44, String(level.index), {
        fontFamily: FONT_TITLE,
        fontSize: '26px',
        fontStyle: 'bold',
        color: theme.css('background'),
      })
      .setOrigin(0.5);
    root.add(number);

    const title = this.add.text(-width / 2 + 82, -height / 2 + 24, level.title, {
      fontFamily: FONT_BODY,
      fontSize: '22px',
      fontStyle: 'bold',
      color: theme.css('text'),
      wordWrap: { width: width - 100, useAdvancedWrap: true },
    });
    root.add(title);

    const themeText = this.add.text(-width / 2 + 24, height / 2 - 62, level.theme, {
      fontFamily: FONT_BODY,
      fontSize: '14px',
      color: theme.css('textDim'),
      wordWrap: { width: width - 48, useAdvancedWrap: true },
    });
    root.add(themeText);

    const progress = level.missions.length
      ? `${state.completedCount(level.id)}/${level.missions.length} missioni · ${state.levelPoints(level.id)} VOLT`
      : 'Prossimamente';
    const statusColor = completed
      ? theme.css('primary')
      : unlocked
        ? theme.css('accent')
        : theme.css('textDim');
    const status = this.add.text(-width / 2 + 24, height / 2 - 30, playable ? progress : 'IN ARRIVO', {
      fontFamily: FONT_BODY,
      fontSize: '15px',
      fontStyle: 'bold',
      color: statusColor,
    });
    root.add(status);

    const zone = this.add.zone(0, 0, width, height).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => draw(true));
    zone.on('pointerout', () => draw(false));
    zone.on('pointerdown', () => {
      if (!playable) {
        showToast(this, {
          title: 'Quartiere in arrivo',
          lines: ['Questo livello è parte della roadmap. Il Livello 1 è giocabile ora.'],
        });
        return;
      }
      if (!unlocked) {
        showToast(this, {
          title: 'Quartiere bloccato',
          lines: ['Completa tutte le missioni del quartiere precedente.'],
        });
        return;
      }
      this.scene.start(SCENES.LEVEL_INTRO, { levelId: level.id });
    });
    root.add(zone);

    if (!unlocked) root.setAlpha(0.72);
  }
}
