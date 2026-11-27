import { theme } from '../core/services.js';
import { createFace } from './CharacterArt.js';

function drawShelf(graphics, x, y, width) {
  graphics.fillStyle(0x6d4428, 1);
  graphics.fillRoundedRect(x, y, width, 12, 4);
  graphics.lineStyle(2, 0x2a1a10, 1);
  graphics.strokeRoundedRect(x, y, width, 12, 4);
  graphics.fillStyle(0x8a5a36, 1);
  graphics.fillRect(x + 16, y + 12, 8, 34);
  graphics.fillRect(x + width - 24, y + 12, 8, 34);

  const jarColors = [0x39e6a8, 0x4fc3f7, 0xf5c542, 0xba68c8];
  for (let index = 0; index < 4; index += 1) {
    const jarX = x + 24 + index * 46;
    graphics.fillStyle(0x1b2a3d, 0.9);
    graphics.fillRoundedRect(jarX, y - 34, 34, 34, 8);
    graphics.lineStyle(2, 0x9fb0d0, 0.35);
    graphics.strokeRoundedRect(jarX, y - 34, 34, 34, 8);
    graphics.fillStyle(jarColors[index], 0.65);
    graphics.fillRoundedRect(jarX + 4, y - 16, 26, 14, 5);
    graphics.fillStyle(0xeaf2ff, 0.25);
    graphics.fillRoundedRect(jarX + 7, y - 30, 8, 16, 3);
  }
}

function drawOscilloscope(graphics, x, y) {
  graphics.fillStyle(0x1b2536, 1);
  graphics.fillRoundedRect(x, y, 150, 90, 10);
  graphics.lineStyle(2, 0x0a0f1c, 1);
  graphics.strokeRoundedRect(x, y, 150, 90, 10);
  graphics.fillStyle(0x0b2d24, 1);
  graphics.fillRoundedRect(x + 12, y + 12, 92, 62, 6);
  graphics.lineStyle(2, theme.color('primary'), 0.8);
  graphics.beginPath();
  graphics.moveTo(x + 18, y + 48);
  graphics.lineTo(x + 30, y + 48);
  graphics.lineTo(x + 38, y + 30);
  graphics.lineTo(x + 48, y + 62);
  graphics.lineTo(x + 58, y + 42);
  graphics.lineTo(x + 70, y + 48);
  graphics.lineTo(x + 100, y + 48);
  graphics.strokePath();
  graphics.fillStyle(0xf5c542, 1);
  graphics.fillCircle(x + 124, y + 30, 7);
  graphics.fillStyle(0xff5f6d, 1);
  graphics.fillCircle(x + 124, y + 52, 7);
  graphics.fillStyle(0x39e6a8, 1);
  graphics.fillCircle(x + 124, y + 74, 7);
}

