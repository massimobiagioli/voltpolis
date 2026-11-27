import { theme, audio } from '../core/services.js';
import { speakerByName } from '../data/cast.js';
import { componentDefinition } from '../data/components.js';
import { FONT_BODY, COMPONENT_SCALE, DEPTH } from '../config/gameConfig.js';
import { createFace } from './CharacterArt.js';
import { makeButton } from './Button.js';

const PANEL = { x: 300, y: 72, width: 680 };
const HAND_CYCLE = 1800;

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}

export class TutorialGuide {
  constructor(scene, { puzzle, mission, verifyBounds, note, onClose }) {
    this.scene = scene;
    this.puzzle = puzzle;
    this.mission = mission;
    this.steps = mission.tutorial || [];
    this.verifyBounds = verifyBounds;
    this.note = note;
    this.onClose = onClose;
    this.acknowledged = new Set();
    this.currentIndex = -1;
    this.destroyed = false;
    this.panel = null;

    this.overlay = scene.add.graphics().setDepth(DEPTH.tutorialOverlay);
    this.tick = () => this.update();
    scene.events.on('update', this.tick);
    this.update();
  }

  isPlaced(id) {
    return this.puzzle.isPlaced ? this.puzzle.isPlaced(id) : true;
  }

  isStepDone(step, index) {
    const model = this.puzzle.model;
    if (step.place) return step.place.every((id) => this.isPlaced(id));
    if (step.links) {
      const union = model.wireConnectivity();
      return step.links.every(([a, b]) => this.isPlaced(a.split('.')[0]) && this.isPlaced(b.split('.')[0]) && union.connected(a, b));
    }
    if (step.press) return model.hasComponent(step.press) && model.isButtonClosed(step.press);
    if (step.tune) {
      if (!model.hasComponent(step.tune) || !this.mission.potRange) return false;
      const value = model.potValue(step.tune);
      return value >= this.mission.potRange.min && value <= this.mission.potRange.max;
    }
    if (step.cable) return Boolean(this.puzzle.fixed);
    if (step.verify) return false;
    return this.acknowledged.has(index);
  }

  currentStep() {
    const index = this.steps.findIndex((step, position) => !this.isStepDone(step, position));
    return index < 0 ? this.steps.length - 1 : index;
  }

  update() {
    if (this.destroyed) return;
    const index = this.currentStep();
    if (index !== this.currentIndex) {
      if (this.currentIndex >= 0 && index > this.currentIndex) audio.play('ding');
      this.currentIndex = index;
      this.buildPanel();
    }
    this.drawHints(this.steps[index]);
  }

  buildPanel() {
    this.panel?.destroy(true);
    const step = this.steps[this.currentIndex];
    if (!step) return;
    const scene = this.scene;
    const speaker = speakerByName(step.speaker || 'frankie');
    const root = scene.add.container(0, 0).setDepth(DEPTH.tutorialPanel);
    const graphics = scene.add.graphics();
    root.add(graphics);

    const textX = PANEL.x + 84;
    const textWidth = PANEL.width - 84 - 20;
    const title = scene.add.text(textX, PANEL.y + 12, `TUTORIAL · Passo ${this.currentIndex + 1} di ${this.steps.length}`, {
      fontFamily: FONT_BODY,
      fontSize: '14px',
      fontStyle: 'bold',
      color: theme.css('accent'),
    });
    const body = scene.add.text(textX, PANEL.y + 36, step.text, {
      fontFamily: FONT_BODY,
      fontSize: '16px',
      color: theme.css('text'),
      lineSpacing: 4,
      wordWrap: { width: textWidth, useAdvancedWrap: true },
    });
    root.add([title, body]);

    let cursorY = body.y + body.height + 8;
    if (this.note) {
      const note = scene.add.text(textX, cursorY, this.note, {
        fontFamily: FONT_BODY,
        fontSize: '12px',
        color: theme.css('textDim'),
      });
      root.add(note);
      cursorY += note.height + 6;
    }

    const buttonY = cursorY + 24;
    const height = Math.max(110, buttonY + 28 - PANEL.y);

    graphics.fillStyle(theme.color('panel'), 0.97);
    graphics.fillRoundedRect(PANEL.x, PANEL.y, PANEL.width, height, 16);
    graphics.lineStyle(2, theme.color('accent'), 0.85);
    graphics.strokeRoundedRect(PANEL.x, PANEL.y, PANEL.width, height, 16);
    graphics.fillStyle(speaker.color, 0.18);
    graphics.fillCircle(PANEL.x + 42, PANEL.y + 50, 30);
    graphics.lineStyle(2, speaker.color, 0.55);
    graphics.strokeCircle(PANEL.x + 42, PANEL.y + 50, 30);

    const face = createFace(scene, step.speaker || 'frankie');
    face.setScale(0.52).setPosition(PANEL.x + 42, PANEL.y + 48);
    root.add(face);

    const exit = makeButton(scene, {
      x: PANEL.x + PANEL.width - 70,
      y: buttonY,
      width: 112,
      height: 44,
      label: 'ESCI',
      variant: 'ghost',
      fontSize: 14,
      depth: DEPTH.tutorialControls,
      onClick: () => this.close(),
    });
    root.add(exit);

    const informative = !step.place && !step.links && !step.press && !step.tune && !step.cable && !step.verify;
    if (informative) {
      const next = makeButton(scene, {
        x: PANEL.x + PANEL.width - 196,
        y: buttonY,
        width: 124,
        height: 44,
        label: 'AVANTI',
        variant: 'primary',
        fontSize: 14,
        depth: DEPTH.tutorialControls,
        onClick: () => {
          this.acknowledged.add(this.currentIndex);
          this.update();
        },
      });
      root.add(next);
    }

    root.setAlpha(0);
    scene.tweens.add({ targets: root, alpha: 1, duration: 160 });
    this.panel = root;
  }

