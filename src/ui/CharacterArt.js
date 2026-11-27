import { theme } from '../core/services.js';
import { DEPTH } from '../config/gameConfig.js';

const ART = {
  outline: 0x0a0f1c,
  skin: 0xf1c6a0,
  skinShade: 0xd9a37a,
  skinLight: 0xffd9b8,
  zakHair: 0xf4cf55,
  zakHairDark: 0xcf9f2f,
  frankieHair: 0x7d5a44,
  frankieBeard: 0x5e4536,
  sparksHair: 0xf1f4f8,
  sparksHairShade: 0xcdd6e0,
  catCream: 0xf5e6c8,
  catDark: 0x4a3b35,
  catPink: 0xf2a0b4,
  catEye: 0x57c7ff,
  shirtZak: 0x2ec4b6,
  shirtZakDark: 0x1c9186,
  shirtFrankie: 0xb84a4a,
  shirtFrankieLine: 0xf1dcc0,
  coat: 0xeef3f7,
  coatShade: 0xc6d3de,
  bow: 0x9b5de5,
  metal: 0xb9c6d2,
  metalDark: 0x74828f,
  pants: 0x33496b,
  shoe: 0x232838,
  wood: 0x8a5a36,
  glass: 0x9fd8ff,
};

function rrect(graphics, x, y, width, height, radius, fill, { stroke = ART.outline, line = 3 } = {}) {
  graphics.fillStyle(fill, 1);
  graphics.fillRoundedRect(x, y, width, height, radius);
  if (line > 0) {
    graphics.lineStyle(line, stroke, 1);
    graphics.strokeRoundedRect(x, y, width, height, radius);
  }
}

function disc(graphics, x, y, radius, fill, { stroke = ART.outline, line = 3 } = {}) {
  graphics.fillStyle(fill, 1);
  graphics.fillCircle(x, y, radius);
  if (line > 0) {
    graphics.lineStyle(line, stroke, 1);
    graphics.strokeCircle(x, y, radius);
  }
}

function spike(graphics, points, fill, { stroke = ART.outline, line = 2 } = {}) {
  graphics.fillStyle(fill, 1);
  graphics.fillTriangle(points[0], points[1], points[2], points[3], points[4], points[5]);
  if (line > 0) {
    graphics.lineStyle(line, stroke, 1);
    graphics.strokeTriangle(points[0], points[1], points[2], points[3], points[4], points[5]);
  }
}

function eye(graphics, x, y, radius = 9, pupil = 4.5) {
  graphics.fillStyle(0xffffff, 1);
  graphics.fillEllipse(x, y, radius * 2, radius * 2.2);
  graphics.lineStyle(2, ART.outline, 1);
  graphics.strokeEllipse(x, y, radius * 2, radius * 2.2);
  graphics.fillStyle(ART.outline, 1);
  graphics.fillCircle(x + 1, y + 1, pupil);
  graphics.fillStyle(0xffffff, 0.9);
  graphics.fillCircle(x - 2, y - 2, pupil * 0.35);
}

function smile(graphics, y, radius = 12, color = ART.outline) {
  graphics.lineStyle(3, color, 1);
  graphics.beginPath();
  graphics.arc(0, y, radius, 0.18 * Math.PI, 0.82 * Math.PI);
  graphics.strokePath();
}


function hairBlob(graphics, cx, cy, rx, ry, color, { bumps = 8, amplitude = 6, phase = 0, line = 3 } = {}) {
  const points = [];
  const steps = 72;
  for (let index = 0; index <= steps; index += 1) {
    const angle = (index / steps) * Math.PI * 2;
    const wobble = 1 + (amplitude / 100) * Math.sin(angle * bumps + phase);
    points.push({ x: cx + Math.cos(angle) * rx * wobble, y: cy + Math.sin(angle) * ry * wobble });
  }
  graphics.fillStyle(color, 1);
  graphics.beginPath();
  graphics.moveTo(points[0].x, points[0].y);
  for (let index = 1; index < points.length; index += 1) {
    graphics.lineTo(points[index].x, points[index].y);
  }
  graphics.closePath();
  graphics.fillPath();
  if (line > 0) {
    graphics.lineStyle(line, ART.outline, 1);
    graphics.strokePath();
  }
}

function hairTuft(graphics, x, y, rx, ry, color, alpha = 1) {
  graphics.fillStyle(color, alpha);
  graphics.fillEllipse(x, y, rx * 2, ry * 2);
}

