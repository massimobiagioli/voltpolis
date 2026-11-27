import { theme, audio } from '../core/services.js';
import { FONT_BODY, DEPTH, SCRIM, TOUCH_TARGET } from '../config/gameConfig.js';
import { makeButton } from './Button.js';

export const MODAL_STYLE = {
  width: 640,
  padding: 32,
  radius: 20,
  fillAlpha: 0.99,
  borderAlpha: 0.7,
  titleSize: 26,
  titleGap: 18,
  footer: 100,
  screenMargin: 24,
  closeButton: { width: 180, height: 46, fontSize: 17, bottom: 52 },
  closeX: { inset: 26, arm: 8, stroke: 3 },
};
const PANEL_LINES = { fontSize: 19, lineSpacing: 4, gap: 10 };
const TOAST = {
  maxWidth: 900,
  sideMargin: 60,
  top: 86,
  padX: 22,
  padTop: 14,
  padBottom: 18,
  titleGap: 8,
  titleSize: 18,
  lineSize: 17,
  lineSpacing: 2,
  lineGap: 6,
  radius: 16,
  fillAlpha: 0.98,
  borderAlpha: 0.8,
  fadeInMs: 180,
  fadeOutMs: 200,
  duration: 5200,
};
const CLOSE_TEXT = { label: 'CHIUDI', hint: 'Chiudi questa finestra' };

export function createModal(
  scene,
  { title, width = MODAL_STYLE.width, depth = DEPTH.panel, closeLabel = CLOSE_TEXT.label, closeHint = CLOSE_TEXT.hint, showCross = false, onClose },
) {
  const style = MODAL_STYLE;
  const root = scene.add.container(0, 0).setDepth(depth);
  const { width: screenWidth, height: screenHeight } = scene.scale;
  const innerWidth = width - style.padding * 2;
  const blocker = scene.add
    .rectangle(0, 0, screenWidth, screenHeight, SCRIM.color, SCRIM.alpha)
    .setOrigin(0)
    .setInteractive();
  const graphics = scene.add.graphics();
  root.add([blocker, graphics]);

  const makeText = (text, size, color, extra = {}) => {
    const object = scene.add.text(0, 0, text, {
      fontFamily: FONT_BODY,
      fontSize: `${size}px`,
      color,
      wordWrap: { width: innerWidth, useAdvancedWrap: true },
      ...extra,
    });
    root.add(object);
    return object;
  };
  const titleText = makeText(title, style.titleSize, theme.css('primary'), { fontStyle: 'bold' });

  let closed = false;
  const dismiss = (silent) => {
    if (closed) return;
    closed = true;
    if (!silent) audio.play('click');
    root.destroy(true);
    onClose?.();
  };

  const maxContentHeight = () =>
    screenHeight - style.screenMargin * 2 - style.padding - titleText.height - style.titleGap - style.footer;

  const layout = (contentHeight) => {
    const height = style.padding + titleText.height + style.titleGap + contentHeight + style.footer;
    const x = (screenWidth - width) / 2;
    const y = Math.max(style.screenMargin, (screenHeight - height) / 2);
    graphics.fillStyle(theme.color('panel'), style.fillAlpha);
    graphics.fillRoundedRect(x, y, width, height, style.radius);
    graphics.lineStyle(2, theme.color('primary'), style.borderAlpha);
    graphics.strokeRoundedRect(x, y, width, height, style.radius);
    const body = scene.add.zone(x + width / 2, y + height / 2, width, height).setInteractive();
    root.addAt(body, 2);
    titleText.setPosition(x + style.padding, y + style.padding);

    if (showCross) {
      const center = { x: x + width - style.closeX.inset, y: y + style.closeX.inset };
      const { arm, stroke } = style.closeX;
      const cross = scene.add.graphics();
      cross.lineStyle(stroke, theme.color('textDim'), 1);
      cross.lineBetween(center.x - arm, center.y - arm, center.x + arm, center.y + arm);
      cross.lineBetween(center.x - arm, center.y + arm, center.x + arm, center.y - arm);
      const crossZone = scene.add.zone(center.x, center.y, TOUCH_TARGET, TOUCH_TARGET).setInteractive({ useHandCursor: true });
      crossZone.on('pointerup', () => dismiss(false));
      scene.tooltip?.attach(crossZone, closeHint);
      root.add([cross, crossZone]);
    }

    const button = makeButton(scene, {
      x: x + width / 2,
      y: y + height - style.closeButton.bottom,
      width: style.closeButton.width,
      height: style.closeButton.height,
      label: closeLabel,
      variant: 'secondary',
      fontSize: style.closeButton.fontSize,
      hint: closeHint,
      onClick: () => dismiss(true),
      depth,
    });
    root.add(button);
    return { left: x + style.padding, top: y + style.padding + titleText.height + style.titleGap };
  };

  let blockerPressed = false;
  blocker.on('pointerdown', () => {
    blockerPressed = true;
  });
  blocker.on('pointerup', () => {
    if (blockerPressed) dismiss(false);
  });

  return {
    root,
    innerWidth,
    makeText,
    maxContentHeight,
    layout,
    close: () => dismiss(false),
    destroy: () => dismiss(true),
  };
}

