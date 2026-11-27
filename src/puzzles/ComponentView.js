import { componentDefinition, LED_COLORS, DEFAULT_CAPACITOR_UF } from '../data/components.js';
import { theme, audio } from '../core/services.js';
import {
  FONT_BODY,
  COMPONENT_SCALE,
  COMPONENT_TEXT_BOOST,
  TOUCH_TARGET,
  TERMINAL_TARGET,
  FULL_TURN,
  DEPTH,
} from '../config/gameConfig.js';
import { BLAST_WORDS, randomFrom } from '../data/banter.js';

const TYPE_LABELS = {
  battery: 'Batteria',
  resistor: 'Resistore',
  led: 'LED',
  button: 'Pulsante',
  capacitor: 'Condensatore',
  potentiometer: 'Potenziometro',
};

const RESISTOR_BANDS = {
  220: [0xd32f2f, 0xd32f2f, 0x6d4c41],
  330: [0xf57c00, 0xf57c00, 0x6d4c41],
  470: [0xfbc02d, 0x7b1fa2, 0x6d4c41],
};

function outline(graphics, x, y, width, height, radius, fill) {
  graphics.fillStyle(fill, 1);
  graphics.fillRoundedRect(x, y, width, height, radius);
  graphics.lineStyle(3, 0x0a0f1c, 1);
  graphics.strokeRoundedRect(x, y, width, height, radius);
}

const POP = { scale: 1.22, duration: 320 };
const TERMINAL_RADIUS = 16;
const TERMINAL_STROKE = 3;
const TERMINAL_LABEL_DISTANCE = 26;
const OUTLINE_COLOR = 0x0a0f1c;
const ROTATE_HANDLE = {
  radius: 15,
  rise: 26,
  step: 12,
  maxRise: 80,
  arrowRadius: 7,
  arrowStart: -60,
  arrowEnd: 210,
  borderAlpha: 0.9,
  durationMs: 180,
};
const QUARTER_TURN = 90;

