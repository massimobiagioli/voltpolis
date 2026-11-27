import { theme } from '../core/services.js';
import { speakerByName } from '../data/cast.js';
import { createFace } from './CharacterArt.js';
import { FONT_BODY, DEPTH, TOUCH_TARGET } from '../config/gameConfig.js';

const HEX_DIGITS = 6;
const HEX_BASE = 16;
const BUBBLE = {
  width: 360,
  duration: 6500,
  textLeft: 80,
  textRightPad: 38,
  top: 12,
  titleGap: 6,
  bottomPad: 16,
  lineGap: 5,
  minHeight: 92,
  fontSize: 15,
  lineSpacing: 3,
  radius: 16,
  fillAlpha: 0.98,
  borderAlpha: 0.75,
  fadeMs: 160,
};
const TAIL = { inset: 44, halfWidth: 12, length: 16 };
const AVATAR = { x: 42, y: 52, faceY: 50, radius: 30, fillAlpha: 0.18, borderAlpha: 0.55, faceScale: 0.52 };
const CLOSE = { inset: 20, radius: 13, arm: 5, borderAlpha: 0.9, stroke: 3, hint: 'Chiudi il fumetto' };

function toCss(color) {
  return `#${(color >>> 0).toString(HEX_BASE).padStart(HEX_DIGITS, '0')}`;
}

export function showSpeech(
  scene,
  {
    speaker,
    lines = [],
    x,
    y,
    width = BUBBLE.width,
    tail = 'left',
    duration = BUBBLE.duration,
    depth = DEPTH.speech,
    persistent = false,
    onClose,
  },
) {
  const info = speakerByName(speaker);
  const root = scene.add.container(0, 0).setDepth(depth).setAlpha(0);
  const graphics = scene.add.graphics();
  root.add(graphics);
  const textX = x + BUBBLE.textLeft;

  const title = scene.add.text(textX, y + BUBBLE.top, info.name, {
    fontFamily: FONT_BODY,
    fontSize: `${BUBBLE.fontSize}px`,
    fontStyle: 'bold',
    color: toCss(info.color),
  });
  root.add(title);

  const texts = lines.map((line) => {
    const text = scene.add.text(textX, 0, line, {
      fontFamily: FONT_BODY,
      fontSize: `${BUBBLE.fontSize}px`,
      color: theme.css('text'),
      lineSpacing: BUBBLE.lineSpacing,
      wordWrap: { width: width - BUBBLE.textLeft - BUBBLE.textRightPad, useAdvancedWrap: true },
    });
    root.add(text);
    return text;
  });

  const linesHeight = texts.reduce((sum, text) => sum + text.height, 0) + BUBBLE.lineGap * Math.max(0, texts.length - 1);
  const height = Math.max(
    BUBBLE.minHeight,
    BUBBLE.top + title.height + BUBBLE.titleGap + linesHeight + BUBBLE.bottomPad,
  );

  const tailX = x + (tail === 'right' ? width - TAIL.inset : TAIL.inset);
  const bottom = y + height;
  graphics.fillStyle(theme.color('panel'), BUBBLE.fillAlpha);
  graphics.fillRoundedRect(x, y, width, height, BUBBLE.radius);
  graphics.fillTriangle(tailX - TAIL.halfWidth, bottom - 2, tailX + TAIL.halfWidth, bottom - 2, tailX, bottom + TAIL.length);
  graphics.lineStyle(2, info.color, BUBBLE.borderAlpha);
  graphics.strokeRoundedRect(x, y, width, height, BUBBLE.radius);
  graphics.lineBetween(tailX - TAIL.halfWidth, bottom - 1, tailX, bottom + TAIL.length);
  graphics.lineBetween(tailX, bottom + TAIL.length, tailX + TAIL.halfWidth, bottom - 1);

  graphics.fillStyle(info.color, AVATAR.fillAlpha);
  graphics.fillCircle(x + AVATAR.x, y + AVATAR.y, AVATAR.radius);
  graphics.lineStyle(2, info.color, AVATAR.borderAlpha);
  graphics.strokeCircle(x + AVATAR.x, y + AVATAR.y, AVATAR.radius);

  const face = createFace(scene, speaker);
  face.setScale(AVATAR.faceScale);
  face.setPosition(x + AVATAR.x, y + AVATAR.faceY);
  root.add(face);

  let cursorY = y + BUBBLE.top + title.height + BUBBLE.titleGap;
  texts.forEach((text) => {
    text.setPosition(textX, cursorY);
    cursorY += text.height + BUBBLE.lineGap;
  });

  scene.tweens.add({ targets: root, alpha: 1, duration: BUBBLE.fadeMs });

  let closed = false;
  const timer = persistent ? null : scene.time.delayedCall(duration, () => close());
  function close() {
    if (closed) return;
    closed = true;
    timer?.remove(false);
    onClose?.();
    scene.tweens.add({
      targets: root,
      alpha: 0,
      duration: BUBBLE.fadeMs,
      onComplete: () => {
        if (root.active) root.destroy(true);
      },
    });
  }

  if (!persistent) {
    const zone = scene.add
      .zone(x + width / 2, y + height / 2, width, height + TAIL.length)
      .setInteractive({ useHandCursor: true });
    zone.on('pointerdown', close);
    root.add(zone);
  }

  const closeX = x + width - CLOSE.inset;
  const closeY = y + CLOSE.inset;
  const closeGraphics = scene.add.graphics();
  const drawClose = (hover) => {
    closeGraphics.clear();
    closeGraphics.fillStyle(hover ? info.color : theme.color('panelAlt'), 1);
    closeGraphics.fillCircle(closeX, closeY, CLOSE.radius);
    closeGraphics.lineStyle(2, info.color, CLOSE.borderAlpha);
    closeGraphics.strokeCircle(closeX, closeY, CLOSE.radius);
    closeGraphics.lineStyle(CLOSE.stroke, hover ? theme.color('background') : theme.color('text'), 1);
    closeGraphics.lineBetween(closeX - CLOSE.arm, closeY - CLOSE.arm, closeX + CLOSE.arm, closeY + CLOSE.arm);
    closeGraphics.lineBetween(closeX + CLOSE.arm, closeY - CLOSE.arm, closeX - CLOSE.arm, closeY + CLOSE.arm);
  };
  drawClose(false);
  const closeZone = scene.add.zone(closeX, closeY, TOUCH_TARGET, TOUCH_TARGET).setInteractive({ useHandCursor: true });
  closeZone.on('pointerover', () => drawClose(true));
  closeZone.on('pointerout', () => drawClose(false));
  closeZone.on('pointerdown', (pointer, localX, localY, event) => {
    event?.stopPropagation?.();
    close();
  });
  scene.tooltip?.attach(closeZone, CLOSE.hint);
  root.add([closeGraphics, closeZone]);

  return { destroy: close };
}