function hairStrand(graphics, points, color, width = 2, alpha = 0.8) {
  graphics.lineStyle(width, color, alpha);
  for (let index = 1; index < points.length; index += 1) {
    graphics.lineBetween(points[index - 1][0], points[index - 1][1], points[index][0], points[index][1]);
  }
}

function drawZak(graphics) {
  hairBlob(graphics, 0, -18, 52, 52, ART.zakHair, { bumps: 8, amplitude: 7, phase: 0.4 });
  hairTuft(graphics, -36, -52, 11, 14, ART.zakHair);
  hairTuft(graphics, -14, -62, 10, 13, ART.zakHair);
  hairTuft(graphics, 10, -64, 11, 13, ART.zakHair);
  hairTuft(graphics, 34, -52, 10, 13, ART.zakHair);

  rrect(graphics, -14, 34, 28, 28, 10, ART.skin);
  rrect(graphics, -39, -48, 78, 92, 30, ART.skin);
  disc(graphics, -41, -2, 9, ART.skin);
  disc(graphics, 41, -2, 9, ART.skin);

  hairTuft(graphics, -24, -34, 15, 19, ART.zakHair);
  hairTuft(graphics, 0, -40, 17, 22, ART.zakHair);
  hairTuft(graphics, 24, -34, 15, 19, ART.zakHair);
  hairTuft(graphics, -39, -20, 10, 14, ART.zakHair);
  hairTuft(graphics, 39, -18, 10, 13, ART.zakHair);
  graphics.fillStyle(0xfff0a3, 0.5);
  graphics.fillEllipse(-14, -52, 20, 9);
  graphics.fillEllipse(13, -56, 13, 7);
  hairStrand(graphics, [[-31, -44], [-22, -30], [-10, -24]], ART.zakHairDark, 2, 0.75);
  hairStrand(graphics, [[9, -47], [17, -33], [27, -26]], ART.zakHairDark, 2, 0.75);

  graphics.lineStyle(3, ART.skinShade, 1);
  graphics.lineBetween(-25, 10, -16, 22);
  graphics.lineBetween(25, 10, 16, 22);

  eye(graphics, -17, -5, 9);
  eye(graphics, 17, -5, 9);

  graphics.lineStyle(3, ART.zakHairDark, 1);
  graphics.lineBetween(-26, -21, -8, -18);
  graphics.lineBetween(8, -18, 26, -21);

  graphics.fillStyle(0x1a2433, 0.55);
  graphics.fillRoundedRect(-31, -16, 25, 21, 7);
  graphics.fillRoundedRect(6, -16, 25, 21, 7);
  graphics.lineStyle(3, ART.outline, 1);
  graphics.strokeRoundedRect(-31, -16, 25, 21, 7);
  graphics.strokeRoundedRect(6, -16, 25, 21, 7);
  graphics.lineBetween(-6, -6, 6, -6);
  graphics.lineBetween(-31, -8, -41, -10);
  graphics.lineBetween(31, -8, 41, -10);
  graphics.lineStyle(2, 0xffffff, 0.5);
  graphics.lineBetween(-27, -12, -20, -12);
  graphics.lineBetween(10, -12, 17, -12);

  graphics.lineStyle(2, ART.skinShade, 1);
  graphics.lineBetween(0, 4, 0, 11);
  smile(graphics, 20, 13);

  graphics.fillStyle(ART.skinShade, 0.6);
  graphics.fillCircle(-24, 14, 1.6);
  graphics.fillCircle(-18, 17, 1.6);
  graphics.fillCircle(-27, 19, 1.6);
}