export class ComponentView {
  constructor(scene, instance, { x, y, model, onTerminal, onChange, depth = DEPTH.components, tooltip = null }) {
    this.scene = scene;
    this.instance = instance;
    this.model = model;
    this.definition = componentDefinition(instance.type);
    this.onTerminal = onTerminal;
    this.onChange = onChange;
    this.tooltip = tooltip;
    this.scale = COMPONENT_SCALE;
    this.terminals = new Map();
    this.polarityTexts = [];
    this.rotation = (((Number(instance.rotation) || 0) % FULL_TURN) + FULL_TURN) % FULL_TURN;
    this.currentAngle = this.rotation;
    this.rotating = false;
    this.mirror = Boolean(instance.mirror);
    this.sign = this.mirror ? -1 : 1;
    this.locked = false;
    this.destroyed = false;

    this.container = scene.add.container(x, y).setDepth(depth).setScale(COMPONENT_SCALE);
    this.body = scene.add.graphics();
    this.container.add(this.body);

    if (instance.type === 'led') {
      const color = LED_COLORS[instance.color]?.color ?? theme.color('accent');
      this.glow = scene.add.circle(0, -10, 48, color, 0.14).setBlendMode(Phaser.BlendModes.ADD);
      this.container.add(this.glow);
    }

    this.nameText = scene.add.text(-this.definition.width / 2 + 12, -this.definition.height / 2 + 8, '', {
      fontFamily: FONT_BODY,
      fontSize: '12px',
      fontStyle: 'bold',
      color: theme.css('text'),
    });
    this.container.add(this.nameText);

    const valueX = this.definition.width / 2 - 12;
    const valueY = instance.type === 'led' ? -this.definition.height / 2 + 8 : this.definition.height / 2 - 10;
    this.valueText = scene.add
      .text(valueX, valueY, '', {
        fontFamily: FONT_BODY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: theme.css('accent'),
      })
      .setOrigin(1, instance.type === 'led' ? 0 : 1);
    this.container.add(this.valueText);

    if (instance.type === 'battery') {
      this.polarityTexts.push(
        scene.add
          .text(this.sign * -56, 2, '−', {
            fontFamily: FONT_BODY,
            fontSize: '26px',
            fontStyle: 'bold',
            color: theme.css('danger'),
          })
          .setOrigin(0.5),
        scene.add
          .text(this.sign * 56, 2, '+', {
            fontFamily: FONT_BODY,
            fontSize: '26px',
            fontStyle: 'bold',
            color: theme.css('accent'),
          })
          .setOrigin(0.5),
      );
      this.polarityTexts.forEach((text) => this.container.add(text));
    }

    if (instance.type === 'capacitor') {
      this.polarityTexts.push(
        scene.add
          .text(this.sign * -58, 0, '+', {
            fontFamily: FONT_BODY,
            fontSize: '22px',
            fontStyle: 'bold',
            color: theme.css('accent'),
          })
          .setOrigin(0.5),
        scene.add
          .text(this.sign * 58, 0, '−', {
            fontFamily: FONT_BODY,
            fontSize: '22px',
            fontStyle: 'bold',
            color: theme.css('danger'),
          })
          .setOrigin(0.5),
      );
      this.polarityTexts.forEach((text) => this.container.add(text));
    }

    if (instance.type === 'led') {
      this.polarityTexts.push(
        scene.add
          .text(this.sign * -120, 115, 'ANODO +', {
            fontFamily: FONT_BODY,
            fontSize: '12px',
            fontStyle: 'bold',
            color: theme.css('primary'),
          })
          .setOrigin(0.5),
        scene.add
          .text(this.sign * 120, 115, 'CATODO −', {
            fontFamily: FONT_BODY,
            fontSize: '12px',
            fontStyle: 'bold',
            color: theme.css('danger'),
          })
          .setOrigin(0.5),
      );
      this.polarityTexts.forEach((text) => this.container.add(text));
    }

    this.buildTerminals();
    this.buildChip();
    this.refreshState();

    this.container.setData('isComponent', true);
    this.dragZone = scene.add
      .zone(0, 0, this.definition.width - 10, this.definition.height - 10)
      .setInteractive({ useHandCursor: true });
    this.dragZone.setData('componentRoot', this.container);
    this.tooltip?.attach(this.dragZone, `${this.definition.label}: ${this.definition.hint || ''}\nTrascinalo per spostarlo, o rimettilo nel cassetto.`);
    scene.input.setDraggable(this.dragZone);
    this.container.addAt(this.dragZone, 1);
    this.buildRotateHandle();
    this.terminals.forEach(({ circle, label }) => this.container.bringToTop(circle).bringToTop(label));
    this.readableTexts().forEach((text) => text.setScale(COMPONENT_TEXT_BOOST));
    this.applyAngle(this.rotation);
  }

  buildTerminals() {
    Object.entries(this.definition.terminals).forEach(([name, terminal]) => {
      const circle = this.scene.add.circle(0, 0, TERMINAL_RADIUS, theme.color('primary'));
      circle.setStrokeStyle(TERMINAL_STROKE, OUTLINE_COLOR, 1);
      const hitRadius = TERMINAL_TARGET / 2 / COMPONENT_SCALE;
      circle.setInteractive({
        hitArea: new Phaser.Geom.Circle(TERMINAL_RADIUS, TERMINAL_RADIUS, hitRadius),
        hitAreaCallback: Phaser.Geom.Circle.Contains,
        useHandCursor: true,
      });
      this.tooltip?.attach(
        circle,
        `${this.instance.id} · ${terminal.name || terminal.label}\nTrascina fino a un altro piedino per collegarli.`,
      );
      circle.on('pointerdown', (pointer, localX, localY, event) => {
        event?.stopPropagation?.();
        this.onTerminal?.(`${this.instance.id}.${name}`, circle);
      });

      const label = this.scene.add
        .text(0, 0, terminal.label, {
          fontFamily: FONT_BODY,
          fontSize: '12px',
          fontStyle: 'bold',
          color: theme.css('background'),
        })
        .setOrigin(0.5);

      this.terminals.set(name, { circle, label, offset: terminal.offset });
      this.container.add([circle, label]);
    });
    this.layoutTerminals();
  }

