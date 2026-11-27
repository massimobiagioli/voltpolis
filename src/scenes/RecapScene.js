import { SCENES, FONT_BODY, FONT_TITLE } from '../config/gameConfig.js';
import { theme, state } from '../core/services.js';
import { createHUD } from '../ui/HUD.js';
import { makeButton } from '../ui/Button.js';
import { DialogueBox } from '../ui/DialogueBox.js';
import { createLabScenery } from '../ui/Scenery.js';

export class RecapScene extends Phaser.Scene {
  constructor() {
    super(SCENES.RECAP);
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
    createHUD(this, {
      title: 'Recap',
      subtitle: level.title,
      onBack: () => this.scene.start(SCENES.LEVEL_SELECT),
    });

    this.add
      .text(this.scale.width / 2, 150, `LIVELLO ${level.index} COMPLETATO`, {
        fontFamily: FONT_TITLE,
        fontSize: '40px',
        fontStyle: 'bold',
        color: theme.css('primary'),
      })
      .setOrigin(0.5);

    this.add
      .text(this.scale.width / 2, 206, 'Zak, Zio Frankie e il Dr. Sparks festeggiano. Lince finge indifferenza.', {
        fontFamily: FONT_BODY,
        fontSize: '18px',
        color: theme.css('textDim'),
        align: 'center',
        wordWrap: { width: 900, useAdvancedWrap: true },
      })
      .setOrigin(0.5);

    if (level.recap?.length) {
      this.dialogue = new DialogueBox(this, {
        onComplete: () => {
          this.dialogue = null;
          this.showSummary(level);
        },
      });
      this.dialogue.show(level.recap);
    } else {
      this.time.delayedCall(0, () => this.showSummary(level));
    }
  }

  showSummary(level) {
    const width = 760;
    const height = 430;
    const x = (this.scale.width - width) / 2;
    const y = (this.scale.height - height) / 2;

    const root = this.add.container(0, 0).setDepth(2600);
    const blocker = this.add
      .rectangle(0, 0, this.scale.width, this.scale.height, 0x000000, 0.62)
      .setOrigin(0)
      .setInteractive();
    root.add(blocker);

    const graphics = this.add.graphics();
    graphics.fillStyle(theme.color('panel'), 0.99);
    graphics.fillRoundedRect(x, y, width, height, 22);
    graphics.lineStyle(3, theme.color('primary'), 0.8);
    graphics.strokeRoundedRect(x, y, width, height, 22);
    root.add(graphics);

    const title = this.add
      .text(this.scale.width / 2, y + 48, 'Bilancio del quartiere', {
        fontFamily: FONT_TITLE,
        fontSize: '30px',
        fontStyle: 'bold',
        color: theme.css('text'),
      })
      .setOrigin(0.5);
    root.add(title);

    const levelBadges = state.badges.filter((badge) => badge.level === level.id);
    const lines = [
      `Missioni completate: ${state.completedCount(level.id)}/${level.missions.length}`,
      `Punti nel quartiere: ${state.levelPoints(level.id)} VOLT`,
      `Punti totali: ${state.points} VOLT`,
      levelBadges.length
        ? `Badge: ${levelBadges.map((badge) => badge.name).join(', ')}`
        : 'Badge: nessuno in questo quartiere',
    ];

    lines.forEach((line, index) => {
      const text = this.add.text(x + 48, y + 102 + index * 38, line, {
        fontFamily: FONT_BODY,
        fontSize: '20px',
        color: index === 0 ? theme.css('primary') : theme.css('text'),
        wordWrap: { width: width - 96, useAdvancedWrap: true },
      });
      root.add(text);
    });

    const nextLevel = state.levels()[level.index];
    const hasNext = Boolean(nextLevel?.playable && state.isLevelUnlocked(nextLevel.id));

    makeButton(this, {
      x: this.scale.width / 2 + (hasNext ? 150 : 110),
      y: y + height - 66,
      width: hasNext ? 300 : 280,
      height: 54,
      label: hasNext ? 'PROSSIMO QUARTIERE' : 'MAPPA DEI LIVELLI',
      variant: 'primary',
      fontSize: hasNext ? 17 : 19,
      onClick: () => {
        root.destroy(true);
        if (hasNext) this.scene.start(SCENES.LEVEL_INTRO, { levelId: nextLevel.id });
        else this.scene.start(SCENES.LEVEL_SELECT);
      },
    }).setDepth(2600);

    makeButton(this, {
      x: this.scale.width / 2 - 190,
      y: y + height - 66,
      width: 280,
      height: 54,
      label: 'TORNA ALLE MISSIONI',
      variant: 'secondary',
      fontSize: 17,
      onClick: () => {
        root.destroy(true);
        this.scene.start(SCENES.MISSION_SELECT, { levelId: level.id });
      },
    }).setDepth(2600);
  }
}
