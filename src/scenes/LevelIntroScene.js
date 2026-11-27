import { SCENES, FONT_BODY, FONT_TITLE } from '../config/gameConfig.js';
import { theme, state, analytics } from '../core/services.js';
import { createHUD } from '../ui/HUD.js';
import { DialogueBox } from '../ui/DialogueBox.js';
import { createLabScenery } from '../ui/Scenery.js';

export class LevelIntroScene extends Phaser.Scene {
  constructor() {
    super(SCENES.LEVEL_INTRO);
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

    analytics.track('level_start', { level: level.id });
    this.cameras.main.setBackgroundColor(theme.css('background'));
    createLabScenery(this, { vignette: false });

    const graphics = this.add.graphics();
    graphics.fillStyle(theme.color('primary'), 0.07);
    graphics.fillCircle(140, 200, 220);

    createHUD(this, {
      title: 'VOLTPOLIS',
      subtitle: `Quartiere ${level.index} di 5`,
      onBack: () => this.scene.start(SCENES.LEVEL_SELECT),
    });

    this.add
      .text(this.scale.width / 2, 130, `LIVELLO ${level.index}`, {
        fontFamily: FONT_BODY,
        fontSize: '18px',
        fontStyle: 'bold',
        color: theme.css('accent'),
      })
      .setOrigin(0.5);

    this.add
      .text(this.scale.width / 2, 178, level.title, {
        fontFamily: FONT_TITLE,
        fontSize: '48px',
        fontStyle: 'bold',
        color: theme.css('text'),
        align: 'center',
      })
      .setOrigin(0.5);

    this.add
      .text(this.scale.width / 2, 236, level.theme, {
        fontFamily: FONT_BODY,
        fontSize: '19px',
        color: theme.css('primary'),
      })
      .setOrigin(0.5);

    const objectiveWidth = 860;
    const objectiveGraphics = this.add.graphics();
    objectiveGraphics.fillStyle(theme.color('panel'), 0.9);
    objectiveGraphics.fillRoundedRect(
      (this.scale.width - objectiveWidth) / 2,
      274,
      objectiveWidth,
      96,
      16,
    );
    objectiveGraphics.lineStyle(2, theme.color('accent'), 0.6);
    objectiveGraphics.strokeRoundedRect(
      (this.scale.width - objectiveWidth) / 2,
      274,
      objectiveWidth,
      96,
      16,
    );

    this.add
      .text(this.scale.width / 2, 300, 'OBIETTIVO DEL LIVELLO', {
        fontFamily: FONT_BODY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: theme.css('accent'),
      })
      .setOrigin(0.5);

    this.add
      .text(this.scale.width / 2, 334, level.objective, {
        fontFamily: FONT_BODY,
        fontSize: '19px',
        color: theme.css('text'),
        align: 'center',
        wordWrap: { width: objectiveWidth - 60, useAdvancedWrap: true },
      })
      .setOrigin(0.5);

    if (level.intro?.length) {
      this.dialogue = new DialogueBox(this, {
        onComplete: () => {
          this.dialogue = null;
          this.scene.start(SCENES.MISSION_SELECT, { levelId: this.levelId });
        },
      });
      this.dialogue.show(level.intro);
    } else {
      this.time.delayedCall(0, () =>
        this.scene.start(SCENES.MISSION_SELECT, { levelId: this.levelId }),
      );
    }
  }
}
