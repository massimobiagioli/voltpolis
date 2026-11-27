import { theme, state } from '../core/services.js';
import { FONT_BODY, DEPTH, TOUCH_TARGET } from '../config/gameConfig.js';
import { makeButton } from './Button.js';
import { NAV_TEXT } from '../data/missionText.js';

const BAR = {
  height: 64,
  fillAlpha: 0.96,
  shadowHeight: 4,
  shadowAlpha: 0.28,
  lineAlpha: 0.35,
};
const TITLE = { x: 28, y: 12, size: 22 };
const SUBTITLE = { x: 28, y: 40, size: 14 };
const CENTER_Y = BAR.height / 2;
const SIDE_MARGIN = 24;
const BUTTON_GAP = 12;

const POINTS_PILL = {
  width: 172,
  height: 40,
  top: 12,
  radius: 12,
  borderAlpha: 0.8,
  boltAlpha: 0.95,
  textInset: 16,
  textSize: 19,
  bolt: [
    [24, 8],
    [14, 22],
    [22, 22],
    [18, 32],
    [30, 18],
    [22, 18],
    [26, 8],
  ],
};

const BACK_BUTTON = { width: 136, height: TOUCH_TARGET, fontSize: 14, icon: 'back' };
const KIT_BUTTON = { width: 104, height: TOUCH_TARGET, fontSize: 14, icon: 'cart' };

export function createHUD(scene, { title, subtitle, onBack, backHint = NAV_TEXT.back.hint, showPoints = true, kit = null } = {}) {
  const width = scene.scale.width;
  const graphics = scene.add.graphics().setDepth(DEPTH.hud);
  graphics.fillGradientStyle(
    theme.color('panel'),
    theme.color('backgroundAlt'),
    theme.color('backgroundAlt'),
    theme.color('backgroundAlt'),
    BAR.fillAlpha,
  );
  graphics.fillRect(0, 0, width, BAR.height);
  graphics.fillStyle(theme.color('background'), BAR.shadowAlpha);
  graphics.fillRect(0, BAR.height - BAR.shadowHeight, width, BAR.shadowHeight);
  graphics.lineStyle(2, theme.color('primary'), BAR.lineAlpha);
  graphics.lineBetween(0, BAR.height - 1, width, BAR.height - 1);

  const root = scene.add.container(0, 0).setDepth(DEPTH.hudContent);

  const titleText = scene.add.text(TITLE.x, TITLE.y, title || '', {
    fontFamily: FONT_BODY,
    fontSize: `${TITLE.size}px`,
    fontStyle: 'bold',
    color: theme.css('text'),
  });
  root.add(titleText);

  if (subtitle) {
    const subtitleText = scene.add.text(SUBTITLE.x, SUBTITLE.y, subtitle, {
      fontFamily: FONT_BODY,
      fontSize: `${SUBTITLE.size}px`,
      color: theme.css('textDim'),
    });
    root.add(subtitleText);
  }

  let pointsText = null;
  let rightEdge = width - SIDE_MARGIN;
  if (showPoints) {
    const pill = POINTS_PILL;
    const pillX = rightEdge - pill.width;
    const graphicsPill = scene.add.graphics().setDepth(DEPTH.hudPill);
    graphicsPill.fillStyle(theme.color('panelAlt'), 1);
    graphicsPill.fillRoundedRect(pillX, pill.top, pill.width, pill.height, pill.radius);
    graphicsPill.lineStyle(2, theme.color('accent'), pill.borderAlpha);
    graphicsPill.strokeRoundedRect(pillX, pill.top, pill.width, pill.height, pill.radius);
    graphicsPill.fillStyle(theme.color('accent'), pill.boltAlpha);
    graphicsPill.fillPoints(
      pill.bolt.map(([dx, dy]) => ({ x: pillX + dx, y: pill.top + dy })),
      true,
    );
    pointsText = scene.add
      .text(pillX + pill.width - pill.textInset, CENTER_Y, `${state.points} VOLT`, {
        fontFamily: FONT_BODY,
        fontSize: `${pill.textSize}px`,
        fontStyle: 'bold',
        color: theme.css('accent'),
      })
      .setOrigin(1, 0.5)
      .setDepth(DEPTH.hudContent);
    root.add(pointsText);
    rightEdge = pillX - BUTTON_GAP;
  }

  if (onBack) {
    const back = makeButton(scene, {
      x: rightEdge - BACK_BUTTON.width / 2,
      y: CENTER_Y,
      width: BACK_BUTTON.width,
      height: BACK_BUTTON.height,
      label: NAV_TEXT.back.label,
      icon: BACK_BUTTON.icon,
      hint: backHint,
      variant: 'ghost',
      fontSize: BACK_BUTTON.fontSize,
      onClick: onBack,
      depth: DEPTH.controls,
    });
    root.add(back);
    rightEdge -= BACK_BUTTON.width + BUTTON_GAP;
  }

  if (kit) {
    const kitButton = makeButton(scene, {
      x: rightEdge - KIT_BUTTON.width / 2,
      y: CENTER_Y,
      width: KIT_BUTTON.width,
      height: KIT_BUTTON.height,
      label: kit.label,
      icon: KIT_BUTTON.icon,
      variant: 'secondary',
      fontSize: KIT_BUTTON.fontSize,
      hint: kit.hint,
      onClick: kit.onClick,
      depth: DEPTH.controls,
    });
    root.add(kitButton);
  }

  return {
    root,
    refresh() {
      pointsText?.setText(`${state.points} VOLT`);
    },
  };
}