  layoutTerminals() {
    this.terminals.forEach(({ circle, label, offset }) => {
      const x = offset.x * this.sign;
      const y = offset.y;
      circle.setPosition(x, y);
      const length = Math.hypot(x, y) || 1;
      label.setPosition(x + (x / length) * TERMINAL_LABEL_DISTANCE, y + (y / length) * TERMINAL_LABEL_DISTANCE);
    });
  }

  buildChip() {
    if (this.instance.type !== 'button' && this.instance.type !== 'potentiometer') return;
    const y = this.definition.height / 2 + 26;
    const chipWidth = 132;
    const chipHeight = 40;
    const graphics = this.scene.add.graphics();
    graphics.fillStyle(theme.color('panelAlt'), 1);
    graphics.fillRoundedRect(-chipWidth / 2, y - chipHeight / 2, chipWidth, chipHeight, 9);
    graphics.lineStyle(2, theme.color('wire'), 0.7);
    graphics.strokeRoundedRect(-chipWidth / 2, y - chipHeight / 2, chipWidth, chipHeight, 9);
    const label = this.scene.add
      .text(0, y, this.instance.type === 'button' ? 'PREMI' : 'REGOLA', {
        fontFamily: FONT_BODY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: theme.css('text'),
      })
      .setOrigin(0.5);
    const zone = this.scene.add
      .zone(0, y, chipWidth + 12, Math.max(chipHeight, TOUCH_TARGET / COMPONENT_SCALE))
      .setInteractive({ useHandCursor: true });
    this.tooltip?.attach(
      zone,
      this.instance.type === 'button' ? 'Apri o chiudi il pulsante.' : 'Cambia la resistenza: +100Ω a ogni tocco.',
    );
    zone.on('pointerdown', (pointer, localX, localY, event) => {
      event?.stopPropagation?.();
      if (this.locked) return;
      if (this.instance.type === 'button') {
        this.model.toggleButton(this.instance.id);
      } else {
        this.model.cyclePot(this.instance.id);
      }
      audio.play('click');
      this.refreshState();
      this.onChange?.();
    });
    this.chip = { graphics, label, zone };
    this.container.add([graphics, label, zone]);
  }

  refreshState() {
    this.redrawBody();
    this.nameText.setText(`${this.instance.id} · ${TYPE_LABELS[this.instance.type] || this.instance.type}`);
    this.valueText.setText(this.describeValue());
    if (this.chip) {
      if (this.instance.type === 'button') {
        const closed = this.model.isButtonClosed(this.instance.id);
        this.chip.label.setText(closed ? 'RILASCIA' : 'PREMI');
      } else {
        this.chip.label.setText('REGOLA');
      }
    }
  }

  describeValue() {
    const instance = this.instance;
    switch (instance.type) {
      case 'battery':
        return '9V';
      case 'resistor':
        return `${instance.value}Ω`;
      case 'led':
        return LED_COLORS[instance.color]?.label ?? instance.color ?? '';
      case 'button':
        return this.model.isButtonClosed(instance.id) ? 'CHIUSO' : 'APERTO';
      case 'capacitor':
        return `${instance.value ?? DEFAULT_CAPACITOR_UF}µF`;
      case 'potentiometer':
        return `${this.model.potValue(instance.id)}Ω`;
      default:
        return '';
    }
  }

  drawLeads(graphics) {
    Object.values(this.definition.terminals).forEach((terminal) => {
      const x = terminal.offset.x * this.sign;
      const y = terminal.offset.y;
      const innerX = x * 0.55;
      const innerY = y * 0.55;
      graphics.lineStyle(10, 0x0a0f1c, 0.95);
      graphics.lineBetween(innerX, innerY, x, y);
      graphics.lineStyle(6, 0x9aa8b6, 1);
      graphics.lineBetween(innerX, innerY, x, y);
    });
  }

