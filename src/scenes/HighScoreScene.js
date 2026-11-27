import { SCENES, FONT_BODY, FONT_TITLE } from '../config/gameConfig.js';
import { theme, state } from '../core/services.js';
import { createHUD } from '../ui/HUD.js';
import { makeButton } from '../ui/Button.js';
import { createLabScenery } from '../ui/Scenery.js';
import { CharacterArt } from '../ui/CharacterArt.js';

export class HighScoreScene extends Phaser.Scene {
  constructor() {
    super(SCENES.HIGH_SCORE);
  }

  create() {
    this.cameras.main.setBackgroundColor(theme.css('background'));
    createLabScenery(this, { vignette: false });
    new CharacterArt(this, 'lince', { x: 1226, y: 190, scale: 0.44, depth: 8 });
    createHUD(this, {
      title: 'Punteggi locali',
      subtitle: 'Salvati nel browser',
      onBack: () => this.scene.start(SCENES.MENU),
    });

    this.add
      .text(this.scale.width / 2, 140, 'PUNTEGGI', {
        fontFamily: FONT_TITLE,
        fontSize: '46px',
        fontStyle: 'bold',
        color: theme.css('text'),
      })
      .setOrigin(0.5);

    this.add
      .text(this.scale.width / 2, 210, `${state.points} VOLT`, {
        fontFamily: FONT_TITLE,
        fontSize: '64px',
        fontStyle: 'bold',
        color: theme.css('accent'),
      })
      .setOrigin(0.5);

    const completedTotal = state
      .levels()
      .reduce((total, level) => total + state.completedCount(level.id), 0);

    this.add
      .text(this.scale.width / 2, 260, `Missioni completate: ${completedTotal}`, {
        fontFamily: FONT_BODY,
        fontSize: '18px',
        color: theme.css('textDim'),
      })
      .setOrigin(0.5);

    const panelX = 120;
    const panelY = 310;
    const panelWidth = this.scale.width - 240;

    const graphics = this.add.graphics();
    graphics.fillStyle(theme.color('panel'), 0.92);
    graphics.fillRoundedRect(panelX, panelY, panelWidth, 236, 18);
    graphics.lineStyle(2, theme.color('panelAlt'), 1);
    graphics.strokeRoundedRect(panelX, panelY, panelWidth, 236, 18);

    state.levels().forEach((level, index) => {
      const rowY = panelY + 24 + index * 42;
      const done = state.completedCount(level.id);
      const total = level.missions.length;
      const label = this.add.text(panelX + 24, rowY, `${level.index}. ${level.title}`, {
        fontFamily: FONT_BODY,
        fontSize: '18px',
        fontStyle: 'bold',
        color: theme.css('text'),
      });
      const progress = this.add
        .text(panelX + panelWidth - 24, rowY, `${done}/${total} · ${state.levelPoints(level.id)} VOLT`, {
          fontFamily: FONT_BODY,
          fontSize: '17px',
          color: done > 0 ? theme.css('primary') : theme.css('textDim'),
        })
        .setOrigin(1, 0);
      label.setDepth(2);
      progress.setDepth(2);
    });

    const badgeNames = state.badges.map((badge) => badge.name);
    this.add
      .text(panelX, panelY + 258, `Badge: ${badgeNames.length ? badgeNames.join(' · ') : 'nessuno'}`, {
        fontFamily: FONT_BODY,
        fontSize: '16px',
        color: theme.css('textDim'),
        wordWrap: { width: panelWidth, useAdvancedWrap: true },
      })
      .setOrigin(0, 0);

    let armed = false;
    const reset = makeButton(this, {
      x: this.scale.width - 240,
      y: 650,
      width: 300,
      height: 50,
      label: 'AZZERA PROGRESSI',
      variant: 'danger',
      fontSize: 16,
      onClick: () => {
        if (!armed) {
          armed = true;
          reset.labelText.setText('CONFERMI?');
          this.time.delayedCall(3500, () => {
            if (!this.scene.isActive()) return;
            armed = false;
            reset.labelText.setText('AZZERA PROGRESSI');
          });
          return;
        }
        state.resetProgress();
        this.scene.restart();
      },
    });
    reset.setDepth(60);

    makeButton(this, {
      x: 240,
      y: 650,
      width: 320,
      height: 50,
      label: 'TORNA AL MENU',
      variant: 'secondary',
      fontSize: 17,
      onClick: () => this.scene.start(SCENES.MENU),
    });
  }
}
