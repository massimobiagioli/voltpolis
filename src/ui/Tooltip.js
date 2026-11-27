import { theme } from '../core/services.js';
import { FONT_BODY, DEPTH, SCRIM } from '../config/gameConfig.js';

const DELAY = 380;
const MAX_WIDTH = 300;
const DRAG_CANCEL = 8;
const BOX = {
  fontSize: 15,
  lineSpacing: 3,
  padX: 12,
  padY: 9,
  radius: 10,
  screenMargin: 8,
  anchorGap: 10,
  fillAlpha: 0.98,
  borderAlpha: 0.9,
  shadow: { x: 3, y: 5, alpha: 0.35 },
  fadeMs: 120,
};

export class Tooltip {
  constructor(scene) {
    this.scene = scene;
    this.timer = null;
    this.owner = null;
    this.root = scene.add.container(0, 0).setDepth(DEPTH.tooltip).setVisible(false);
    this.graphics = scene.add.graphics();
    this.text = scene.add.text(0, 0, '', {
      fontFamily: FONT_BODY,
      fontSize: `${BOX.fontSize}px`,
      color: theme.css('text'),
      lineSpacing: BOX.lineSpacing,
      wordWrap: { width: MAX_WIDTH - BOX.padX * 2, useAdvancedWrap: true },
    });
    this.root.add([this.graphics, this.text]);
    this.onMove = (pointer) => {
      if (this.dragging(pointer)) this.hide();
    };
    scene.input.on('pointermove', this.onMove);
  }

  dragging(pointer = this.scene.input.activePointer) {
    return Boolean(pointer?.isDown) && pointer.getDistance() > DRAG_CANCEL;
  }

  attach(gameObject, content) {
    if (!gameObject?.on) return;
    gameObject.on('pointerover', () => this.schedule(gameObject, content));
    gameObject.on('pointerout', () => this.hide(gameObject));
    gameObject.on('drag', () => this.hide(gameObject));
    gameObject.once('destroy', () => this.hide(gameObject));
  }

  schedule(gameObject, content) {
    this.cancel();
    this.owner = gameObject;
    if (this.dragging()) return;
    this.timer = this.scene.time.delayedCall(DELAY, () => {
      if (this.owner !== gameObject || !gameObject.active || this.dragging()) return;
      const text = typeof content === 'function' ? content() : content;
      if (text) this.show(text, gameObject);
    });
  }

  show(content, gameObject) {
    const bounds = gameObject.getBounds();
    this.text.setText(content);
    const width = Math.min(MAX_WIDTH, this.text.width + BOX.padX * 2);
    const height = this.text.height + BOX.padY * 2;
    const { width: screenWidth } = this.scene.scale;
    const x = Phaser.Math.Clamp(bounds.centerX - width / 2, BOX.screenMargin, screenWidth - width - BOX.screenMargin);
    let y = bounds.top - height - BOX.anchorGap;
    if (y < BOX.screenMargin) y = bounds.bottom + BOX.anchorGap;
    this.graphics.clear();
    this.graphics.fillStyle(SCRIM.color, BOX.shadow.alpha);
    this.graphics.fillRoundedRect(BOX.shadow.x, BOX.shadow.y, width, height, BOX.radius);
    this.graphics.fillStyle(theme.color('panel'), BOX.fillAlpha);
    this.graphics.fillRoundedRect(0, 0, width, height, BOX.radius);
    this.graphics.lineStyle(2, theme.color('accent'), BOX.borderAlpha);
    this.graphics.strokeRoundedRect(0, 0, width, height, BOX.radius);
    this.text.setPosition(BOX.padX, BOX.padY);
    this.root.setPosition(Math.round(x), Math.round(y)).setVisible(true).setAlpha(0);
    this.scene.tweens.killTweensOf(this.root);
    this.scene.tweens.add({ targets: this.root, alpha: 1, duration: BOX.fadeMs });
  }

  cancel() {
    this.timer?.remove(false);
    this.timer = null;
  }

  hide(gameObject) {
    if (gameObject && this.owner !== gameObject) return;
    this.cancel();
    this.owner = null;
    if (this.root.active) {
      this.scene.tweens.killTweensOf(this.root);
      this.root.setVisible(false);
    }
  }

  destroy() {
    this.cancel();
    this.scene.input?.off('pointermove', this.onMove);
    this.root.destroy(true);
  }
}