  redrawBody() {
    const g = this.body;
    const width = this.definition.width;
    const height = this.definition.height;
    const left = -width / 2;
    const top = -height / 2;
    const type = this.instance.type;

    g.clear();
    g.fillStyle(0x000000, 0.28);
    g.fillEllipse(0, height / 2 + 20, width * 0.78, 18);

    this.drawLeads(g);

    if (type === 'battery') {
      outline(g, left, top + 8, width, height - 16, 18, 0x3b4c7a);
      g.fillStyle(0xf1c6a0, 0.12);
      g.fillRoundedRect(left + 8, top + 14, width - 16, 18, 10);
      g.fillStyle(0x9aa8b6, 1);
      g.fillRoundedRect(-28, top - 6, 56, 16, 5);
      g.lineStyle(3, 0x0a0f1c, 1);
      g.strokeRoundedRect(-28, top - 6, 56, 16, 5);
      g.fillStyle(0x0a0f1c, 1);
      g.fillCircle(-8, top + 2, 4);
      g.fillStyle(0xf5c542, 1);
      g.fillCircle(10, top + 2, 4);
      g.lineStyle(2, 0xffffff, 0.12);
      g.strokeRoundedRect(left + 6, top + 14, width - 12, height - 28, 14);
      g.fillStyle(0x0a0f1c, 0.35);
      g.fillRoundedRect(left + 14, top + 44, width - 28, 18, 6);
    }

    if (type === 'resistor') {
      outline(g, left, top + 8, width, height - 16, 20, 0xc7a96a);
      g.fillStyle(0xf1e0b0, 0.3);
      g.fillRoundedRect(left + 10, top + 14, width - 20, 12, 6);
      const bands = RESISTOR_BANDS[this.instance.value] || [0x9e9e9e, 0x9e9e9e, 0x6d4c41];
      bands.forEach((band, index) => {
        g.fillStyle(band, 1);
        g.fillRect(-26 + index * 20, top + 14, 9, height - 28);
      });
      g.lineStyle(2, 0x0a0f1c, 0.25);
      g.strokeRoundedRect(left + 4, top + 12, width - 8, height - 24, 16);
    }

    if (type === 'led') {
      const color = LED_COLORS[this.instance.color]?.color ?? theme.color('accent');
      g.fillStyle(this.definition.color, 0.4);
      g.fillRoundedRect(left, top + 8, width, height - 16, 22);
      g.lineStyle(2, 0x0a0f1c, 0.4);
      g.strokeRoundedRect(left, top + 8, width, height - 16, 22);
      g.fillStyle(0x1a2433, 1);
      g.fillRoundedRect(-52, 26, 104, 22, 8);
      g.lineStyle(3, 0x0a0f1c, 1);
      g.strokeRoundedRect(-52, 26, 104, 22, 8);
      g.fillStyle(color, 1);
      g.fillCircle(0, -10, 40);
      g.lineStyle(3, 0x0a0f1c, 1);
      g.strokeCircle(0, -10, 40);
      g.fillStyle(0xffffff, 0.35);
      g.fillEllipse(-13, -24, 18, 24);
      g.fillStyle(0xffffff, 0.16);
      g.fillCircle(12, 2, 14);
      g.fillStyle(0x0a0f1c, 0.5);
      g.fillRoundedRect(28, -46, 10, 34, 4);
      g.lineStyle(2, 0xffffff, 0.4);
      g.lineBetween(-30, -40, -22, -52);
      g.lineBetween(-18, -34, -8, -46);
      g.lineBetween(8, -50, 18, -60);
    }

    if (type === 'button') {
      const closed = this.model.isButtonClosed(this.instance.id);
      outline(g, left, top + 8, width, height - 16, 20, 0x40527e);
      g.fillStyle(0x0f1828, 0.7);
      g.fillCircle(0, 2, 36);
      g.lineStyle(3, 0x0a0f1c, 1);
      g.strokeCircle(0, 2, 36);
      g.fillStyle(closed ? theme.color('primary') : 0x8393b5, 1);
      g.fillCircle(0, closed ? 6 : -4, 28);
      g.lineStyle(3, 0x0a0f1c, 1);
      g.strokeCircle(0, closed ? 6 : -4, 28);
      g.fillStyle(0xffffff, 0.3);
      g.fillEllipse(-8, closed ? -2 : -12, 18, 10);
      g.fillStyle(0x0a0f1c, 0.4);
      g.fillCircle(-66, top + 22, 4);
      g.fillCircle(66, top + 22, 4);
    }

    if (type === 'capacitor') {
      outline(g, left, top + 8, width, height - 16, 20, 0x35586b);
      g.fillStyle(0x1d3440, 1);
      g.fillRoundedRect(-34, -34, 68, 64, 14);
      g.lineStyle(3, 0x0a0f1c, 1);
      g.strokeRoundedRect(-34, -34, 68, 64, 14);
      g.fillStyle(0x9fd8ff, 0.35);
      g.fillRoundedRect(-26, -26, 12, 48, 5);
      g.fillStyle(0x0a0f1c, 0.6);
      g.fillRoundedRect(10, -30, 18, 54, 6);
      g.fillStyle(0xffffff, 0.9);
      g.fillRect(14, -20, 10, 3);
      g.fillRect(14, -8, 10, 3);
      g.fillRect(14, 4, 10, 3);
      g.fillRect(14, 16, 10, 3);
      g.fillStyle(0x9fd8ff, 0.35);
      g.fillRoundedRect(left + 10, top + 16, width - 20, 10, 5);
    }

    if (type === 'potentiometer') {
      outline(g, left, top + 14, width, height - 28, 22, 0x574a7a);
      const ratio = Phaser.Math.Clamp(this.model.potValue(this.instance.id) / 1000, 0, 1);
      g.lineStyle(3, 0x0a0f1c, 0.5);
      for (let index = 0; index <= 8; index += 1) {
        const angle = Phaser.Math.DegToRad(-140 + index * 35);
        const inner = 40;
        const outer = 48;
        g.lineBetween(Math.cos(angle) * inner, Math.sin(angle) * inner, Math.cos(angle) * outer, Math.sin(angle) * outer);
      }
      g.fillStyle(0x1d2433, 1);
      g.fillCircle(0, 0, 34);
      g.lineStyle(3, 0x0a0f1c, 1);
      g.strokeCircle(0, 0, 34);
      g.fillStyle(0x9b8fc7, 1);
      g.fillCircle(0, 0, 26);
      g.lineStyle(3, 0x0a0f1c, 1);
      g.strokeCircle(0, 0, 26);
      const angle = Phaser.Math.DegToRad(-135 + ratio * 270);
      g.lineStyle(5, 0x1d2433, 1);
      g.lineBetween(0, 0, Math.cos(angle) * 22, Math.sin(angle) * 22);
      g.lineStyle(2, 0xffffff, 0.2);
      g.strokeCircle(0, 0, 20);
    }
  }