export function showPanel(scene, { title, lines = [], width = MODAL_STYLE.width, onClose, depth = DEPTH.panel }) {
  const modal = createModal(scene, { title, width, depth, onClose });
  const lineTexts = lines.map((line) =>
    modal.makeText(line, PANEL_LINES.fontSize, theme.css('text'), { lineSpacing: PANEL_LINES.lineSpacing }),
  );
  const linesHeight =
    lineTexts.reduce((sum, text) => sum + text.height, 0) + PANEL_LINES.gap * Math.max(0, lineTexts.length - 1);
  const { left, top } = modal.layout(linesHeight);
  let cursorY = top;
  lineTexts.forEach((text) => {
    text.setPosition(left, cursorY);
    cursorY += text.height + PANEL_LINES.gap;
  });
  return { destroy: modal.destroy };
}

export function showToast(scene, { title, lines = [], duration = TOAST.duration, depth = DEPTH.toast }) {
  const screenW = scene.scale.width;
  const width = Math.min(TOAST.maxWidth, screenW - TOAST.sideMargin * 2);
  const x = (screenW - width) / 2;
  const y = TOAST.top;

  const root = scene.add.container(0, 0).setDepth(depth).setAlpha(0);
  const graphics = scene.add.graphics();
  root.add(graphics);

  const titleText = scene.add.text(0, 0, title, {
    fontFamily: FONT_BODY,
    fontSize: `${TOAST.titleSize}px`,
    fontStyle: 'bold',
    color: theme.css('accent'),
  });
  root.add(titleText);

  const lineTexts = lines.map((line) => {
    const text = scene.add.text(0, 0, line, {
      fontFamily: FONT_BODY,
      fontSize: `${TOAST.lineSize}px`,
      color: theme.css('text'),
      wordWrap: { width: width - TOAST.padX * 2, useAdvancedWrap: true },
      lineSpacing: TOAST.lineSpacing,
    });
    root.add(text);
    return text;
  });

  const linesHeight =
    lineTexts.reduce((sum, text) => sum + text.height, 0) + TOAST.lineGap * Math.max(0, lineTexts.length - 1);
  const height = TOAST.padTop + titleText.height + TOAST.titleGap + linesHeight + TOAST.padBottom;

  graphics.fillStyle(theme.color('panelAlt'), TOAST.fillAlpha);
  graphics.fillRoundedRect(x, y, width, height, TOAST.radius);
  graphics.lineStyle(2, theme.color('accent'), TOAST.borderAlpha);
  graphics.strokeRoundedRect(x, y, width, height, TOAST.radius);

  titleText.setPosition(x + TOAST.padX, y + TOAST.padTop);
  let cursorY = y + TOAST.padTop + titleText.height + TOAST.titleGap;
  lineTexts.forEach((text) => {
    text.setPosition(x + TOAST.padX, cursorY);
    cursorY += text.height + TOAST.lineGap;
  });

  scene.tweens.add({ targets: root, alpha: 1, duration: TOAST.fadeInMs });

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    scene.tweens.add({
      targets: root,
      alpha: 0,
      duration: TOAST.fadeOutMs,
      onComplete: () => root.destroy(true),
    });
  };

  const timer = scene.time.delayedCall(duration, close);
  root.setSize(width, height);
  const zone = scene.add.zone(x + width / 2, y + height / 2, width, height).setInteractive();
  zone.on('pointerdown', () => {
    timer.remove(false);
    close();
  });
  root.add(zone);

  return { destroy: close };
}
