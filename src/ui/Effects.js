import { theme } from '../core/services.js';
import { DEPTH, FULL_TURN } from '../config/gameConfig.js';

const CONFETTI = {
  count: 90,
  originY: 0.45,
  width: { min: 6, max: 12 },
  height: { min: 4, max: 8 },
  power: { min: 180, max: 520 },
  verticalDamping: 0.8,
  fall: { min: 260, max: 460 },
  spin: 540,
  duration: { min: 1300, max: 2200 },
  extraColors: [0x7bb6ff, 0xff9ff3, 0xffffff],
};

export function burstConfetti(
  scene,
  { x = scene.scale.width / 2, y = scene.scale.height * CONFETTI.originY, count = CONFETTI.count, depth = DEPTH.confetti } = {},
) {
  const colors = [theme.color('primary'), theme.color('accent'), theme.color('danger'), ...CONFETTI.extraColors];
  const pieces = [];
  for (let index = 0; index < count; index += 1) {
    const piece = scene.add
      .rectangle(
        x,
        y,
        Phaser.Math.Between(CONFETTI.width.min, CONFETTI.width.max),
        Phaser.Math.Between(CONFETTI.height.min, CONFETTI.height.max),
        Phaser.Utils.Array.GetRandom(colors),
      )
      .setDepth(depth)
      .setAngle(Phaser.Math.Between(0, FULL_TURN));
    const angle = Phaser.Math.FloatBetween(-Math.PI, 0);
    const power = Phaser.Math.Between(CONFETTI.power.min, CONFETTI.power.max);
    scene.tweens.add({
      targets: piece,
      x: x + Math.cos(angle) * power,
      y: y + Math.sin(angle) * power * CONFETTI.verticalDamping + Phaser.Math.Between(CONFETTI.fall.min, CONFETTI.fall.max),
      angle: piece.angle + Phaser.Math.Between(-CONFETTI.spin, CONFETTI.spin),
      alpha: 0,
      duration: Phaser.Math.Between(CONFETTI.duration.min, CONFETTI.duration.max),
      ease: 'Quad.easeIn',
      onComplete: () => piece.destroy(),
    });
    pieces.push(piece);
  }
  return pieces;
}