function drawFrankie(graphics) {
  hairBlob(graphics, 0, -18, 47, 45, ART.frankieHair, { bumps: 6, amplitude: 4, phase: 0.8 });

  rrect(graphics, -14, 34, 28, 28, 10, ART.skin);
  rrect(graphics, -40, -48, 80, 94, 30, ART.skin);
  disc(graphics, -42, -2, 9, ART.skin);
  disc(graphics, 42, -2, 9, ART.skin);

  hairTuft(graphics, -24, -36, 13, 11, ART.frankieHair);
  hairTuft(graphics, 0, -41, 15, 11, ART.frankieHair);
  hairTuft(graphics, 22, -36, 13, 11, ART.frankieHair);
  hairTuft(graphics, -42, -8, 8, 15, ART.frankieHair);
  hairTuft(graphics, 42, -8, 8, 15, ART.frankieHair);
  graphics.fillStyle(0x9c7b62, 0.5);
  graphics.fillEllipse(-13, -52, 17, 8);
  hairStrand(graphics, [[-30, -45], [-24, -34], [-16, -28]], 0x9c7b62, 2, 0.7);

  rrect(graphics, -36, 4, 72, 48, 22, ART.frankieBeard);
  rrect(graphics, -38, -6, 10, 24, 4, ART.frankieBeard);
  rrect(graphics, 28, -6, 10, 24, 4, ART.frankieBeard);

  eye(graphics, -17, -6, 8, 4);
  eye(graphics, 17, -6, 8, 4);

  graphics.lineStyle(3, ART.frankieHair, 1);
  graphics.lineBetween(-27, -22, -8, -19);
  graphics.lineBetween(8, -19, 27, -22);
  graphics.lineStyle(3, ART.outline, 1);
  graphics.strokeCircle(-18, -5, 14);
  graphics.strokeCircle(18, -5, 14);
  graphics.lineBetween(-4, -5, 4, -5);
  graphics.lineBetween(-32, -7, -41, -10);
  graphics.lineBetween(32, -7, 41, -10);

  graphics.fillStyle(ART.skinShade, 1);
  graphics.fillEllipse(0, 25, 30, 12);
  graphics.fillStyle(ART.frankieHair, 1);
  graphics.fillEllipse(-10, 14, 18, 9);
  graphics.fillEllipse(10, 14, 18, 9);
  smile(graphics, 25, 9);

  graphics.lineStyle(2, ART.skinShade, 1);
  graphics.lineBetween(0, 2, 0, 11);
}

function drawSparks(graphics) {
  hairBlob(graphics, 0, -16, 58, 58, ART.sparksHair, { bumps: 10, amplitude: 9, phase: 0.2 });
  [
    [-54, -34, 10, 12],
    [-43, -56, 11, 14],
    [-19, -70, 13, 15],
    [8, -70, 12, 14],
    [34, -60, 11, 13],
    [54, -40, 10, 12],
    [60, -14, 9, 10],
    [-58, -10, 9, 10],
  ].forEach(([x, y, rx, ry]) => hairTuft(graphics, x, y, rx, ry, ART.sparksHair));

  rrect(graphics, -14, 34, 28, 28, 10, ART.skin);
  rrect(graphics, -40, -48, 80, 94, 30, ART.skin);
  disc(graphics, -42, -2, 9, ART.skin);
  disc(graphics, 42, -2, 9, ART.skin);

  hairTuft(graphics, -22, -36, 13, 17, ART.sparksHair);
  hairTuft(graphics, 0, -42, 14, 19, ART.sparksHair);
  hairTuft(graphics, 22, -36, 13, 17, ART.sparksHair);
  graphics.fillStyle(ART.sparksHairShade, 0.45);
  graphics.fillEllipse(-18, -52, 18, 8);
  hairStrand(graphics, [[-34, -46], [-24, -30], [-12, -24]], ART.sparksHairShade, 2, 0.8);
  hairStrand(graphics, [[10, -48], [18, -34], [28, -27]], ART.sparksHairShade, 2, 0.8);

  eye(graphics, -18, -6, 8, 4);
  eye(graphics, 18, -6, 8, 4);

  graphics.lineStyle(4, ART.sparksHairShade, 1);
  graphics.lineBetween(-29, -24, -9, -20);
  graphics.lineBetween(9, -20, 29, -24);
  graphics.lineStyle(3, ART.outline, 1);
  graphics.strokeCircle(-18, -5, 15);
  graphics.strokeCircle(18, -5, 15);
  graphics.lineBetween(-3, -5, 3, -5);
  graphics.lineBetween(-33, -7, -42, -10);
  graphics.lineBetween(33, -7, 42, -10);

  graphics.lineStyle(2, ART.skinShade, 1);
  graphics.lineBetween(0, 2, 0, 10);
  smile(graphics, 18, 17);
  graphics.lineStyle(2, 0xffffff, 0.85);
  graphics.lineBetween(-8, 24, 8, 24);
}