  rotateHandlePosition() {
    const zoneRadius = TOUCH_TARGET / 2 / COMPONENT_SCALE;
    const clearance = TERMINAL_TARGET / 2 / COMPONENT_SCALE + zoneRadius;
    const terminals = Array.from(this.terminals.values(), ({ offset }) => ({ x: offset.x * this.sign, y: offset.y }));
    const gap = (point) => Math.min(...terminals.map((terminal) => Math.hypot(point.x - terminal.x, point.y - terminal.y)));
    const halfWidth = this.definition.width / 2;
    let best = null;
    for (let rise = ROTATE_HANDLE.rise; rise <= ROTATE_HANDLE.maxRise; rise += ROTATE_HANDLE.step) {
      for (let x = 0; x <= halfWidth; x += ROTATE_HANDLE.step) {
        const point = { x, y: -this.definition.height / 2 - rise, gap: 0 };
        point.gap = gap(point);
        if (point.gap >= clearance) return point;
        if (!best || point.gap > best.gap) best = point;
      }
    }
    return best;
  }

  buildRotateHandle() {
    const { x, y } = this.rotateHandlePosition();
    const { radius, arrowRadius } = ROTATE_HANDLE;
    const graphics = this.scene.add.graphics();
    graphics.fillStyle(theme.color('panelAlt'), 1);
    graphics.fillCircle(x, y, radius);
    graphics.lineStyle(2, theme.color('wire'), ROTATE_HANDLE.borderAlpha);
    graphics.strokeCircle(x, y, radius);
    graphics.lineStyle(TERMINAL_STROKE, theme.color('text'), 1);
    graphics.beginPath();
    graphics.arc(x, y, arrowRadius, Phaser.Math.DegToRad(ROTATE_HANDLE.arrowStart), Phaser.Math.DegToRad(ROTATE_HANDLE.arrowEnd));
    graphics.strokePath();
    const tipAngle = Phaser.Math.DegToRad(ROTATE_HANDLE.arrowStart);
    const tipX = x + Math.cos(tipAngle) * arrowRadius;
    const tipY = y + Math.sin(tipAngle) * arrowRadius;
    graphics.fillStyle(theme.color('text'), 1);
    graphics.fillTriangle(tipX - 5, tipY - 4, tipX + 5, tipY - 2, tipX + 1, tipY + 6);
    const zoneRadius = TOUCH_TARGET / 2 / COMPONENT_SCALE;
    const zone = this.scene.add.zone(x, y, zoneRadius * 2, zoneRadius * 2).setInteractive({
      hitArea: new Phaser.Geom.Circle(zoneRadius, zoneRadius, zoneRadius),
      hitAreaCallback: Phaser.Geom.Circle.Contains,
      useHandCursor: true,
    });
    this.tooltip?.attach(zone, 'Ruota il componente di un quarto di giro.');
    zone.on('pointerdown', (pointer, localX, localY, event) => {
      event?.stopPropagation?.();
      this.rotate();
    });
    this.rotateHandle = { graphics, zone };
    this.container.add([graphics, zone]);
  }

