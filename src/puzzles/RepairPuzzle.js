import { theme, audio } from '../core/services.js';
import { FONT_BODY, DEPTH } from '../config/gameConfig.js';

export class RepairPuzzle {
  constructor(scene, area, mission, { onSolved, onFailed } = {}) {
    this.scene = scene;
    this.area = area;
    this.mission = mission;
    this.onSolved = onSolved;
    this.onFailed = onFailed;
    this.total = mission.repair?.cables ?? 3;
    this.broken = mission.repair?.broken ?? 1;
    this.fixed = false;
    this.locked = false;
    this.destroyed = false;
    this.cables = [];

    this.root = scene.add.container(0, 0).setDepth(DEPTH.repair);
    this.build();
  }

  build() {
    const { x, y, width, height } = this.area;
    const graphics = this.scene.add.graphics();
    graphics.fillStyle(theme.color('backgroundAlt'), 0.7);
    graphics.fillRoundedRect(x, y, width, height, 18);
    graphics.lineStyle(2, theme.color('panelAlt'), 1);
    graphics.strokeRoundedRect(x, y, width, height, 18);
    this.root.add(graphics);

    const title = this.scene.add.text(x + 18, y + 12, 'PANNELLO CAVI', {
      fontFamily: FONT_BODY,
      fontSize: '13px',
      fontStyle: 'bold',
      color: theme.css('textDim'),
    });
    this.root.add(title);

    const spacing = (height - 80) / this.total;
    for (let index = 0; index < this.total; index += 1) {
      const cableY = y + 60 + spacing * (index + 0.5);
      const startX = x + 90;
      const endX = x + width - 90;
      const cable = {
        index,
        y: cableY,
        startX,
        endX,
        broken: index === this.broken,
        sparks: [],
        graphics: this.scene.add.graphics(),
        label: this.scene.add.text(x + 18, cableY - 10, `CAVO ${index + 1}`, {
          fontFamily: FONT_BODY,
          fontSize: '15px',
          fontStyle: 'bold',
          color: theme.css('text'),
        }),
        status: this.scene.add
          .text(endX + 14, cableY, '', {
            fontFamily: FONT_BODY,
            fontSize: '12px',
            fontStyle: 'bold',
            color: theme.css('textDim'),
          })
          .setOrigin(0, 0.5),
      };
      this.root.add([cable.graphics, cable.label, cable.status]);

      const zone = this.scene.add
        .zone((startX + endX) / 2, cableY, endX - startX + 120, Math.max(44, spacing * 0.7))
        .setInteractive({ useHandCursor: true });
      zone.on('pointerdown', () => this.handleCable(cable));
      this.root.add(zone);

      this.cables.push(cable);
      this.drawCable(cable);
    }
  }

  clearSparks(cable) {
    cable.sparks.forEach((spark) => {
      this.scene.tweens.killTweensOf(spark);
      spark.destroy();
    });
    cable.sparks = [];
  }

  drawCable(cable) {
    const graphics = cable.graphics;
    graphics.clear();
    this.clearSparks(cable);
    const color = theme.color('wire');
    if (!cable.broken || this.fixed) {
      graphics.lineStyle(8, theme.color('backgroundAlt'), 1);
      graphics.lineBetween(cable.startX, cable.y, cable.endX, cable.y);
      graphics.lineStyle(5, this.fixed && cable.broken ? theme.color('primary') : color, 1);
      graphics.lineBetween(cable.startX, cable.y, cable.endX, cable.y);
      graphics.fillStyle(color, 1);
      graphics.fillCircle(cable.startX, cable.y, 7);
      graphics.fillCircle(cable.endX, cable.y, 7);
      cable.status.setText(this.fixed && cable.broken ? 'RIPARATO' : 'OK');
      cable.status.setColor(this.fixed && cable.broken ? theme.css('primary') : theme.css('textDim'));
      return;
    }

    const gap = 46;
    const middle = (cable.startX + cable.endX) / 2;
    const leftEnd = middle - gap / 2;
    const rightStart = middle + gap / 2;

    graphics.lineStyle(8, theme.color('backgroundAlt'), 1);
    graphics.lineBetween(cable.startX, cable.y, leftEnd, cable.y);
    graphics.lineBetween(rightStart, cable.y, cable.endX, cable.y);
    graphics.lineStyle(5, color, 1);
    graphics.lineBetween(cable.startX, cable.y, leftEnd, cable.y);
    graphics.lineBetween(rightStart, cable.y, cable.endX, cable.y);
    graphics.fillStyle(color, 1);
    graphics.fillCircle(cable.startX, cable.y, 7);
    graphics.fillCircle(cable.endX, cable.y, 7);
    graphics.lineStyle(3, theme.color('danger'), 1);
    graphics.strokeCircle(leftEnd, cable.y, 8);
    graphics.strokeCircle(rightStart, cable.y, 8);
    cable.status.setText('INTERROTTO');
    cable.status.setColor(theme.css('danger'));

    for (let index = 0; index < 3; index += 1) {
      const spark = this.scene.add
        .circle(middle + (index - 1) * 12, cable.y + (index % 2 === 0 ? -6 : 6), 3, theme.color('accent'), 1)
        .setDepth(DEPTH.repairCables);
      this.root.add(spark);
      cable.sparks.push(spark);
      this.scene.tweens.add({
        targets: spark,
        alpha: 0.15,
        scale: 1.8,
        duration: 420,
        delay: index * 140,
        yoyo: true,
        repeat: -1,
      });
    }
  }

  handleCable(cable) {
    if (this.destroyed || this.locked) return;
    audio.play('click');
    if (!cable.broken) {
      audio.play('buzz');
      this.onFailed?.({ ok: false, reasons: [`Il cavo ${cable.index + 1} è integro. Cerca quello rotto.`] });
      return;
    }
    if (!this.fixed) {
      this.fixed = true;
      audio.play('ding');
      this.drawCable(cable);
    }
    this.locked = true;
    this.onSolved?.({ ok: true, reasons: [] });
  }

  cablePosition() {
    const cable = this.cables[this.broken];
    if (!cable) return null;
    return { x: (cable.startX + cable.endX) / 2, y: cable.y };
  }

  verify() {
    if (this.destroyed) return { ok: true, reasons: [] };
    if (this.fixed) {
      return { ok: true, reasons: [] };
    }
    audio.play('buzz');
    const result = { ok: false, reasons: ['Nessun cavo è stato ancora riparato.'] };
    this.onFailed?.(result);
    return result;
  }

  reset() {
    if (this.locked) return;
    this.fixed = false;
    this.cables.forEach((cable) => this.drawCable(cable));
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.cables.forEach((cable) => this.clearSparks(cable));
    this.root.destroy(true);
  }
}