function drawLince(graphics) {
  spike(graphics, [-36, -20, -46, -62, -16, -44], ART.catDark);
  spike(graphics, [16, -44, 46, -62, 36, -20], ART.catDark);
  spike(graphics, [-32, -30, -38, -54, -22, -42], ART.catPink, { line: 1 });
  spike(graphics, [22, -42, 38, -54, 32, -30], ART.catPink, { line: 1 });

  disc(graphics, 0, 0, 40, ART.catCream);
  graphics.fillStyle(ART.catDark, 1);
  graphics.fillEllipse(0, 6, 56, 32);
  graphics.fillStyle(ART.catCream, 1);
  graphics.fillEllipse(0, 22, 38, 24);
  graphics.lineStyle(2, ART.outline, 0.6);
  graphics.strokeEllipse(0, 22, 38, 24);

  graphics.fillStyle(ART.catEye, 1);
  graphics.fillEllipse(-16, -1, 19, 13);
  graphics.fillEllipse(16, -1, 19, 13);
  graphics.lineStyle(2, ART.outline, 1);
  graphics.strokeEllipse(-16, -1, 19, 13);
  graphics.strokeEllipse(16, -1, 19, 13);
  graphics.fillStyle(ART.outline, 1);
  graphics.fillEllipse(-15, -1, 5, 11);
  graphics.fillEllipse(17, -1, 5, 11);
  graphics.fillStyle(0xffffff, 0.9);
  graphics.fillCircle(-18, -4, 1.8);
  graphics.fillCircle(14, -4, 1.8);

  spike(graphics, [-5, 12, 5, 12, 0, 18], ART.catPink, { line: 1 });
  graphics.lineStyle(2, ART.outline, 1);
  graphics.beginPath();
  graphics.moveTo(0, 18);
  graphics.lineTo(0, 22);
  graphics.moveTo(0, 22);
  graphics.arc(-6, 22, 6, 0, Math.PI);
  graphics.moveTo(0, 22);
  graphics.arc(6, 22, 6, 0, Math.PI);
  graphics.strokePath();

  graphics.lineStyle(1.5, 0xffffff, 0.8);
  graphics.lineBetween(-18, 22, -38, 18);
  graphics.lineBetween(-18, 26, -38, 28);
  graphics.lineBetween(18, 22, 38, 18);
  graphics.lineBetween(18, 26, 38, 28);
}

function drawRegia(graphics) {
  rrect(graphics, -42, -26, 84, 58, 8, 0x2a3446);
  graphics.fillStyle(0xf1f4f8, 1);
  graphics.fillRect(-42, -26, 84, 12);
  graphics.lineStyle(3, ART.outline, 1);
  graphics.lineBetween(-42, -14, 42, -14);
  for (let index = 0; index < 4; index += 1) {
    graphics.fillStyle(index % 2 === 0 ? ART.outline : 0xf1f4f8, 1);
    graphics.fillTriangle(-40 + index * 20, -26, -30 + index * 20, -14, -50 + index * 20, -14);
  }
  graphics.lineStyle(3, 0x9b5de5, 1);
  graphics.lineBetween(-34, -4, 34, -4);
  graphics.lineBetween(-34, 6, 20, 6);
}

export function createFace(scene, key) {
  const root = scene.add.container(0, 0);
  const graphics = scene.add.graphics();
  root.add(graphics);

  if (key === 'zak' || key === 'frankie' || key === 'sparks') {
    if (key === 'zak') drawZak(graphics);
    if (key === 'frankie') drawFrankie(graphics);
    if (key === 'sparks') drawSparks(graphics);
  } else if (key === 'lince') {
    drawLince(graphics);
  } else {
    drawRegia(graphics);
  }

  return root;
}

