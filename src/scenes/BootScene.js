import { SCENES, LOGO_TEXTURE, LOGO_PATH } from '../config/gameConfig.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENES.BOOT);
  }

  preload() {
    this.load.on('loaderror', (file) => {
      if (file?.key === LOGO_TEXTURE) console.error(`Logo partner mancante: aggiungi ${LOGO_PATH}.`);
    });
    this.load.image(LOGO_TEXTURE, LOGO_PATH);
  }

  create() {
    this.scene.start(SCENES.MENU);
  }
}