export function createLabScenery(
  scene,
  { width = scene.scale.width, height = scene.scale.height, vignette = true } = {},
) {
  const root = scene.add.container(0, 0).setDepth(0);

  const graphics = scene.add.graphics();
  graphics.fillGradientStyle(0x193552, 0x193552, 0x08111e, 0x08111e, 1);
  graphics.fillRect(0, 0, width, height);

  graphics.fillStyle(0x0c1a2c, 0.75);
  graphics.fillRect(0, height * 0.62, width, height * 0.38);

  const horizon = height * 0.62;
  graphics.lineStyle(2, 0x2a4a66, 0.35);
  for (let index = -7; index <= 7; index += 1) {
    graphics.lineBetween(width / 2 + index * 90, horizon, width / 2 + index * 230, height);
  }
  for (let index = 1; index <= 5; index += 1) {
    const y = horizon + (height - horizon) * (index / 5);
    graphics.lineBetween(0, y, width, y);
  }

  drawShelf(graphics, 70, 330, 240);
  drawShelf(graphics, width - 310, 330, 240);
  drawOscilloscope(graphics, 96, 356);
  drawOscilloscope(graphics, width - 290, 356);

  graphics.lineStyle(3, 0x0a0f1c, 0.9);
  graphics.lineBetween(480, 0, 500, 60);
  graphics.lineBetween(500, 60, 470, 130);
  graphics.lineBetween(820, 0, 800, 50);
  graphics.lineBetween(800, 50, 830, 120);
  graphics.lineStyle(2, 0x7f8c99, 0.5);
  graphics.lineBetween(480, 0, 500, 60);
  graphics.lineBetween(500, 60, 470, 130);
  graphics.lineBetween(820, 0, 800, 50);
  graphics.lineBetween(800, 50, 830, 120);

  const lampX = width * 0.5;
  graphics.fillStyle(0xf5c542, 0.06);
  graphics.fillTriangle(lampX - 30, 44, lampX + 30, 44, lampX + 190, height);
  graphics.fillTriangle(lampX - 30, 44, lampX + 30, 44, lampX - 190, height);
  graphics.fillStyle(0xf5c542, 0.12);
  graphics.fillCircle(lampX, 48, 92);
  graphics.fillStyle(0xf1f4f8, 0.9);
  graphics.fillRoundedRect(lampX - 26, 36, 52, 12, 4);
  graphics.fillStyle(0xf5c542, 1);
  graphics.fillEllipse(lampX, 52, 38, 14);

  root.add(graphics);

  const dust = [];
  for (let index = 0; index < 18; index += 1) {
    const mote = scene.add
      .circle(
        Phaser.Math.Between(60, width - 60),
        Phaser.Math.Between(80, height * 0.6),
        Phaser.Math.FloatBetween(1.5, 3),
        0xffe6b0,
        Phaser.Math.FloatBetween(0.15, 0.4),
      )
      .setDepth(2);
    dust.push(mote);
    scene.tweens.add({
      targets: mote,
      y: mote.y - Phaser.Math.Between(20, 60),
      x: mote.x + Phaser.Math.Between(-20, 20),
      alpha: 0.05,
      duration: Phaser.Math.Between(2600, 5200),
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  const vignetteKey = 'volt-vignette';
  if (vignette && !scene.textures.exists(vignetteKey)) {
    const texture = scene.textures.createCanvas(vignetteKey, width, height);
    if (texture) {
      const context = texture.getContext();
      const gradient = context.createRadialGradient(
        width / 2,
        height / 2,
        height * 0.22,
        width / 2,
        height / 2,
        height * 0.78,
      );
      gradient.addColorStop(0, 'rgba(0,0,0,0)');
      gradient.addColorStop(1, 'rgba(2,5,12,0.62)');
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);
      texture.refresh();
    }
  }
  if (vignette && scene.textures.exists(vignetteKey)) {
    scene.add.image(width / 2, height / 2, vignetteKey).setDepth(1).setAlpha(0.82);
  }

  return root;
}

export function createMonitor(scene, key, { x, y, width = 190, height = 130, depth = 6 } = {}) {
  const root = scene.add.container(x, y).setDepth(depth);
  const graphics = scene.add.graphics();
  graphics.fillStyle(0x1a2433, 1);
  graphics.fillRoundedRect(-width / 2, -height / 2, width, height, 14);
  graphics.lineStyle(3, 0x0a0f1c, 1);
  graphics.strokeRoundedRect(-width / 2, -height / 2, width, height, 14);
  graphics.fillStyle(0x0b2d33, 1);
  graphics.fillRoundedRect(-width / 2 + 14, -height / 2 + 14, width - 28, height - 42, 10);
  graphics.lineStyle(1, theme.color('primary'), 0.18);
  for (let index = 0; index < 6; index += 1) {
    const lineY = -height / 2 + 24 + index * 11;
    graphics.lineBetween(-width / 2 + 18, lineY, width / 2 - 18, lineY);
  }
  graphics.fillStyle(theme.color('primary'), 0.7);
  graphics.fillCircle(-width / 2 + 24, height / 2 - 15, 5);
  graphics.fillStyle(0xf5c542, 0.8);
  graphics.fillCircle(-width / 2 + 40, height / 2 - 15, 5);
  root.add(graphics);

  const face = createFace(scene, key);
  face.setScale(0.72);
  face.setPosition(0, -2);
  root.add(face);

  scene.tweens.add({
    targets: face,
    y: 0,
    duration: 1800,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  });

  return root;
}