function drawBody(scene, key) {
  const g = scene.add.graphics();

  if (key === 'lince') {
    g.fillStyle(0x000000, 0.28);
    g.fillEllipse(0, -6, 110, 20);
    g.lineStyle(16, ART.catDark, 1);
    for (let index = 0; index < 12; index += 1) {
      const t = index / 11;
      const x = -34 - 48 * t + 22 * t * t;
      const y = -52 - 34 * t + 14 * t * t;
      const t2 = (index + 1) / 11;
      const x2 = -34 - 48 * t2 + 22 * t2 * t2;
      const y2 = -52 - 34 * t2 + 14 * t2 * t2;
      g.lineBetween(x, y, x2, y2);
    }
    g.fillStyle(ART.catCream, 1);
    g.fillEllipse(0, -52, 104, 112);
    g.lineStyle(3, ART.outline, 1);
    g.strokeEllipse(0, -52, 104, 112);
    g.fillStyle(ART.catDark, 1);
    g.fillRoundedRect(-30, -58, 18, 52, 9);
    g.fillRoundedRect(12, -58, 18, 52, 9);
    g.lineStyle(3, ART.outline, 1);
    g.strokeRoundedRect(-30, -58, 18, 52, 9);
    g.strokeRoundedRect(12, -58, 18, 52, 9);
    return g;
  }

  g.fillStyle(0x000000, 0.28);
  g.fillEllipse(0, -6, 96, 18);
  rrect(g, -30, -82, 24, 70, 9, ART.pants);
  rrect(g, 6, -82, 24, 70, 9, ART.pants);
  rrect(g, -38, -18, 36, 16, 7, ART.shoe);
  rrect(g, 2, -18, 36, 16, 7, ART.shoe);

  if (key === 'zak') {
    g.lineStyle(16, ART.skin, 1);
    g.lineBetween(-34, -136, -54, -94);
    g.lineBetween(34, -136, 66, -176);
    disc(g, -56, -90, 10, ART.skin);
    disc(g, 70, -182, 11, ART.skin);
    rrect(g, -42, -150, 84, 92, 22, ART.shirtZak);
    rrect(g, -52, -148, 20, 46, 10, ART.shirtZakDark);
    rrect(g, 32, -148, 20, 46, 10, ART.shirtZakDark);
    g.fillStyle(ART.shirtZakDark, 1);
    g.fillTriangle(-16, -148, 0, -126, 16, -148);
    rrect(g, -15, -122, 30, 22, 5, 0x162334);
    g.lineStyle(2, ART.shirtZak, 1);
    g.lineBetween(-9, -116, 9, -116);
    g.lineBetween(-9, -110, 4, -110);
    g.fillStyle(ART.skinShade, 0.5);
    g.fillCircle(-24, -96, 2);
    g.fillCircle(22, -96, 2);
  }

  if (key === 'frankie') {
    g.lineStyle(16, ART.skin, 1);
    g.lineBetween(-34, -138, -56, -96);
    g.lineBetween(34, -138, 56, -96);
    disc(g, -58, -92, 10, ART.skin);
    disc(g, 58, -92, 10, ART.skin);
    rrect(g, -46, -154, 92, 96, 22, ART.shirtFrankie);
    g.lineStyle(2, ART.shirtFrankieLine, 0.55);
    for (let index = 0; index < 5; index += 1) {
      g.lineBetween(-46, -140 + index * 20, 46, -140 + index * 20);
    }
    for (let index = 0; index < 5; index += 1) {
      g.lineBetween(-38 + index * 19, -154, -38 + index * 19, -58);
    }
    g.fillStyle(ART.shirtFrankieLine, 1);
    g.fillTriangle(-16, -152, 0, -130, 16, -152);
    g.lineStyle(6, ART.metalDark, 1);
    g.lineBetween(60, -100, 76, -128);
    disc(g, 60, -98, 12, ART.metal);
    g.fillStyle(ART.outline, 1);
    g.fillCircle(60, -98, 5);
  }

  if (key === 'sparks') {
    g.lineStyle(16, ART.coat, 1);
    g.lineBetween(-36, -140, -62, -98);
    g.lineBetween(36, -140, 62, -98);
    disc(g, -64, -94, 10, ART.skin);
    disc(g, 64, -94, 10, ART.skin);
    rrect(g, -48, -162, 96, 116, 20, ART.coat);
    g.lineStyle(2, ART.coatShade, 1);
    g.lineBetween(0, -156, 0, -52);
    g.lineBetween(-44, -110, 44, -110);
    g.fillStyle(ART.coatShade, 1);
    g.fillTriangle(-44, -160, -16, -160, -26, -128);
    g.fillTriangle(44, -160, 16, -160, 26, -128);
    g.fillStyle(ART.bow, 1);
    g.fillTriangle(-14, -142, 0, -134, -14, -126);
    g.fillTriangle(14, -142, 0, -134, 14, -126);
    disc(g, 0, -134, 4, ART.bow, { line: 1 });
    disc(g, 0, -92, 4, ART.outline, { line: 0 });
    disc(g, 0, -74, 4, ART.outline, { line: 0 });
    disc(g, 64, -96, 12, theme.color('primary'), { stroke: ART.outline, line: 2 });
    g.lineStyle(2, theme.color('primary'), 0.45);
    g.strokeCircle(64, -96, 20);
  }

  return g;
}

