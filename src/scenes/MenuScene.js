import { SCENES, FONT_BODY, FONT_TITLE, LOGO_TEXTURE } from '../config/gameConfig.js';
import { theme, state } from '../core/services.js';
import { makeButton } from '../ui/Button.js';
import { showPanel } from '../ui/Overlay.js';
import { createLabScenery, createMonitor } from '../ui/Scenery.js';
import { CharacterArt } from '../ui/CharacterArt.js';

const LOGO_BOX = { x: 24, y: 20, width: 230, height: 96, padding: 10 };

export class MenuScene extends Phaser.Scene {
  constructor() {
    super(SCENES.MENU);
  }

  create() {
    createLabScenery(this);

    new CharacterArt(this, 'zak', { x: 170, y: 664, scale: 1.02, depth: 8 });
    new CharacterArt(this, 'frankie', { x: 1110, y: 664, scale: 1, depth: 8, flip: true });
    new CharacterArt(this, 'lince', { x: 1178, y: 334, scale: 0.62, depth: 9 });
    createMonitor(this, 'sparks', { x: 1098, y: 180, width: 190, height: 128, depth: 7 });

    this.addPartnerLogo();

    const title = this.add
      .text(this.scale.width / 2, 132, theme.name, {
        fontFamily: FONT_TITLE,
        fontSize: '92px',
        fontStyle: 'bold',
        color: theme.css('text'),
      })
      .setOrigin(0.5)
      .setDepth(20);
    title.setStroke(theme.css('background'), 12);
    title.setShadow(0, 10, theme.css('primary'), 26, false, true);
    const taglineY = 210;

    this.add
      .text(this.scale.width / 2, taglineY, theme.tagline, {
        fontFamily: FONT_BODY,
        fontSize: '25px',
        color: theme.css('primary'),
      })
      .setOrigin(0.5)
      .setDepth(20)
      .setShadow(0, 3, theme.css('background'), 6);

    this.add
      .text(this.scale.width / 2, taglineY + 38, 'Avventura point & click per piccoli inventori', {
        fontFamily: FONT_BODY,
        fontSize: '17px',
        color: theme.css('textDim'),
      })
      .setOrigin(0.5)
      .setDepth(20)
      .setShadow(0, 3, theme.css('background'), 6);

    makeButton(this, {
      x: this.scale.width / 2,
      y: 420,
      width: 320,
      height: 64,
      label: 'GIOCA',
      onClick: () => this.scene.start(SCENES.LEVEL_SELECT),
    }).setDepth(30);

    makeButton(this, {
      x: this.scale.width / 2,
      y: 500,
      width: 320,
      height: 56,
      label: 'PUNTEGGI',
      variant: 'secondary',
      onClick: () => this.scene.start(SCENES.HIGH_SCORE),
    }).setDepth(30);

    makeButton(this, {
      x: this.scale.width / 2,
      y: 570,
      width: 320,
      height: 50,
      label: 'CREDITI',
      variant: 'ghost',
      fontSize: 17,
      onClick: () => this.showCredits(),
    }).setDepth(30);

    this.add
      .text(this.scale.width / 2, 638, `${state.points} VOLT`, {
        fontFamily: FONT_BODY,
        fontSize: '20px',
        fontStyle: 'bold',
        color: theme.css('accent'),
      })
      .setOrigin(0.5)
      .setDepth(20)
      .setShadow(0, 3, theme.css('background'), 6);
  }

  addPartnerLogo() {
    if (!this.textures.exists(LOGO_TEXTURE)) return;
    const { x, y, width, height, padding } = LOGO_BOX;
    const box = this.add.graphics().setDepth(19);
    box.fillStyle(0xffffff, 0.96);
    box.fillRoundedRect(x, y, width, height, 14);
    box.lineStyle(2, theme.color('primary'), 0.6);
    box.strokeRoundedRect(x, y, width, height, 14);
    const logo = this.add.image(x + width / 2, y + height / 2, LOGO_TEXTURE).setDepth(20);
    logo.setScale(Math.min((width - padding * 2) / logo.width, (height - padding * 2) / logo.height));
  }

  showCredits() {
    showPanel(this, {
      title: 'VOLTPOLIS',
      lines: [
        'Avventura point & click educational per bambini 8+.',
        'Impara l’elettronica giocando, senza paura di friggere niente.',
        'Con Zak, Zio Frankie, il Dr. Sparks e Lince, il gatto più fastidioso del laboratorio.',
      ],
    });
  }
}
