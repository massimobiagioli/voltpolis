import { theme } from '../core/services.js';

const INK_ALPHA = { help: 0.85, eraser: 0.8 };

const DRAWERS = {
  check(g, s, color) {
    g.lineStyle(s * 0.18, color, 1);
    g.beginPath();
    g.moveTo(-s * 0.36, 0);
    g.lineTo(-s * 0.1, s * 0.28);
    g.lineTo(s * 0.4, -s * 0.3);
    g.strokePath();
  },
  help(g, s, color) {
    g.fillStyle(color, 1);
    g.fillRoundedRect(-s * 0.48, -s * 0.4, s * 0.96, s * 0.64, s * 0.16);
    g.fillTriangle(-s * 0.26, s * 0.2, -s * 0.02, s * 0.2, -s * 0.34, s * 0.46);
    g.fillStyle(theme.color('background'), INK_ALPHA.help);
    [-0.22, 0, 0.22].forEach((dx) => g.fillCircle(s * dx, -s * 0.08, s * 0.07));
  },
  bulb(g, s, color) {
    g.fillStyle(color, 1);
    g.fillCircle(0, -s * 0.12, s * 0.3);
    g.fillRect(-s * 0.14, s * 0.1, s * 0.28, s * 0.18);
    g.fillRoundedRect(-s * 0.13, s * 0.31, s * 0.26, s * 0.1, s * 0.04);
    g.lineStyle(s * 0.07, color, 1);
    g.lineBetween(-s * 0.46, -s * 0.12, -s * 0.38, -s * 0.12);
    g.lineBetween(s * 0.38, -s * 0.12, s * 0.46, -s * 0.12);
    g.lineBetween(0, -s * 0.5, 0, -s * 0.46);
  },
  eraser(g, s, color) {
    const half = s * 0.24;
    const points = (from, to) => {
      const angle = -Math.PI / 4;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return [
        [from, -half],
        [to, -half],
        [to, half],
        [from, half],
      ].map(([x, y]) => new Phaser.Geom.Point(x * cos - y * sin, x * sin + y * cos));
    };
    g.fillStyle(color, 1);
    g.fillPoints(points(-s * 0.46, s * 0.02), true);
    g.fillStyle(theme.color('danger'), 1);
    g.fillPoints(points(s * 0.02, s * 0.46), true);
    g.lineStyle(s * 0.06, theme.color('background'), INK_ALPHA.eraser);
    g.strokePoints(points(-s * 0.46, s * 0.46), true);
  },
  play(g, s, color) {
    g.lineStyle(s * 0.1, color, 1);
    g.strokeCircle(0, 0, s * 0.44);
    g.fillStyle(color, 1);
    g.fillTriangle(-s * 0.12, -s * 0.22, -s * 0.12, s * 0.22, s * 0.24, 0);
  },
  reset(g, s, color) {
    g.lineStyle(s * 0.13, color, 1);
    g.beginPath();
    g.arc(0, 0, s * 0.32, Phaser.Math.DegToRad(-30), Phaser.Math.DegToRad(250));
    g.strokePath();
    const angle = Phaser.Math.DegToRad(-30);
    const tipX = Math.cos(angle) * s * 0.32;
    const tipY = Math.sin(angle) * s * 0.32;
    g.fillStyle(color, 1);
    g.fillTriangle(tipX - s * 0.2, tipY - s * 0.08, tipX + s * 0.16, tipY - s * 0.14, tipX + s * 0.02, tipY + s * 0.2);
  },
  wand(g, s, color) {
    g.lineStyle(s * 0.13, color, 1);
    g.lineBetween(-s * 0.4, s * 0.4, s * 0.12, -s * 0.12);
    g.fillStyle(color, 1);
    const star = (cx, cy, r) => {
      const points = [];
      for (let index = 0; index < 8; index += 1) {
        const radius = index % 2 === 0 ? r : r * 0.4;
        const angle = (Math.PI / 4) * index - Math.PI / 2;
        points.push(new Phaser.Geom.Point(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius));
      }
      g.fillPoints(points, true);
    };
    star(s * 0.26, -s * 0.26, s * 0.24);
    star(-s * 0.2, -s * 0.36, s * 0.12);
    star(s * 0.38, s * 0.2, s * 0.1);
  },
  back(g, s, color) {
    g.lineStyle(s * 0.15, color, 1);
    g.lineBetween(-s * 0.3, 0, s * 0.38, 0);
    g.beginPath();
    g.moveTo(-s * 0.02, -s * 0.3);
    g.lineTo(-s * 0.34, 0);
    g.lineTo(-s * 0.02, s * 0.3);
    g.strokePath();
  },
  untangle(g, s, color) {
    g.lineStyle(s * 0.1, color, 1);
    [-0.2, 0.2].forEach((offset, row) => {
      const points = [];
      for (let index = 0; index <= 12; index += 1) {
        const t = index / 12;
        const wave = t < 0.5 ? Math.sin(t * Math.PI * 4 + row * Math.PI) * s * 0.16 * (1 - t * 2) : 0;
        points.push(new Phaser.Geom.Point(-s * 0.46 + t * s * 0.8, s * offset + wave));
      }
      g.strokePoints(points, false);
    });
    g.fillStyle(color, 1);
    g.fillTriangle(s * 0.3, -s * 0.34, s * 0.3, -s * 0.06, s * 0.48, -s * 0.2);
    g.fillTriangle(s * 0.3, s * 0.06, s * 0.3, s * 0.34, s * 0.48, s * 0.2);
  },
  bolt(g, s, color) {
    g.fillStyle(color, 1);
    g.fillPoints(
      [
        [0.1, -0.48],
        [-0.3, 0.06],
        [-0.04, 0.06],
        [-0.12, 0.48],
        [0.3, -0.1],
        [0.04, -0.1],
      ].map(([x, y]) => new Phaser.Geom.Point(x * s, y * s)),
      true,
    );
  },
  cart(g, s, color) {
    g.lineStyle(s * 0.1, color, 1);
    g.beginPath();
    g.moveTo(-s * 0.48, -s * 0.36);
    g.lineTo(-s * 0.32, -s * 0.36);
    g.lineTo(-s * 0.18, s * 0.16);
    g.lineTo(s * 0.34, s * 0.16);
    g.lineTo(s * 0.46, -s * 0.2);
    g.lineTo(-s * 0.26, -s * 0.2);
    g.strokePath();
    g.fillStyle(color, 1);
    g.fillCircle(-s * 0.12, s * 0.36, s * 0.09);
    g.fillCircle(s * 0.28, s * 0.36, s * 0.09);
  },
  drawer(g, s, color) {
    g.lineStyle(s * 0.1, color, 1);
    g.strokeRoundedRect(-s * 0.46, -s * 0.34, s * 0.92, s * 0.68, s * 0.1);
    g.lineBetween(-s * 0.46, 0, s * 0.46, 0);
    g.fillStyle(color, 1);
    g.fillRoundedRect(-s * 0.14, -s * 0.2, s * 0.28, s * 0.08, s * 0.03);
    g.fillRoundedRect(-s * 0.14, s * 0.12, s * 0.28, s * 0.08, s * 0.03);
  },
};

export function hasIcon(name) {
  return Boolean(DRAWERS[name]);
}

export function drawIcon(graphics, name, size, color) {
  graphics.clear();
  DRAWERS[name]?.(graphics, size, color);
  return graphics;
}