  readableTexts() {
    const texts = [this.nameText, this.valueText, ...this.polarityTexts];
    this.terminals.forEach(({ label }) => texts.push(label));
    if (this.chip) texts.push(this.chip.label);
    return texts;
  }

  applyAngle(angle) {
    this.container.setAngle(angle);
    this.readableTexts().forEach((text) => text.setAngle(-angle));
  }

  rotate() {
    if (this.locked || this.destroyed || this.rotating) return;
    const from = this.rotation;
    const to = from + QUARTER_TURN;
    this.rotation = to % FULL_TURN;
    this.rotating = true;
    audio.play('click');
    const proxy = { angle: from };
    this.rotateTween = this.scene.tweens.add({
      targets: proxy,
      angle: to,
      duration: ROTATE_HANDLE.durationMs,
      ease: 'Back.easeOut',
      onUpdate: () => {
        this.currentAngle = proxy.angle;
        this.applyAngle(proxy.angle);
        this.onChange?.();
      },
      onComplete: () => {
        this.rotating = false;
        this.currentAngle = this.rotation;
        this.applyAngle(this.rotation);
        this.onChange?.();
      },
    });
  }

  getTerminalPosition(name) {
    const terminal = this.terminals.get(name);
    if (!terminal) return { x: this.container.x, y: this.container.y };
    const radians = Phaser.Math.DegToRad(this.container.angle);
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    const scale = this.container.scaleX;
    return {
      x: this.container.x + (terminal.offset.x * this.sign * cos - terminal.offset.y * sin) * scale,
      y: this.container.y + (terminal.offset.x * this.sign * sin + terminal.offset.y * cos) * scale,
    };
  }

  getPosition() {
    return { x: this.container.x, y: this.container.y };
  }

  setLocked(locked) {
    this.locked = Boolean(locked);
    if (this.dragZone?.input) this.dragZone.input.enabled = !this.locked;
    if (this.rotateHandle) {
      this.rotateHandle.graphics.setVisible(!this.locked);
      if (this.rotateHandle.zone.input) this.rotateHandle.zone.input.enabled = !this.locked;
    }
    if (this.chip?.zone?.input) this.chip.zone.input.enabled = !this.locked;
  }

