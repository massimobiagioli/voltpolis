import { SCENES, FONT_BODY, FONT_TITLE } from '../config/gameConfig.js';
import { theme, state } from '../core/services.js';
import { createHUD } from '../ui/HUD.js';
import { makeButton } from '../ui/Button.js';
import { showToast } from '../ui/Overlay.js';
import { createLabScenery } from '../ui/Scenery.js';
import { CharacterArt } from '../ui/CharacterArt.js';

export class MissionSelectScene extends Phaser.Scene {
  constructor() {
    super(SCENES.MISSION_SELECT);
  }

  init(data) {
    this.levelId = data?.levelId;
  }

  create() {
    const level = state.levelById(this.levelId);
    if (!level) {
      this.scene.start(SCENES.LEVEL_SELECT);
      return;
    }

    this.cameras.main.setBackgroundColor(theme.css('background'));
    createLabScenery(this, { vignette: false });
    new CharacterArt(this, 'frankie', { x: 44, y: 720, scale: 0.44, depth: 8 });
    new CharacterArt(this, 'lince', { x: 1232, y: 178, scale: 0.42, depth: 9 });

    createHUD(this, {
      title: level.title,
      subtitle: level.theme,
      onBack: () => this.scene.start(SCENES.LEVEL_SELECT),
    });

    const objective = this.add.text(60, 88, level.objective, {
      fontFamily: FONT_BODY,
      fontSize: '16px',
      color: theme.css('textDim'),
      wordWrap: { width: this.scale.width - 280, useAdvancedWrap: true },
    });

    const pointsLabel = this.add
      .text(this.scale.width - 60, 96, `${state.levelPoints(level.id)} VOLT`, {
        fontFamily: FONT_BODY,
        fontSize: '18px',
        fontStyle: 'bold',
        color: theme.css('accent'),
      })
      .setOrigin(1, 0);

    if (!level.playable || !level.missions.length) {
      this.add
        .text(this.scale.width / 2, 320, 'Missioni in arrivo', {
          fontFamily: FONT_TITLE,
          fontSize: '42px',
          fontStyle: 'bold',
          color: theme.css('textDim'),
        })
        .setOrigin(0.5);
      this.add
        .text(
          this.scale.width / 2,
          380,
          'Il Livello 1 è completo e giocabile. I quartieri successivi sono predisposti come dati.',
          {
            fontFamily: FONT_BODY,
            fontSize: '18px',
            color: theme.css('textDim'),
            align: 'center',
            wordWrap: { width: 760, useAdvancedWrap: true },
          },
        )
        .setOrigin(0.5);
      makeButton(this, {
        x: this.scale.width / 2,
        y: 500,
        width: 280,
        height: 54,
        label: 'TORNA AI LIVELLI',
        variant: 'secondary',
        onClick: () => this.scene.start(SCENES.LEVEL_SELECT),
      });
      return;
    }

    const cardWidth = 210;
    const cardHeight = 122;
    const gapX = 20;
    const gapY = 22;
    const columns = 5;
    const totalWidth = cardWidth * columns + gapX * (columns - 1);
    const startX = (this.scale.width - totalWidth) / 2;
    const startY = 210;

    level.missions.forEach((mission, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const x = startX + column * (cardWidth + gapX) + cardWidth / 2;
      const y = startY + row * (cardHeight + gapY) + cardHeight / 2;
      this.createMissionCard(level, mission, index, x, y, cardWidth, cardHeight);
    });

    if (state.isLevelComplete(level.id)) {
      makeButton(this, {
        x: this.scale.width / 2,
        y: 596,
        width: 320,
        height: 58,
        label: 'RECAP LIVELLO',
        variant: 'accent',
        onClick: () => this.scene.start(SCENES.RECAP, { levelId: level.id }),
      });
    }

    const hint = this.add
      .text(
        this.scale.width / 2,
        664,
        'Missioni completate: ' + `${state.completedCount(level.id)}/${level.missions.length}`,
        {
          fontFamily: FONT_BODY,
          fontSize: '16px',
          color: theme.css('textDim'),
        },
      )
      .setOrigin(0.5);

    objective.setDepth(5);
    pointsLabel.setDepth(5);
    hint.setDepth(5);
  }

  createMissionCard(level, mission, index, x, y, width, height) {
    const completed = state.isMissionCompleted(level.id, index);
    const unlocked = state.isMissionUnlocked(level.id, index);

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
      graphics.fillRoundedRect(-width / 2, -height / 2, width, height, 14);
      graphics.lineStyle(2, border, unlocked ? 0.9 : 0.4);
      graphics.strokeRoundedRect(-width / 2, -height / 2, width, height, 14);
      graphics.fillStyle(border, 0.85);
      graphics.fillRoundedRect(-width / 2 + 14, -height / 2 + 12, 52, 24, 8);
    };
    draw(false);
    root.add(graphics);

    const number = this.add
      .text(-width / 2 + 40, -height / 2 + 24, `${level.index}.${index + 1}`, {
        fontFamily: FONT_BODY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: theme.css('background'),
      })
      .setOrigin(0.5);
    root.add(number);

    const title = this.add.text(-width / 2 + 16, -height / 2 + 48, mission.title, {
      fontFamily: FONT_BODY,
      fontSize: '16px',
      fontStyle: 'bold',
      color: theme.css('text'),
      wordWrap: { width: width - 32, useAdvancedWrap: true },
    });
    root.add(title);

    const statusText = completed ? 'COMPLETATA' : unlocked ? 'PRONTA' : 'BLOCCATA';
    const statusColor = completed
      ? theme.css('primary')
      : unlocked
        ? theme.css('accent')
        : theme.css('textDim');
    const status = this.add.text(-width / 2 + 16, height / 2 - 38, statusText, {
      fontFamily: FONT_BODY,
      fontSize: '12px',
      fontStyle: 'bold',
      color: statusColor,
    });
    root.add(status);

    const points = this.add
      .text(width / 2 - 14, height / 2 - 38, `+${mission.points}`, {
        fontFamily: FONT_BODY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: theme.css('textDim'),
      })
      .setOrigin(1, 0);
    root.add(points);

    if (mission.badge) {
      const badge = this.add
        .text(width / 2 - 14, -height / 2 + 16, 'BADGE', {
          fontFamily: FONT_BODY,
          fontSize: '11px',
          fontStyle: 'bold',
          color: theme.css('primary'),
        })
        .setOrigin(1, 0);
      root.add(badge);
    }

    const zone = this.add.zone(0, 0, width, height).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => draw(true));
    zone.on('pointerout', () => draw(false));
    zone.on('pointerdown', () => {
      if (!unlocked) {
        showToast(this, {
          title: 'Missione bloccata',
          lines: ['Completa la missione precedente per sbloccarla.'],
        });
        return;
      }
      this.scene.start(SCENES.MISSION, { levelId: level.id, missionIndex: index });
    });
    root.add(zone);

    if (!unlocked) root.setAlpha(0.62);
  }
}
