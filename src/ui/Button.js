import { theme, audio } from '../core/services.js';
import { FONT_BODY, DEPTH } from '../config/gameConfig.js';
import { drawIcon, hasIcon } from './Icons.js';

const ICON_GAP = 9;
const ICON_TO_FONT = 1.25;
const RADIUS = 14;
const HOVER_LIGHTEN = 22;
const PRESS_DARKEN = -25;
const SHADOW = { x: 2, y: 6, alpha: 0.28, color: 0x000000 };
const GHOST = { fillAlpha: 0.35, borderAlpha: 0.7, glossAlpha: 0.03 };
const GLOSS = { inset: 4, top: 3, heightRatio: 0.38, alpha: 0.12, bottomRadius: 4, color: 0xffffff };
const DEFAULTS = { width: 240, height: 56, fontSize: 20 };
const CHANNEL_MAX = 255;
const SQUISH = { pressed: 0.94, downMs: 70, upMs: 160 };

function shade(color, amount) {
  const parsed = Phaser.Display.Color.IntegerToColor(color);
  const red = Phaser.Math.Clamp(parsed.red + amount, 0, CHANNEL_MAX);
  const green = Phaser.Math.Clamp(parsed.green + amount, 0, CHANNEL_MAX);
  const blue = Phaser.Math.Clamp(parsed.blue + amount, 0, CHANNEL_MAX);
  return Phaser.Display.Color.GetColor(red, green, blue);
}

function palettes() {
  return {
    primary: { fill: theme.color('primary'), text: 'background', border: theme.color('primaryDark') },
    accent: { fill: theme.color('accent'), text: 'background', border: theme.color('accent') },
    danger: { fill: theme.color('danger'), text: 'background', border: theme.color('danger') },
    secondary: { fill: theme.color('panelAlt'), text: 'text', border: theme.color('wire') },
    ghost: { fill: theme.color('panel'), text: 'textDim', border: theme.color('wire') },
  };
}

export function makeButton(
  scene,
  {
    x,
    y,
    width = DEFAULTS.width,
    height = DEFAULTS.height,
    label,
    onClick,
    variant = 'primary',
    fontSize = DEFAULTS.fontSize,
    depth = DEPTH.controls,
    hint,
    icon,
  },
) {
  const root = scene.add.container(x, y).setDepth(depth);
  const graphics = scene.add.graphics();
  const iconGraphics = scene.add.graphics();
  const iconSize = Math.round(fontSize * ICON_TO_FONT);
  const all = palettes();
  let current = all[variant] ? variant : 'primary';
  let currentIcon = hasIcon(icon) ? icon : null;
  let hovered = false;

  const draw = (hover, pressed) => {
    const active = all[current];
    const ghost = current === 'ghost';
    const fill = pressed ? shade(active.fill, PRESS_DARKEN) : hover ? shade(active.fill, HOVER_LIGHTEN) : active.fill;
    const glossRadius = RADIUS - GLOSS.top;
    graphics.clear();
    graphics.fillStyle(SHADOW.color, SHADOW.alpha);
    graphics.fillRoundedRect(-width / 2 + SHADOW.x, -height / 2 + SHADOW.y, width, height, RADIUS);
    graphics.fillStyle(fill, ghost ? GHOST.fillAlpha : 1);
    graphics.fillRoundedRect(-width / 2, -height / 2, width, height, RADIUS);
    graphics.fillStyle(GLOSS.color, ghost ? GHOST.glossAlpha : GLOSS.alpha);
    graphics.fillRoundedRect(
      -width / 2 + GLOSS.inset,
      -height / 2 + GLOSS.top,
      width - GLOSS.inset * 2,
      height * GLOSS.heightRatio,
      { tl: glossRadius, tr: glossRadius, bl: GLOSS.bottomRadius, br: GLOSS.bottomRadius },
    );
    graphics.lineStyle(2, active.border, ghost ? GHOST.borderAlpha : 1);
    graphics.strokeRoundedRect(-width / 2, -height / 2, width, height, RADIUS);
  };

  const text = scene.add
    .text(0, 0, label, {
      fontFamily: FONT_BODY,
      fontSize: `${fontSize}px`,
      fontStyle: 'bold',
      color: theme.css(all[current].text),
      align: 'center',
    })
    .setOrigin(0.5);

  const layout = () => {
    const color = theme.color(all[current].text);
    text.setColor(theme.css(all[current].text));
    if (!currentIcon) {
      iconGraphics.clear().setVisible(false);
      text.setPosition(0, 0);
      return;
    }
    drawIcon(iconGraphics, currentIcon, iconSize, color).setVisible(true);
    const total = iconSize + ICON_GAP + text.width;
    iconGraphics.setPosition(-total / 2 + iconSize / 2, 0);
    text.setPosition(-total / 2 + iconSize + ICON_GAP + text.width / 2, 0);
  };

  draw(false, false);
  layout();

  const body = scene.add.container(0, 0, [graphics, iconGraphics, text]);
  let pressed = false;

  const squish = (scale) => {
    scene.tweens.killTweensOf(body);
    scene.tweens.add({
      targets: body,
      scaleX: scale,
      scaleY: scale,
      duration: scale < 1 ? SQUISH.downMs : SQUISH.upMs,
      ease: 'Back.easeOut',
    });
  };

  const zone = scene.add.zone(0, 0, width, height).setInteractive({ useHandCursor: true });
  zone.on('pointerover', () => {
    hovered = true;
    draw(true, false);
  });
  zone.on('pointerout', () => {
    hovered = false;
    pressed = false;
    draw(false, false);
    if (body.scaleX !== 1) squish(1);
  });
  zone.on('pointerdown', () => {
    pressed = true;
    draw(true, true);
    squish(SQUISH.pressed);
  });
  zone.on('pointerup', () => {
    if (!pressed) return;
    pressed = false;
    draw(hovered, false);
    squish(1);
    audio.unlock();
    audio.play('click');
    onClick?.();
  });

  if (hint && scene.tooltip) scene.tooltip.attach(zone, hint);

  root.add([body, zone]);
  root.setSize(width, height);
  root.labelText = text;
  root.zone = zone;
  root.setLabel = (value, nextIcon) => {
    text.setText(value);
    if (nextIcon !== undefined) currentIcon = hasIcon(nextIcon) ? nextIcon : null;
    layout();
    return root;
  };
  root.setVariant = (next) => {
    if (!all[next] || next === current) return root;
    current = next;
    draw(hovered, false);
    layout();
    return root;
  };
  return root;
}