  pop(amount = POP.scale) {
    if (this.destroyed) return;
    this.scene.tweens.killTweensOf(this.container);
    this.container.setScale(this.scale * amount);
    this.scene.tweens.add({
      targets: this.container,
      scaleX: this.scale,
      scaleY: this.scale,
      duration: POP.duration,
      ease: 'Back.easeOut',
    });
  }

  celebrate(fade = false) {
    if (!this.glow) return;
    const color = LED_COLORS[this.instance.color]?.color ?? theme.color('accent');
    this.glow.setFillStyle(color, 1);
    this.glow.setAlpha(0.95);
    this.scene.tweens.add({
      targets: this.glow,
      alpha: fade ? 0 : 0.65,
      duration: fade ? 2400 : 900,
      delay: fade ? 350 : 0,
      ease: 'Sine.easeInOut',
    });
  }

  smoke() {
    const position = this.getPosition();
    for (let index = 0; index < 7; index += 1) {
      const circle = this.scene.add
        .circle(
          position.x + Phaser.Math.Between(-16, 16),
          position.y - 8 + Phaser.Math.Between(-10, 10),
          Phaser.Math.Between(7, 14),
          0x9aa0a6,
          0.7,
        )
        .setDepth(DEPTH.blastSmoke);
      this.scene.tweens.add({
        targets: circle,
        y: circle.y - Phaser.Math.Between(40, 90),
        x: circle.x + Phaser.Math.Between(-20, 20),
        alpha: 0,
        scale: 1.9,
        duration: 900,
        delay: index * 70,
        onComplete: () => circle.destroy(),
      });
    }
  }

  explode() {
    if (this.destroyed) return;
    const scene = this.scene;
    const { x, y } = this.getPosition();
    const { width, height } = this.definition;
    const effects = [];
    const track = (object) => {
      effects.push(object);
      return object;
    };
    const finish = (object) => {
      const index = effects.indexOf(object);
      if (index >= 0) effects.splice(index, 1);
      object.destroy();
    };
    this.effects = effects;

    const flash = track(scene.add.circle(x, y, 24, 0xffffff, 1).setDepth(DEPTH.blastFlash).setBlendMode(Phaser.BlendModes.ADD));
    scene.tweens.add({ targets: flash, scale: 6, alpha: 0, duration: 320, ease: 'Cubic.easeOut', onComplete: () => finish(flash) });

    const star = track(scene.add.graphics().setDepth(DEPTH.blastFlash).setPosition(x, y - 30));
    const spikes = 12;
    const points = [];
    for (let index = 0; index < spikes * 2; index += 1) {
      const radius = index % 2 === 0 ? 78 : 44;
      const angle = (Math.PI * index) / spikes;
      points.push(new Phaser.Math.Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius));
    }
    star.fillStyle(0xffd23f, 1);
    star.fillPoints(points, true);
    star.lineStyle(5, 0xff6b1a, 1);
    star.strokePoints(points, true, true);
    star.setScale(0).setAngle(Phaser.Math.Between(-20, 20));

    const word = track(
      scene.add
        .text(x, y - 30, randomFrom(BLAST_WORDS), {
          fontFamily: FONT_BODY,
          fontSize: '30px',
          fontStyle: 'bold',
          color: '#3a1300',
          stroke: '#ffffff',
          strokeThickness: 6,
        })
        .setOrigin(0.5)
        .setDepth(DEPTH.blastText)
        .setScale(0),
    );
    scene.tweens.add({
      targets: [star, word],
      scale: 1.1,
      duration: 240,
      ease: 'Back.easeOut',
      onComplete: () => {
        scene.tweens.add({ targets: word, angle: { from: -8, to: 8 }, duration: 90, yoyo: true, repeat: 3 });
        scene.tweens.add({
          targets: [star, word],
          alpha: 0,
          scale: 1.4,
          delay: 750,
          duration: 280,
          onComplete: () => {
            finish(star);
            finish(word);
          },
        });
      },
    });