const REACTION = {
  winceAngle: 6,
  winceMs: 60,
  winceRepeat: 3,
  cheerLift: 30,
  hopLift: 12,
  jumpMs: 160,
  cheerRepeat: 2,
};
const FACE_Y = { lince: -130, default: -170 };
const IDLE = { lift: 3, minMs: 1500, maxMs: 2100 };
const PORTRAIT = { size: 150, radius: 18, borderAlpha: 0.8, haloAlpha: 0.12, haloY: -0.04, haloRadius: 0.4, faceSize: 155, faceY: 0.1 };

export class CharacterArt {
  constructor(scene, key, { x = 0, y = 0, scale = 1, depth = DEPTH.characters, flip = false, idle = true } = {}) {
    this.scene = scene;
    this.key = key;
    this.container = scene.add.container(x, y).setDepth(depth);
    this.container.setScale(flip ? -scale : scale, scale);

    const body = drawBody(scene, key);
    this.container.add(body);

    const face = createFace(scene, key);
    face.setPosition(0, FACE_Y[key] ?? FACE_Y.default);
    this.container.add(face);
    this.face = face;
    this.faceY = face.y;

    this.idleTween = null;
    if (idle) {
      this.idleTween = scene.tweens.add({
        targets: this.container,
        y: y - IDLE.lift,
        duration: Phaser.Math.Between(IDLE.minMs, IDLE.maxMs),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  setVisible(visible) {
    this.container.setVisible(visible);
    return this;
  }

  react(kind = 'cheer', delay = 0) {
    if (!this.container.active) return;
    this.reactTween?.stop();
    this.container.setAngle(0);
    this.face.y = this.faceY;
    if (kind === 'wince') {
      this.reactTween = this.scene.tweens.add({
        targets: this.container,
        angle: { from: -REACTION.winceAngle, to: REACTION.winceAngle },
        duration: REACTION.winceMs,
        delay,
        yoyo: true,
        repeat: REACTION.winceRepeat,
        onComplete: () => this.container.setAngle(0),
      });
      return;
    }
    const hop = kind === 'hop';
    this.reactTween = this.scene.tweens.add({
      targets: this.face,
      y: this.faceY - (hop ? REACTION.hopLift : REACTION.cheerLift),
      duration: REACTION.jumpMs,
      delay,
      yoyo: true,
      repeat: hop ? 0 : REACTION.cheerRepeat,
      ease: 'Quad.easeOut',
    });
  }

  makeTappable(onTap, { width, height }) {
    const zone = this.scene.add.zone(0, -height / 2, width, height).setInteractive({ useHandCursor: true });
    let pressed = false;
    zone.on('pointerdown', () => {
      pressed = true;
    });
    zone.on('pointerout', () => {
      pressed = false;
    });
    zone.on('pointerup', () => {
      if (!pressed) return;
      pressed = false;
      onTap?.();
    });
    this.container.add(zone);
    return zone;
  }

  destroy() {
    this.reactTween?.stop();
    this.scene.tweens.killTweensOf(this.container);
    this.scene.tweens.killTweensOf(this.face);
    this.container.destroy(true);
  }
}

export function createPortrait(scene, key, { size = PORTRAIT.size, accent = null } = {}) {
  const root = scene.add.container(0, 0);
  const graphics = scene.add.graphics();
  graphics.fillStyle(theme.color('panelAlt'), 1);
  graphics.fillRoundedRect(-size / 2, -size / 2, size, size, PORTRAIT.radius);
  graphics.lineStyle(3, accent ?? theme.color('accent'), PORTRAIT.borderAlpha);
  graphics.strokeRoundedRect(-size / 2, -size / 2, size, size, PORTRAIT.radius);
  graphics.fillStyle(theme.color('primary'), PORTRAIT.haloAlpha);
  graphics.fillCircle(0, size * PORTRAIT.haloY, size * PORTRAIT.haloRadius);
  root.add(graphics);

  const face = createFace(scene, key);
  face.setScale(size / PORTRAIT.faceSize);
  face.setPosition(0, size * PORTRAIT.faceY);
  root.add(face);

  return root;
}