  ring(x, y, radius, now) {
    const pulse = radius + 4 + Math.sin(now / 160) * 4;
    this.overlay.lineStyle(4, theme.color('accent'), 0.95);
    this.overlay.strokeCircle(x, y, pulse);
    this.overlay.lineStyle(2, theme.color('accent'), 0.35);
    this.overlay.strokeCircle(x, y, pulse + 8);
  }

  dashedLine(from, to) {
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const dashes = Math.max(1, Math.floor(length / 18));
    this.overlay.lineStyle(3, theme.color('accent'), 0.55);
    for (let index = 0; index < dashes; index += 2) {
      const t0 = index / dashes;
      const t1 = Math.min(1, (index + 1) / dashes);
      this.overlay.lineBetween(
        from.x + (to.x - from.x) * t0,
        from.y + (to.y - from.y) * t0,
        from.x + (to.x - from.x) * t1,
        from.y + (to.y - from.y) * t1,
      );
    }
  }

  hand(x, y, pressed) {
    const radius = pressed ? 10 : 13;
    this.overlay.fillStyle(0x000000, 0.35);
    this.overlay.fillCircle(x + 3, y + 5, radius);
    this.overlay.fillStyle(theme.color('accent'), 1);
    this.overlay.fillCircle(x, y, radius);
    this.overlay.lineStyle(3, 0x0a0f1c, 1);
    this.overlay.strokeCircle(x, y, radius);
    this.overlay.fillStyle(0xffffff, 0.8);
    this.overlay.fillCircle(x - 4, y - 4, 3);
  }

  travel(from, to, now) {
    const t = (now % HAND_CYCLE) / HAND_CYCLE;
    this.dashedLine(from, to);
    if (t < 0.15) {
      this.hand(from.x, from.y, true);
    } else if (t < 0.75) {
      const k = easeInOut((t - 0.15) / 0.6);
      this.hand(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k, true);
    } else {
      this.hand(to.x, to.y, t < 0.85);
    }
  }

  tap(point, now) {
    const t = (now % 1000) / 1000;
    this.hand(point.x + 16, point.y + 18 - Math.sin(t * Math.PI) * 10, t > 0.4 && t < 0.6);
  }

  drawHints(step) {
    const overlay = this.overlay;
    overlay.clear();
    if (!step) return;
    const now = this.scene.time.now;
    const puzzle = this.puzzle;

    if (step.place) {
      const id = step.place.find((candidate) => !this.isPlaced(candidate));
      if (!id) return;
      const from = puzzle.trayChipPosition(id);
      const to = puzzle.targetPosition(id);
      const instance = (this.mission.components || []).find((component) => component.id === id);
      const definition = componentDefinition(instance?.type);
      if (definition) {
        overlay.lineStyle(3, theme.color('accent'), 0.4 + Math.sin(now / 200) * 0.2);
        const width = definition.width * COMPONENT_SCALE;
        const height = definition.height * COMPONENT_SCALE;
        overlay.strokeRoundedRect(to.x - width / 2, to.y - height / 2, width, height, 14);
      }
      if (from) {
        this.ring(from.x, from.y, 20, now);
        this.travel(from, to, now);
      }
      return;
    }

    if (step.links) {
      const union = puzzle.model.wireConnectivity();
      const pair = step.links.find(([a, b]) => !union.connected(a, b));
      if (!pair) return;
      const from = puzzle.terminalPosition(pair[0]);
      const to = puzzle.terminalPosition(pair[1]);
      if (!from || !to) return;
      this.ring(from.x, from.y, 14, now);
      this.ring(to.x, to.y, 14, now);
      this.travel(from, to, now);
      return;
    }

    if (step.press || step.tune) {
      const point = puzzle.controlPosition(step.press || step.tune);
      if (!point) return;
      this.ring(point.x, point.y, 30, now);
      this.tap(point, now);
      return;
    }

    if (step.cable) {
      const point = puzzle.cablePosition?.();
      if (!point) return;
      this.ring(point.x, point.y, 34, now);
      this.tap(point, now);
      return;
    }

    if (step.verify && this.verifyBounds) {
      const { x, y, width, height } = this.verifyBounds;
      const grow = 6 + Math.sin(now / 160) * 4;
      overlay.lineStyle(4, theme.color('accent'), 0.95);
      overlay.strokeRoundedRect(x - width / 2 - grow, y - height / 2 - grow, width + grow * 2, height + grow * 2, 18);
      this.tap({ x: x + width / 2 - 30, y }, now);
    }
  }

  close() {
    if (this.destroyed) return;
    this.destroy();
    this.onClose?.();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.scene.events.off('update', this.tick);
    this.overlay?.destroy();
    this.panel?.destroy(true);
    this.panel = null;
  }
}