    for (let index = 0; index < 16; index += 1) {
      const angle = (Math.PI * 2 * index) / 16 + Math.random() * 0.3;
      const distance = Phaser.Math.Between(90, 170);
      const spark = track(
        scene.add.circle(x, y, Phaser.Math.Between(3, 6), index % 2 ? 0xffd23f : 0xff6b1a, 1).setDepth(DEPTH.blastSparks),
      );
      scene.tweens.add({
        targets: spark,
        x: x + Math.cos(angle) * distance,
        y: y + Math.sin(angle) * distance + 40,
        alpha: 0,
        scale: 0.3,
        duration: Phaser.Math.Between(450, 750),
        ease: 'Quad.easeOut',
        onComplete: () => finish(spark),
      });
    }

    for (let index = 0; index < 10; index += 1) {
      const puff = track(
        scene.add
          .circle(x + Phaser.Math.Between(-30, 30), y + Phaser.Math.Between(-16, 16), Phaser.Math.Between(12, 22), 0x5d6168, 0.8)
          .setDepth(DEPTH.blastDebris),
      );
      scene.tweens.add({
        targets: puff,
        y: puff.y - Phaser.Math.Between(90, 170),
        x: puff.x + Phaser.Math.Between(-40, 40),
        alpha: 0,
        scale: 2.6,
        delay: 120 + index * 60,
        duration: 1400,
        ease: 'Sine.easeOut',
        onComplete: () => finish(puff),
      });
    }

    if (this.instance.type === 'capacitor') {
      const lid = track(scene.add.ellipse(x, y - height / 2, 46, 16, 0xc9d3de, 1).setStrokeStyle(3, 0x0a0f1c).setDepth(DEPTH.blastFlash));
      scene.tweens.add({
        targets: lid,
        y: y - height / 2 - 230,
        x: x + Phaser.Math.Between(-90, 90),
        angle: 720,
        duration: 520,
        ease: 'Quad.easeOut',
        onComplete: () => {
          scene.tweens.add({
            targets: lid,
            y: y + 120,
            angle: 1440,
            alpha: 0,
            duration: 560,
            ease: 'Quad.easeIn',
            onComplete: () => finish(lid),
          });
        },
      });
    }

    if (this.glow) {
      this.glow.setFillStyle(0xffffff, 1).setAlpha(1);
      const ledColor = LED_COLORS[this.instance.color]?.color ?? theme.color('accent');
      scene.tweens.add({
        targets: this.glow,
        alpha: 0.14,
        duration: 600,
        onComplete: () => this.glow?.active && this.glow.setFillStyle(ledColor, 0.14).setAlpha(1),
      });
    }

    this.char?.destroy();
    this.char = scene.add.graphics();
    this.char.fillStyle(0x15100c, 0.78);
    this.char.fillRoundedRect(-width / 2, -height / 2, width, height, 18);
    this.container.add(this.char);
    scene.tweens.add({
      targets: this.char,
      alpha: 0,
      delay: 900,
      duration: 1600,
      onComplete: () => {
        this.char?.destroy();
        this.char = null;
      },
    });

    const baseY = this.container.y;
    const baseAngle = this.rotation;
    scene.tweens.killTweensOf(this.container);
    this.container.setAngle(baseAngle).setScale(this.scale);
    scene.tweens.add({
      targets: this.container,
      y: baseY - 22,
      scale: this.scale * 1.14,
      duration: 140,
      yoyo: true,
      ease: 'Quad.easeOut',
      onComplete: () => this.container.setScale(this.scale),
    });
    scene.tweens.add({
      targets: this.container,
      angle: { from: baseAngle - 9, to: baseAngle + 9 },
      duration: 70,
      yoyo: true,
      repeat: 4,
      onComplete: () => this.container.setAngle(baseAngle),
    });
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.scene.tweens.killTweensOf(this.glow);
    this.scene.tweens.killTweensOf(this.container);
    this.rotateTween?.stop();
    this.rotateTween = null;
    if (this.char) this.scene.tweens.killTweensOf(this.char);
    (this.effects || []).forEach((object) => {
      this.scene.tweens.killTweensOf(object);
      object.destroy();
    });
    this.effects = [];
    this.container.destroy(true);
  }
}
