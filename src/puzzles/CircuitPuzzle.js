import { CircuitModel } from '../systems/CircuitModel.js';
import { verifyCircuit, findFaults, describeFault } from '../systems/CircuitVerifier.js';
import { theme, audio } from '../core/services.js';
import { FONT_BODY, COMPONENT_SCALE, MISSION_LAYOUT, SNAP_DISTANCE, DEPTH, FULL_TURN } from '../config/gameConfig.js';
import { componentDefinition, LED_COLORS, DEFAULT_CAPACITOR_UF } from '../data/components.js';
import { PUZZLE_TEXT } from '../data/missionText.js';
import { FLOW_WORDS } from '../data/bonuses.js';
import { randomFrom } from '../data/banter.js';
import { ComponentView } from './ComponentView.js';
import { wireCurve, findCrossings, planUntangle, flowSegments, pointAlong } from './WireGeometry.js';

export const TRAY = MISSION_LAYOUT.tray;

const ERASER_HIT_DISTANCE = 16;
const DRAG_WIRE_THRESHOLD = 10;
const DRAG_START_DISTANCE = 6;
const BOARD_MARGIN = 24;
const BATTERY_VOLTS = 9;
const SELECTED_TERMINAL_SCALE = 1.25;
const SPAWN_ALPHA = 0.88;
const CONTROL_CHIP_OFFSET = 26;
const FALLBACK_LAYOUT_COLUMNS = 3;

const TRAY_STYLE = {
  labelWidth: 112,
  sectionGaps: 3,
  padding: 16,
  dropMargin: 6,
  radius: 12,
  fillAlpha: 0.92,
  idleBorderAlpha: 0.45,
  labelSize: 13,
  emptySize: 14,
};

const CHIP = {
  gap: 10,
  maxWidth: 176,
  inset: 16,
  radius: 10,
  dotX: 18,
  dotRadius: 8,
  textX: 32,
  textMargin: 38,
  textSize: 13,
  minTextSize: 9,
  hoverLift: 4,
  hoverMs: 120,
  hoverAlpha: 0.55,
  borderAlpha: 0.7,
};

const TOOLS = { autoWidth: 120, untangleWidth: 160, fontSize: 16 };

const NUDGE = { every: 5000, lift: 10, duration: 140, stagger: 90 };

const ARRANGE = { duration: 420, stagger: 60, untangleExtra: 120, verifyRetryMs: 80, planDelayMs: 40 };

const BOARD_TAB = {
  offset: 130,
  height: 30,
  padding: 16,
  overlap: 2,
  radius: 10,
  fontSize: 14,
  fillAlpha: 0.96,
  alertAlpha: 0.9,
  idleAlpha: 0.5,
};

const HINTS = {
  emptySize: 22,
  emptyAlpha: 0.55,
  wireSize: 16,
  wireTop: 24,
  wirePadding: { x: 12, y: 6 },
  noticeSize: 20,
  noticeDuration: 1600,
  bannerSize: 26,
  bannerTop: 40,
};

const TARGET_RING = {
  period: 650,
  stroke: 4,
  selectedRadius: 20,
  selectedPulse: 3,
  selectedAlpha: 0.9,
  radius: 21,
  pulse: 5,
  alpha: 0.6,
  alphaPulse: 0.3,
};

const PREVIEW = { stroke: 4, alpha: 0.85, dashes: 18, snapRadius: 20 };

const WIRE_STYLE = { outer: 11, inner: 5, capOuter: 7, capInner: 4 };

const CROSS_MARK = { stroke: 3, radius: 11, arm: 5, alpha: 0.95 };

const SPARK = {
  count: 9,
  jitter: 0.4,
  minDistance: 18,
  maxDistance: 38,
  minRadius: 2,
  maxRadius: 4,
  minDuration: 260,
  maxDuration: 420,
  endScale: 0.3,
};

const FLOAT_TEXT = { size: 24, duration: 900, rise: 46, stroke: 6, startScale: 0.4, popMs: 220, holdRatio: 0.55 };

const PLACE = { sparkOffset: 30, sparkCount: 7, pitchStep: 2 };

const COMBO = { window: 5000, maxSteps: 7, pitchStep: 2, showFrom: 2, textSize: 20, lift: 20 };

const FLOW = {
  step: 190,
  electronPeriod: 900,
  electrons: 3,
  minSegment: 60,
  glowWidth: 14,
  glowAlpha: 0.22,
  coreWidth: 5,
  coreColor: 0xfff3b0,
  coreAlpha: 0.9,
  headRadius: 7,
  haloRadius: 14,
  haloAlpha: 0.4,
  electronRadius: 3.5,
  componentPop: 1.14,
  pitchStep: 2,
  endPause: 120,
  solvedDelay: 900,
  flashMs: 220,
  flashColor: [255, 240, 160],
  signSize: 34,
  signDuration: 700,
  signLift: 30,
  startSparks: 12,
  endSparks: 14,
  bannerSize: 46,
  bannerDuration: 1500,
  bannerRise: 30,
};

const FAIL_FX = {
  stagger: 160,
  shakeMs: 380,
  shakeForce: 0.014,
  flashMs: 160,
  flashColor: [255, 236, 170],
  softShakeMs: 160,
  softShakeForce: 0.004,
};

const BOARD_ART = {
  perspectiveInset: 80,
  shadowOffset: 24,
  shadowHeight: 34,
  shadowWidthRatio: 0.9,
  shadowAlpha: 0.38,
  fill: 0x1d3048,
  outline: 0x0a0f1c,
  outlineWidth: 3,
  lampColor: 0xf5c542,
  lampAlpha: 0.075,
  lampTop: 100,
  lampHeight: 230,
  lampWidthRatio: 0.7,
  gridColor: 0x2f5170,
  gridAlpha: 0.42,
  gridRows: 7,
  gridColumns: 9,
  edgeAlpha: 0.22,
  lipColor: 0x0d1726,
  lipAlpha: 0.5,
  lipInset: 10,
  lipBottom: 20,
  lipHeight: 14,
};

const SCHEMATIC = {
  width: 430,
  height: 92,
  left: 410,
  bottom: 20,
  radius: 12,
  fill: 0x0f2136,
  fillAlpha: 0.72,
  borderAlpha: 0.3,
  labelSize: 11,
  labelAlpha: 0.75,
  labelPadding: { x: 12, y: 8 },
  baseline: 56,
  margin: 18,
  lineAlpha: 0.45,
  batteryLead: 30,
  batteryGap: 8,
  batteryLong: 12,
  batteryShort: 7,
  resistorStart: 76,
  resistorEnd: 150,
  zigzagSteps: 6,
  zigzagHeight: 8,
  ledWidth: 20,
  ledHalfHeight: 10,
  ledLead: 20,
  wireBetween: 34,
  ledSpan: 74,
  returnDrop: 24,
};

const SHORT_LABELS = {
  battery: 'Batteria',
  resistor: 'Resistore',
  led: 'LED',
  button: 'Pulsante',
  capacitor: 'Condensatore',
  potentiometer: 'Potenziometro',
};

function distanceToSegment(px, py, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared ? Phaser.Math.Clamp(((px - a.x) * dx + (py - a.y) * dy) / lengthSquared, 0, 1) : 0;
  return Math.hypot(px - (a.x + t * dx), py - (a.y + t * dy));
}

function normalizeAngle(angle) {
  return ((angle % FULL_TURN) + FULL_TURN) % FULL_TURN;
}

function chipLabel(instance) {
  const base = SHORT_LABELS[instance.type] || instance.type;
  if (instance.type === 'resistor') return `${base} ${instance.value}Ω`;
  if (instance.type === 'led') return `${base} ${LED_COLORS[instance.color]?.label ?? ''}`.trim();
  if (instance.type === 'capacitor') return `${base} ${instance.value ?? DEFAULT_CAPACITOR_UF}µF`;
  if (instance.type === 'battery') return `${base} ${BATTERY_VOLTS}V`;
  return base;
}

function chipColor(instance) {
  if (instance.type === 'led') return LED_COLORS[instance.color]?.color ?? theme.color('accent');
  return componentDefinition(instance.type)?.color ?? theme.color('panelAlt');
}

export class CircuitPuzzle {
  constructor(scene, area, mission, { onSolved, onFailed, onVerified, onChange, tooltip = null, makeButton = null } = {}) {
    this.scene = scene;
    this.area = area;
    this.mission = mission;
    this.onSolved = onSolved;
    this.onFailed = onFailed;
    this.onVerified = onVerified;
    this.onChange = onChange;
    this.tooltip = tooltip;
    this.makeButton = makeButton;
    this.motion = new Set();
    this.pendingVerify = null;
    this.planTimer = null;
    this.crossings = [];
    this.untangled = false;
    this.combo = { count: 0, at: 0 };
    this.effects = new Set();
    this.flow = null;
    this.model = new CircuitModel();
    this.views = new Map();
    this.chips = new Map();
    this.selected = null;
    this.locked = false;
    this.destroyed = false;
    this.eraser = false;
    this.hoveredWire = null;
    this.wirePaths = [];
    this.spawn = null;
    this.dragState = null;
    this.trayHighlight = false;

    this.scene.input.dragDistanceThreshold = DRAG_START_DISTANCE;

    this.board = scene.add.graphics().setDepth(DEPTH.board);
    this.drawBoard();
    if (mission.schematic) this.drawSchematic();

    this.wireGraphics = scene.add.graphics().setDepth(DEPTH.wires);
    this.crossGraphics = scene.add.graphics().setDepth(DEPTH.crossings);
    this.flowGraphics = scene.add.graphics().setDepth(DEPTH.flow).setBlendMode(Phaser.BlendModes.ADD);
    this.previewGraphics = scene.add.graphics().setDepth(DEPTH.preview);
    this.targetGraphics = scene.add.graphics().setDepth(DEPTH.targets);
    this.pulse = 0;
    this.terminalPress = null;
    this.trayGraphics = scene.add.graphics().setDepth(DEPTH.tray);
    this.emptyHint = scene.add
      .text(area.x + area.width / 2, area.y + area.height / 2, 'Trascina qui i componenti dal cassetto', {
        fontFamily: FONT_BODY,
        fontSize: `${HINTS.emptySize}px`,
        fontStyle: 'bold',
        color: theme.css('textDim'),
      })
      .setOrigin(0.5)
      .setAlpha(HINTS.emptyAlpha)
      .setDepth(DEPTH.boardHint);
    this.wireHint = scene.add
      .text(area.x + area.width / 2, area.y + HINTS.wireTop, 'Per collegare: trascina da un pallino verde a un altro. Oppure tocca un pallino e poi l’altro.', {
        fontFamily: FONT_BODY,
        fontSize: `${HINTS.wireSize}px`,
        fontStyle: 'bold',
        color: theme.css('accent'),
        backgroundColor: theme.css('panel'),
        padding: HINTS.wirePadding,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.wireHint)
      .setVisible(false);
    this.buildTray();
    this.redrawWires();
    this.nudgeTimer = scene.time.addEvent({ delay: NUDGE.every, loop: true, callback: () => this.nudgeTray() });
    this.onUpdate = (time, delta) => {
      this.drawTargets(delta);
      this.updateFlow(delta);
    };
    scene.events.on('update', this.onUpdate);

    this.onDragStart = (pointer, gameObject) => {
      if (this.destroyed || this.locked || this.isMoving()) return;
      const root = gameObject?.getData?.('componentRoot');
      if (!root) return;
      this.tooltip?.hide();
      this.dragState = {
        root,
        id: gameObject.getData('componentId'),
        pointerX: pointer.worldX,
        pointerY: pointer.worldY,
        rootX: root.x,
        rootY: root.y,
      };
    };
    this.onDrag = (pointer) => {
      if (this.destroyed || this.locked || !this.dragState) return;
      const { root, pointerX, pointerY, rootX, rootY } = this.dragState;
      const position = this.clampToBoard(rootX + (pointer.worldX - pointerX), rootY + (pointer.worldY - pointerY));
      root.x = position.x;
      root.y = position.y;
      this.setTrayHighlight(this.isOverTray(pointer));
      this.redrawWires();
    };
    this.onDragEnd = (pointer) => {
      const state = this.dragState;
      this.dragState = null;
      this.setTrayHighlight(false);
      if (!state || this.destroyed || this.locked) return;
      if (state.id && this.isOverTray(pointer)) this.returnToTray(state.id);
    };
    this.onPointerDown = (pointer, over = []) => {
      if (this.destroyed || this.locked || over.length) return;
      if (!this.eraser) {
        const near = this.nearestTerminal(pointer.worldX, pointer.worldY);
        if (near) {
          const [componentId, name] = near.split('.');
          const circle = this.views.get(componentId)?.terminals.get(name)?.circle;
          if (circle) {
            this.handleTerminal(near, circle);
            return;
          }
        }
        this.clearSelection();
        return;
      }
      const wire = this.wireAt(pointer.worldX, pointer.worldY);
      if (!wire) return;
      this.model.removeWire(wire.a, wire.b);
      this.hoveredWire = null;
      audio.play('pop');
      this.redrawWires();
      this.notifyChange();
    };
    this.onPointerMove = (pointer, over = []) => {
      if (this.spawn) {
        this.spawn.view.container.setPosition(pointer.worldX, pointer.worldY);
        this.setTrayHighlight(false);
        return;
      }
      if (this.pendingSecond) {
        const pending = this.pendingSecond;
        if (Math.hypot(pointer.worldX - pending.x, pointer.worldY - pending.y) >= DRAG_WIRE_THRESHOLD) {
          this.pendingSecond = null;
          this.clearSelection();
          this.selected = { id: pending.id, circle: pending.circle };
          this.terminalPress = { id: pending.id, x: pending.x, y: pending.y };
          pending.circle.setFillStyle(theme.color('accent'));
          pending.circle.setScale(SELECTED_TERMINAL_SCALE);
        }
      }
      if (this.selected) this.drawPreview(pointer);
      if (!this.eraser || this.destroyed || this.locked) return;
      const wire = over.length ? null : this.wireAt(pointer.worldX, pointer.worldY);
      if (wire === this.hoveredWire) return;
      this.hoveredWire = wire;
      this.redrawWires();
    };
    this.onPointerUp = (pointer) => {
      if (this.spawn) {
        this.finishSpawn(pointer);
        return;
      }
      const pending = this.pendingSecond;
      this.pendingSecond = null;
      if (pending && this.selected && !this.destroyed && !this.locked) {
        this.connect(this.selected.id, pending.id);
        return;
      }
      const press = this.terminalPress;
      this.terminalPress = null;
      if (!press || !this.selected || this.selected.id !== press.id || this.destroyed || this.locked) return;
      const moved = Math.hypot(pointer.worldX - press.x, pointer.worldY - press.y);
      if (moved < DRAG_WIRE_THRESHOLD) return;
      const target = this.nearestTerminal(pointer.worldX, pointer.worldY);
      if (target && target !== press.id) {
        this.connect(press.id, target);
      } else {
        this.clearSelection();
      }
    };
    this.onEscape = () => {
      this.clearSelection();
      if (!this.eraser) return;
      this.setEraser(false);
      this.onEraserExit?.();
    };
    scene.input.on('dragstart', this.onDragStart);
    scene.input.on('drag', this.onDrag);
    scene.input.on('dragend', this.onDragEnd);
    scene.input.on('pointerdown', this.onPointerDown);
    scene.input.on('pointermove', this.onPointerMove);
    scene.input.on('pointerup', this.onPointerUp);
    scene.input.on('pointerupoutside', this.onPointerUp);
    scene.input.keyboard?.on('keydown-ESC', this.onEscape);
  }

  nearestTerminal(x, y, maxDistance = SNAP_DISTANCE) {
    let best = null;
    let bestDistance = maxDistance;
    this.views.forEach((view, componentId) => {
      view.terminals.forEach((terminal, name) => {
        const position = view.getTerminalPosition(name);
        const distance = Math.hypot(position.x - x, position.y - y);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = `${componentId}.${name}`;
        }
      });
    });
    return best;
  }

  drawTargets(delta) {
    const graphics = this.targetGraphics;
    if (!graphics) return;
    graphics.clear();
    if (!this.selected || this.locked) return;
    this.pulse = (this.pulse + delta / TARGET_RING.period) % 1;
    const wave = Math.sin(this.pulse * Math.PI * 2);
    this.views.forEach((view, componentId) => {
      view.terminals.forEach((terminal, name) => {
        const id = `${componentId}.${name}`;
        const position = view.getTerminalPosition(name);
        if (id === this.selected.id) {
          graphics.lineStyle(TARGET_RING.stroke, theme.color('accent'), TARGET_RING.selectedAlpha);
          graphics.strokeCircle(position.x, position.y, TARGET_RING.selectedRadius + wave * TARGET_RING.selectedPulse);
          return;
        }
        const linked = this.model.hasWire(this.selected.id, id);
        graphics.lineStyle(TARGET_RING.stroke, linked ? theme.color('danger') : 0xffffff, TARGET_RING.alpha + wave * TARGET_RING.alphaPulse);
        graphics.strokeCircle(position.x, position.y, TARGET_RING.radius + wave * TARGET_RING.pulse);
      });
    });
  }

  drawPreview(pointer) {
    const graphics = this.previewGraphics;
    graphics.clear();
    if (!this.selected) return;
    const start = this.terminalPosition(this.selected.id);
    if (!start) return;
    const target = this.nearestTerminal(pointer.worldX, pointer.worldY);
    const snapped = target && target !== this.selected.id ? this.terminalPosition(target) : null;
    const end = snapped || { x: pointer.worldX, y: pointer.worldY };
    const color = snapped ? theme.color('primary') : theme.color('accent');
    const steps = PREVIEW.dashes;
    graphics.lineStyle(PREVIEW.stroke, color, PREVIEW.alpha);
    for (let index = 0; index < steps; index += 2) {
      const t0 = index / steps;
      const t1 = (index + 1) / steps;
      graphics.lineBetween(
        start.x + (end.x - start.x) * t0,
        start.y + (end.y - start.y) * t0,
        start.x + (end.x - start.x) * t1,
        start.y + (end.y - start.y) * t1,
      );
    }
    if (snapped) {
      graphics.lineStyle(PREVIEW.stroke, theme.color('primary'), 1);
      graphics.strokeCircle(snapped.x, snapped.y, PREVIEW.snapRadius);
    }
  }

  connect(first, second) {
    if (this.model.hasWire(first, second)) {
      this.model.removeWire(first, second);
      audio.play('pop');
      this.combo.count = 0;
    } else {
      this.model.addWire(first, second);
      const now = this.scene.time.now;
      this.combo.count = now - this.combo.at < COMBO.window ? this.combo.count + 1 : 0;
      this.combo.at = now;
      audio.play('snap', { pitch: Math.min(this.combo.count, COMBO.maxSteps) * COMBO.pitchStep });
      const a = this.terminalPosition(first);
      const b = this.terminalPosition(second);
      [a, b].forEach((point) => point && this.sparkAt(point.x, point.y));
      if (this.combo.count >= COMBO.showFrom && a && b) {
        this.floatText((a.x + b.x) / 2, Math.min(a.y, b.y) - COMBO.lift, `COMBO x${this.combo.count + 1}`, { size: COMBO.textSize });
      }
    }
    this.clearSelection();
    this.redrawWires();
    this.notifyChange();
  }

  sparkAt(x, y, color = theme.color('accent'), count = SPARK.count) {
    for (let index = 0; index < count; index += 1) {
      const angle = (Math.PI * 2 * index) / count + Math.random() * SPARK.jitter;
      const distance = Phaser.Math.Between(SPARK.minDistance, SPARK.maxDistance);
      const dot = this.scene.add
        .circle(x, y, Phaser.Math.Between(SPARK.minRadius, SPARK.maxRadius), color, 1)
        .setDepth(DEPTH.sparks);
      this.effects.add(dot);
      this.scene.tweens.add({
        targets: dot,
        x: x + Math.cos(angle) * distance,
        y: y + Math.sin(angle) * distance,
        alpha: 0,
        scale: SPARK.endScale,
        duration: Phaser.Math.Between(SPARK.minDuration, SPARK.maxDuration),
        ease: 'Quad.easeOut',
        onComplete: () => {
          this.effects.delete(dot);
          dot.destroy();
        },
      });
    }
  }

  floatText(
    x,
    y,
    text,
    { size = FLOAT_TEXT.size, color = theme.css('accent'), duration = FLOAT_TEXT.duration, rise = FLOAT_TEXT.rise } = {},
  ) {
    const label = this.scene.add
      .text(x, y, text, { fontFamily: FONT_BODY, fontSize: `${size}px`, fontStyle: 'bold', color })
      .setOrigin(0.5)
      .setDepth(DEPTH.floatText)
      .setStroke(theme.css('background'), FLOAT_TEXT.stroke)
      .setScale(FLOAT_TEXT.startScale);
    this.effects.add(label);
    this.scene.tweens.add({ targets: label, scale: 1, duration: FLOAT_TEXT.popMs, ease: 'Back.easeOut' });
    this.scene.tweens.add({
      targets: label,
      y: y - rise,
      alpha: 0,
      delay: duration * FLOAT_TEXT.holdRatio,
      duration: duration * (1 - FLOAT_TEXT.holdRatio),
      onComplete: () => {
        this.effects.delete(label);
        label.destroy();
      },
    });
    return label;
  }

  notifyChange() {
    if (!this.destroyed) this.onChange?.(this);
  }

  clampToBoard(x, y) {
    const margin = BOARD_MARGIN;
    return {
      x: Phaser.Math.Clamp(x, this.area.x + margin, this.area.x + this.area.width - margin),
      y: Phaser.Math.Clamp(y, this.area.y + margin, this.area.y + this.area.height - margin),
    };
  }

  isOverBoard(pointer) {
    const { x, y, width, height } = this.area;
    return pointer.worldX >= x && pointer.worldX <= x + width && pointer.worldY >= y && pointer.worldY <= y + height;
  }

  isOverTray(pointer) {
    return pointer.worldY >= TRAY.y - TRAY_STYLE.dropMargin && pointer.worldX >= TRAY.x && pointer.worldX <= TRAY.x + TRAY.width;
  }

  buildTray() {
    const components = this.mission.components || [];
    const tools = this.makeButton ? TOOLS.autoWidth + TOOLS.untangleWidth + CHIP.gap : TOOLS.autoWidth;
    const available = TRAY.width - TRAY_STYLE.labelWidth - tools - CHIP.gap * TRAY_STYLE.sectionGaps;
    const chipWidth = Math.min(CHIP.maxWidth, (available - CHIP.gap * (components.length - 1)) / Math.max(1, components.length));
    const chipHeight = TRAY.height - CHIP.inset;
    const centerY = TRAY.y + TRAY.height / 2;

    this.trayZone = this.scene.add
      .zone(TRAY.x + TRAY.width / 2, centerY, TRAY.width, TRAY.height)
      .setDepth(DEPTH.tray)
      .setInteractive();
    this.tooltip?.attach(this.trayZone, () =>
      this.spawn || this.dragState
        ? null
        : 'CASSETTO: qui ci sono i pezzi della missione. Trascinali sul banco. Per togliere un pezzo dal banco, riportalo qui.',
    );

    this.trayLabel = this.scene.add
      .text(TRAY.x + TRAY_STYLE.padding, centerY, 'CASSETTO', {
        fontFamily: FONT_BODY,
        fontSize: `${TRAY_STYLE.labelSize}px`,
        fontStyle: 'bold',
        color: theme.css('textDim'),
      })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.trayItems);

    const chipsLeft = TRAY.x + TRAY_STYLE.labelWidth;
    const chipsRight = chipsLeft + components.length * (chipWidth + CHIP.gap) - CHIP.gap;
    this.trayEmpty = this.scene.add
      .text((chipsLeft + Math.max(chipsRight, chipsLeft + available)) / 2, centerY, 'Tutti i pezzi sono sul banco. Riporta qui un pezzo per toglierlo.', {
        fontFamily: FONT_BODY,
        fontSize: `${TRAY_STYLE.emptySize}px`,
        color: theme.css('textDim'),
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.trayItems)
      .setVisible(false);

    components.forEach((instance, index) => {
      const x = chipsLeft + chipWidth / 2 + index * (chipWidth + CHIP.gap);
      const root = this.scene.add.container(x, centerY).setDepth(DEPTH.trayItems);
      const graphics = this.scene.add.graphics();
      const draw = (hover) => {
        graphics.clear();
        graphics.fillStyle(hover ? theme.color('wire') : theme.color('panelAlt'), hover ? CHIP.hoverAlpha : 1);
        graphics.fillRoundedRect(-chipWidth / 2, -chipHeight / 2, chipWidth, chipHeight, CHIP.radius);
        graphics.lineStyle(2, hover ? theme.color('accent') : theme.color('wire'), hover ? 1 : CHIP.borderAlpha);
        graphics.strokeRoundedRect(-chipWidth / 2, -chipHeight / 2, chipWidth, chipHeight, CHIP.radius);
        graphics.fillStyle(chipColor(instance), 1);
        graphics.fillCircle(-chipWidth / 2 + CHIP.dotX, 0, CHIP.dotRadius);
        graphics.lineStyle(2, BOARD_ART.outline, 1);
        graphics.strokeCircle(-chipWidth / 2 + CHIP.dotX, 0, CHIP.dotRadius);
      };
      draw(false);
      const label = this.scene.add
        .text(-chipWidth / 2 + CHIP.textX, 0, chipLabel(instance), {
          fontFamily: FONT_BODY,
          fontSize: `${CHIP.textSize}px`,
          fontStyle: 'bold',
          color: theme.css('text'),
          wordWrap: { width: chipWidth - CHIP.textMargin },
        })
        .setOrigin(0, 0.5);
      for (let size = CHIP.textSize; label.width > chipWidth - CHIP.textMargin && size > CHIP.minTextSize; size -= 1) {
        label.setFontSize(size - 1);
      }
      const zone = this.scene.add.zone(0, 0, chipWidth, chipHeight).setInteractive({ useHandCursor: true });
      zone.on('pointerover', () => {
        draw(true);
        if (!this.spawn) {
          this.scene.tweens.add({ targets: root, y: centerY - CHIP.hoverLift, duration: CHIP.hoverMs, ease: 'Quad.easeOut' });
        }
      });
      zone.on('pointerout', () => {
        draw(false);
        this.scene.tweens.add({ targets: root, y: centerY, duration: CHIP.hoverMs });
      });
      zone.on('pointerdown', (pointer) => this.beginSpawn(instance, pointer));
      const definition = componentDefinition(instance.type);
      this.tooltip?.attach(zone, `${definition?.label || instance.type}: ${definition?.hint || ''}\nTrascinalo sul banco.`);
      root.add([graphics, label, zone]);
      this.chips.set(instance.id, { root, zone, instance, draw, baseY: centerY });
    });

    this.buildTools(centerY, chipHeight);
    this.drawTray();
  }

  buildTools(centerY, chipHeight) {
    const autoX = TRAY.x + TRAY.width - CHIP.gap - TOOLS.autoWidth / 2;
    if (!this.makeButton) return;
    const auto = this.makeButton(this.scene, {
      x: autoX,
      y: centerY,
      width: TOOLS.autoWidth,
      height: chipHeight,
      label: 'AUTO',
      icon: 'wand',
      variant: 'primary',
      fontSize: TOOLS.fontSize,
      depth: DEPTH.trayItems,
      hint: 'Metto io tutti i componenti sul banco, nelle posizioni consigliate. I fili restano attaccati.',
      onClick: () => this.autoArrange(),
    });
    this.autoButton = { root: auto, zone: auto.zone };
    const untangle = this.makeButton(this.scene, {
      x: autoX - TOOLS.autoWidth / 2 - CHIP.gap - TOOLS.untangleWidth / 2,
      y: centerY,
      width: TOOLS.untangleWidth,
      height: chipHeight,
      label: 'SBROGLIA',
      icon: 'untangle',
      variant: 'secondary',
      fontSize: TOOLS.fontSize,
      depth: DEPTH.trayItems,
      hint: 'Sposto e giro i pezzi sul banco perché i fili non si incrocino. Attenzione: se lo usi, niente bonus Fili in ordine.',
      onClick: () => this.untangle(),
    });
    this.untangleButton = { root: untangle, zone: untangle.zone };
  }

  refreshTray() {
    const anyInTray = Array.from(this.chips.keys()).some((id) => !this.views.has(id));
    this.trayEmpty?.setVisible(!anyInTray && this.chips.size > 0);
  }

  nudgeTray() {
    if (this.destroyed || this.locked || this.spawn || this.views.size > 0) return;
    let index = 0;
    this.chips.forEach((chip) => {
      if (!chip.root.visible) return;
      this.scene.tweens.add({
        targets: chip.root,
        y: chip.baseY - NUDGE.lift,
        duration: NUDGE.duration,
        delay: index * NUDGE.stagger,
        yoyo: true,
        ease: 'Quad.easeOut',
      });
      index += 1;
    });
  }

  isMoving() {
    return Boolean(this.planTimer) || this.motion.size > 0 || Array.from(this.views.values()).some((view) => view.rotating);
  }

  startMotion(id, config) {
    const entry = { id, tween: null };
    entry.tween = this.scene.tweens.add({
      ...config,
      onComplete: () => {
        this.motion.delete(entry);
        config.onComplete?.();
      },
    });
    this.motion.add(entry);
    return entry.tween;
  }

  stopMotion(id) {
    this.motion.forEach((entry) => {
      if (id !== undefined && entry.id !== id) return;
      entry.tween.stop();
      this.motion.delete(entry);
    });
  }

  cancelPending() {
    this.pendingVerify?.remove(false);
    this.pendingVerify = null;
    this.planTimer?.remove(false);
    this.planTimer = null;
  }

  autoArrange() {
    if (this.destroyed || this.locked || this.spawn || this.isMoving()) return;
    this.clearSelection();
    audio.play('pop');
    (this.mission.components || []).forEach((instance, index) => {
      let view = this.views.get(instance.id);
      if (!view) {
        const start = this.trayChipPosition(instance.id) || this.targetPosition(instance.id);
        view = this.createView(instance, start.x, start.y);
      }
      const target = this.targetPosition(instance.id);
      const baseAngle = normalizeAngle(Number(instance.rotation) || 0);
      view.rotation = baseAngle;
      view.currentAngle = baseAngle;
      view.applyAngle(baseAngle);
      this.startMotion(instance.id, {
        targets: view.container,
        x: target.x,
        y: target.y,
        delay: index * ARRANGE.stagger,
        duration: ARRANGE.duration,
        ease: 'Back.easeOut',
        onUpdate: () => this.redrawWires(),
        onComplete: () => {
          this.redrawWires();
          if (this.motion.size === 0) this.notifyChange();
        },
      });
    });
    this.notifyChange();
  }

  drawTray() {
    const graphics = this.trayGraphics;
    graphics.clear();
    graphics.fillStyle(theme.color('panel'), TRAY_STYLE.fillAlpha);
    graphics.fillRoundedRect(TRAY.x, TRAY.y, TRAY.width, TRAY.height, TRAY_STYLE.radius);
    graphics.lineStyle(
      2,
      this.trayHighlight ? theme.color('accent') : theme.color('wire'),
      this.trayHighlight ? 1 : TRAY_STYLE.idleBorderAlpha,
    );
    graphics.strokeRoundedRect(TRAY.x, TRAY.y, TRAY.width, TRAY.height, TRAY_STYLE.radius);
    this.trayLabel?.setText(this.trayHighlight ? 'RILASCIA QUI' : 'CASSETTO');
    this.trayLabel?.setColor(this.trayHighlight ? theme.css('accent') : theme.css('textDim'));
  }

  setTrayHighlight(active) {
    if (this.trayHighlight === active) return;
    this.trayHighlight = active;
    this.drawTray();
  }

  isPlaced(id) {
    return this.views.has(id);
  }

  trayChipPosition(id) {
    const chip = this.chips.get(id);
    return chip ? { x: chip.root.x, y: chip.root.y } : null;
  }

  targetPosition(id) {
    const custom = this.mission.layout?.[id];
    if (custom) return { x: custom.x, y: custom.y };
    const components = this.mission.components || [];
    const index = Math.max(0, components.findIndex((component) => component.id === id));
    const columns = Math.min(FALLBACK_LAYOUT_COLUMNS, Math.max(1, components.length));
    const rows = Math.ceil(components.length / columns);
    return {
      x: this.area.x + (this.area.width / columns) * ((index % columns) + 0.5),
      y: this.area.y + (this.area.height / rows) * (Math.floor(index / columns) + 0.5),
    };
  }

  controlPosition(id) {
    const view = this.views.get(id);
    if (!view) return null;
    const local = (view.definition.height / 2 + CONTROL_CHIP_OFFSET) * COMPONENT_SCALE;
    const radians = Phaser.Math.DegToRad(view.currentAngle ?? view.rotation ?? 0);
    return { x: view.container.x - local * Math.sin(radians), y: view.container.y + local * Math.cos(radians) };
  }

  createView(instance, x, y) {
    this.model.addComponent(instance);
    const view = new ComponentView(this.scene, instance, {
      x,
      y,
      tooltip: this.tooltip,
      model: this.model,
      onTerminal: (terminalId, circle) => this.handleTerminal(terminalId, circle),
      onChange: () => {
        this.redrawWires();
        this.notifyChange();
      },
    });
    view.dragZone?.setData('componentId', instance.id);
    this.views.set(instance.id, view);
    this.chips.get(instance.id)?.root.setVisible(false);
    this.refreshTray();
    return view;
  }

  beginSpawn(instance, pointer) {
    if (this.destroyed || this.locked || this.spawn || this.isPlaced(instance.id)) return;
    this.clearSelection();
    audio.play('pop');
    const view = this.createView(instance, pointer.worldX, pointer.worldY);
    view.container.setDepth(DEPTH.dragging).setAlpha(SPAWN_ALPHA);
    this.tooltip?.hide();
    this.spawn = { id: instance.id, view };
    this.refreshTray();
  }

  finishSpawn(pointer) {
    const { id, view } = this.spawn;
    this.spawn = null;
    if (this.destroyed) return;
    if (this.locked || !this.isOverBoard(pointer)) {
      this.returnToTray(id);
      return;
    }
    const position = this.clampToBoard(pointer.worldX, pointer.worldY);
    view.container.setPosition(position.x, position.y).setDepth(DEPTH.components).setAlpha(1);
    view.pop();
    audio.play('place', { pitch: this.views.size * PLACE.pitchStep });
    this.sparkAt(position.x, position.y + PLACE.sparkOffset, theme.color('primary'), PLACE.sparkCount);
    this.redrawWires();
    this.notifyChange();
  }

  placeAt(id, x, y) {
    const instance = (this.mission.components || []).find((component) => component.id === id);
    if (!instance || this.isPlaced(id) || this.locked) return false;
    const position = this.clampToBoard(x, y);
    this.createView(instance, position.x, position.y);
    this.redrawWires();
    this.notifyChange();
    return true;
  }

  returnToTray(id) {
    const view = this.views.get(id);
    if (!view) return;
    if (this.selected?.id?.startsWith(`${id}.`)) this.clearSelection();
    this.stopMotion(id);
    view.destroy();
    this.views.delete(id);
    this.model.removeComponent(id);
    this.chips.get(id)?.root.setVisible(true);
    this.refreshTray();
    this.hoveredWire = null;
    audio.play('pop');
    this.redrawWires();
    this.notifyChange();
  }

  setEraser(active) {
    this.eraser = Boolean(active) && !this.locked;
    this.hoveredWire = null;
    this.clearSelection();
    if (this.boardLabel) this.setBoardLabel(this.eraser ? 'GOMMA ATTIVA: tocca un filo' : 'BANCO DI LAVORO', this.eraser);
    this.redrawWires();
    return this.eraser;
  }

  wireAt(x, y) {
    let best = null;
    let bestDistance = ERASER_HIT_DISTANCE;
    this.wirePaths.forEach(({ wire, points }) => {
      for (let index = 1; index < points.length; index += 1) {
        const distance = distanceToSegment(x, y, points[index - 1], points[index]);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = wire;
        }
      }
    });
    return best;
  }

  drawBoard() {
    const { x, y, width, height } = this.area;
    const graphics = this.board;
    graphics.clear();

    const art = BOARD_ART;
    graphics.fillStyle(0x000000, art.shadowAlpha);
    graphics.fillEllipse(x + width / 2, y + height + art.shadowOffset, width * art.shadowWidthRatio, art.shadowHeight);

    const topInset = art.perspectiveInset;
    graphics.fillStyle(art.fill, 1);
    graphics.beginPath();
    graphics.moveTo(x + topInset, y);
    graphics.lineTo(x + width - topInset, y);
    graphics.lineTo(x + width, y + height);
    graphics.lineTo(x, y + height);
    graphics.closePath();
    graphics.fillPath();
    graphics.lineStyle(art.outlineWidth, art.outline, 1);
    graphics.strokePath();

    graphics.fillStyle(art.lampColor, art.lampAlpha);
    graphics.fillEllipse(x + width / 2, y + art.lampTop, width * art.lampWidthRatio, art.lampHeight);

    graphics.lineStyle(2, art.gridColor, art.gridAlpha);
    for (let index = 1; index < art.gridRows; index += 1) {
      const t = index / art.gridRows;
      const leftX = Phaser.Math.Linear(x + topInset, x, t);
      const rightX = Phaser.Math.Linear(x + width - topInset, x + width, t);
      const lineY = y + height * t;
      graphics.lineBetween(leftX, lineY, rightX, lineY);
    }
    for (let index = 1; index < art.gridColumns; index += 1) {
      const t = index / art.gridColumns;
      const topX = x + topInset + (width - topInset * 2) * t;
      const bottomX = x + width * t;
      graphics.lineBetween(topX, y, bottomX, y + height);
    }

    graphics.lineStyle(art.outlineWidth, theme.color('primary'), art.edgeAlpha);
    graphics.lineBetween(x + topInset, y + 1, x + width - topInset, y + 1);
    graphics.fillStyle(art.lipColor, art.lipAlpha);
    graphics.fillRect(x + art.lipInset, y + height - art.lipBottom, width - art.lipInset * 2, art.lipHeight);

    this.boardTab = this.scene.add.graphics().setDepth(DEPTH.boardTab);
    this.boardLabel = this.scene.add
      .text(0, 0, '', {
        fontFamily: FONT_BODY,
        fontSize: `${BOARD_TAB.fontSize}px`,
        fontStyle: 'bold',
        color: theme.css('textDim'),
      })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.boardTabLabel);
    this.setBoardLabel('BANCO DI LAVORO', false);
  }

  setBoardLabel(text, alert) {
    const color = alert ? theme.color('danger') : theme.color('wire');
    this.boardLabel.setText(text).setColor(alert ? theme.css('danger') : theme.css('textDim'));
    const width = this.boardLabel.width + BOARD_TAB.padding * 2;
    const height = BOARD_TAB.height;
    const left = this.area.x + BOARD_TAB.offset;
    const top = this.area.y - height + BOARD_TAB.overlap;
    const corners = { tl: BOARD_TAB.radius, tr: BOARD_TAB.radius, bl: 0, br: 0 };
    this.boardTab.clear();
    this.boardTab.fillStyle(theme.color('panel'), BOARD_TAB.fillAlpha);
    this.boardTab.fillRoundedRect(left, top, width, height, corners);
    this.boardTab.lineStyle(2, color, alert ? BOARD_TAB.alertAlpha : BOARD_TAB.idleAlpha);
    this.boardTab.strokeRoundedRect(left, top, width, height, corners);
    this.boardLabel.setPosition(left + BOARD_TAB.padding, top + height / 2);
  }

  drawSchematic() {
    const graphics = this.board;
    const art = SCHEMATIC;
    const panelX = this.area.x + art.left;
    const panelY = this.area.y + this.area.height - art.height - art.bottom;

    graphics.fillStyle(art.fill, art.fillAlpha);
    graphics.fillRoundedRect(panelX, panelY, art.width, art.height, art.radius);
    graphics.lineStyle(1, theme.color('wire'), art.borderAlpha);
    graphics.strokeRoundedRect(panelX, panelY, art.width, art.height, art.radius);

    this.schematicLabel = this.scene.add
      .text(panelX + art.labelPadding.x, panelY + art.labelPadding.y, 'SCHEMA', {
        fontFamily: FONT_BODY,
        fontSize: `${art.labelSize}px`,
        fontStyle: 'bold',
        color: theme.css('textDim'),
      })
      .setAlpha(art.labelAlpha)
      .setDepth(DEPTH.boardHint);

    const baseY = panelY + art.baseline;
    const startX = panelX + art.margin;
    const endX = panelX + art.width - art.margin;
    graphics.lineStyle(2, theme.color('textDim'), art.lineAlpha);

    const longPlateX = startX + art.batteryLead;
    const shortPlateX = longPlateX + art.batteryGap;
    graphics.lineBetween(startX, baseY, longPlateX, baseY);
    graphics.lineBetween(longPlateX, baseY - art.batteryLong, longPlateX, baseY + art.batteryLong);
    graphics.lineBetween(shortPlateX, baseY - art.batteryShort, shortPlateX, baseY + art.batteryShort);

    const zigzagStart = startX + art.resistorStart;
    const zigzagEnd = startX + art.resistorEnd;
    graphics.lineBetween(shortPlateX, baseY, zigzagStart, baseY);
    const stepWidth = (zigzagEnd - zigzagStart) / art.zigzagSteps;
    const points = [{ x: zigzagStart, y: baseY }];
    for (let index = 0; index < art.zigzagSteps; index += 1) {
      points.push({
        x: zigzagStart + stepWidth * (index + 0.5),
        y: baseY + (index % 2 === 0 ? -art.zigzagHeight : art.zigzagHeight),
      });
      points.push({ x: zigzagStart + stepWidth * (index + 1), y: baseY });
    }
    for (let index = 1; index < points.length; index += 1) {
      graphics.lineBetween(points[index - 1].x, points[index - 1].y, points[index].x, points[index].y);
    }

    const drawLed = (ledX) => {
      const tipX = ledX + art.ledWidth;
      graphics.lineBetween(ledX, baseY, tipX, baseY - art.ledHalfHeight);
      graphics.lineBetween(ledX, baseY, tipX, baseY + art.ledHalfHeight);
      graphics.lineBetween(tipX, baseY - art.ledHalfHeight, tipX, baseY + art.ledHalfHeight);
      graphics.lineBetween(tipX, baseY, tipX + art.ledLead, baseY);
    };

    const firstLed = zigzagEnd + art.wireBetween;
    const secondLed = firstLed + art.ledSpan;
    graphics.lineBetween(zigzagEnd, baseY, firstLed, baseY);
    drawLed(firstLed);
    graphics.lineBetween(firstLed + art.ledWidth + art.ledLead, baseY, secondLed, baseY);
    drawLed(secondLed);
    graphics.lineBetween(secondLed + art.ledWidth + art.ledLead, baseY, endX, baseY);

    const returnY = baseY + art.returnDrop;
    graphics.lineBetween(endX, baseY, endX, returnY);
    graphics.lineBetween(endX, returnY, startX, returnY);
    graphics.lineBetween(startX, returnY, startX, baseY);
  }

  handleTerminal(terminalId, circle) {
    if (this.destroyed || this.locked || this.spawn) return;
    this.tooltip?.hide();

    if (this.eraser) {
      const attached = this.model.wires.filter((wire) => wire.a === terminalId || wire.b === terminalId);
      attached.forEach((wire) => this.model.removeWire(wire.a, wire.b));
      audio.play(attached.length ? 'pop' : 'click');
      this.hoveredWire = null;
      this.redrawWires();
      if (attached.length) this.notifyChange();
      return;
    }

    if (!this.selected) {
      audio.play('click');
      const pointer = this.scene.input.activePointer;
      this.selected = { id: terminalId, circle };
      this.terminalPress = { id: terminalId, x: pointer.worldX, y: pointer.worldY };
      circle.setFillStyle(theme.color('accent'));
      circle.setScale(SELECTED_TERMINAL_SCALE);
      return;
    }

    if (this.selected.id === terminalId) {
      this.clearSelection();
      return;
    }

    const pointer = this.scene.input.activePointer;
    this.pendingSecond = { id: terminalId, circle, x: pointer.worldX, y: pointer.worldY };
  }

  clearSelection() {
    this.previewGraphics?.clear();
    this.terminalPress = null;
    this.pendingSecond = null;
    if (!this.selected) return;
    if (this.selected.circle?.active) {
      this.selected.circle.setFillStyle(theme.color('primary'));
      this.selected.circle.setScale(1);
    }
    this.selected = null;
  }

  terminalPosition(terminalId) {
    const [componentId, terminalName] = String(terminalId).split('.');
    const view = this.views.get(componentId);
    if (!view) return null;
    return view.getTerminalPosition(terminalName);
  }

  redrawWires(success = false) {
    const graphics = this.wireGraphics;
    if (!graphics) return;
    graphics.clear();
    this.wirePaths = [];
    this.emptyHint?.setVisible(this.views.size === 0);
    this.wireHint?.setVisible(!this.locked && this.views.size >= 2 && this.model.wires.length === 0);
    const baseColor = success ? theme.color('primary') : theme.color('wire');
    const wireDark = success ? theme.color('primaryDark') : theme.color('backgroundAlt');

    this.model.wires.forEach((wire) => {
      const wireColor = wire === this.hoveredWire ? theme.color('danger') : baseColor;
      const start = this.terminalPosition(wire.a);
      const end = this.terminalPosition(wire.b);
      if (!start || !end) return;

      const points = wireCurve(start, end);
      this.wirePaths.push({ wire, points });

      graphics.lineStyle(WIRE_STYLE.outer, wireDark, 1);
      graphics.strokePoints(points, false, false);
      graphics.lineStyle(WIRE_STYLE.inner, wireColor, 1);
      graphics.strokePoints(points, false, false);
      graphics.fillStyle(wireDark, 1);
      graphics.fillCircle(start.x, start.y, WIRE_STYLE.capOuter);
      graphics.fillCircle(end.x, end.y, WIRE_STYLE.capOuter);
      graphics.fillStyle(wireColor, 1);
      graphics.fillCircle(start.x, start.y, WIRE_STYLE.capInner);
      graphics.fillCircle(end.x, end.y, WIRE_STYLE.capInner);
    });
    this.updateCrossings(success);
  }

  updateCrossings(success = false) {
    this.crossings = findCrossings(this.wirePaths);
    const graphics = this.crossGraphics;
    if (!graphics) return;
    graphics.clear();
    if (success) return;
    this.crossings.forEach(({ x, y }) => {
      const arm = CROSS_MARK.arm;
      graphics.lineStyle(CROSS_MARK.stroke, theme.color('danger'), CROSS_MARK.alpha);
      graphics.strokeCircle(x, y, CROSS_MARK.radius);
      graphics.lineBetween(x - arm, y - arm, x + arm, y + arm);
      graphics.lineBetween(x - arm, y + arm, x + arm, y - arm);
    });
  }

  isWiredUp() {
    const components = this.mission.components || [];
    if (!components.length || components.some((instance) => !this.views.has(instance.id))) return false;
    const wired = new Set();
    this.model.wires.forEach((wire) => {
      wired.add(wire.a);
      wired.add(wire.b);
    });
    return Array.from(this.views.entries()).every(([id, view]) => {
      const names = Array.from(view.terminals.keys());
      const count = names.filter((name) => wired.has(`${id}.${name}`)).length;
      return count >= Math.min(2, names.length);
    });
  }

  untangle() {
    if (this.destroyed || this.locked || this.spawn || this.isMoving()) return;
    if (this.views.size < 2 || !this.model.wires.length) {
      this.floatText(this.area.x + this.area.width / 2, this.area.y + this.area.height / 2, PUZZLE_TEXT.untangleEmpty, {
        size: HINTS.noticeSize,
        color: theme.css('text'),
        duration: HINTS.noticeDuration,
      });
      audio.play('click');
      return;
    }
    this.clearSelection();
    audio.play('whoosh');
    this.floatText(this.area.x + this.area.width / 2, this.area.y + HINTS.bannerTop, PUZZLE_TEXT.untangleWorking, {
      size: HINTS.noticeSize,
      duration: HINTS.noticeDuration,
    });
    this.planTimer = this.scene.time.delayedCall(ARRANGE.planDelayMs, () => {
      this.planTimer = null;
      if (!this.destroyed && !this.locked) this.applyUntangle();
    });
  }

  applyUntangle() {
    const plan = planUntangle({
      views: this.views,
      wires: this.model.wires,
      area: this.area,
      layout: (id) => this.targetPosition(id),
      clamp: (x, y) => this.clampToBoard(x, y),
    });
    this.untangled = true;
    let pending = plan.placements.size;
    plan.placements.forEach((target, id) => {
      const view = this.views.get(id);
      const fromAngle = view.currentAngle ?? view.rotation;
      const delta = normalizeAngle(target.angle - fromAngle + FULL_TURN / 2) - FULL_TURN / 2;
      const proxy = { angle: fromAngle };
      this.startMotion(id, {
        targets: view.container,
        x: target.x,
        y: target.y,
        duration: ARRANGE.duration + ARRANGE.untangleExtra,
        ease: 'Back.easeOut',
      });
      this.startMotion(id, {
        targets: proxy,
        angle: fromAngle + delta,
        duration: ARRANGE.duration + ARRANGE.untangleExtra,
        ease: 'Back.easeOut',
        onUpdate: () => {
          view.currentAngle = proxy.angle;
          view.applyAngle(proxy.angle);
          this.redrawWires();
        },
        onComplete: () => {
          view.rotation = normalizeAngle(target.angle);
          view.currentAngle = view.rotation;
          view.applyAngle(view.rotation);
          pending -= 1;
          this.redrawWires();
          if (pending > 0) return;
          const center = { x: this.area.x + this.area.width / 2, y: this.area.y + HINTS.bannerTop };
          this.floatText(center.x, center.y, this.crossings.length ? PUZZLE_TEXT.untangleBetter : PUZZLE_TEXT.untangleDone, {
            size: HINTS.bannerSize,
          });
          this.notifyChange();
        },
      });
    });
  }

  playFlow(onDone) {
    const battery = Array.from(this.views.values()).find((view) => view.instance.type === 'battery');
    if (!battery) {
      onDone?.();
      return;
    }
    const plan = flowSegments({
      views: this.views,
      wirePaths: this.wirePaths,
      source: `${battery.instance.id}.plus`,
      sink: `${battery.instance.id}.minus`,
      position: (terminalId) => this.terminalPosition(terminalId),
    });
    const reached = new Set();
    this.flow = { elapsed: 0, plan, reached, finished: false, onDone };
    audio.play('charge');
    const plus = this.terminalPosition(`${battery.instance.id}.plus`);
    if (plus) {
      this.sparkAt(plus.x, plus.y, theme.color('accent'), FLOW.startSparks);
      this.floatText(plus.x, plus.y - FLOW.signLift, '+', { size: FLOW.signSize, duration: FLOW.signDuration });
    }
  }

  updateFlow(delta) {
    const flow = this.flow;
    if (!flow || this.destroyed) return;
    flow.elapsed += delta;
    const { plan, reached } = flow;
    const time = flow.elapsed;
    const graphics = this.flowGraphics;
    graphics.clear();

    plan.segments.forEach((segment) => {
      const progress = Phaser.Math.Clamp((time - segment.start * FLOW.step) / FLOW.step, 0, 1);
      if (progress <= 0) return;
      const head = pointAlong(segment, progress);
      const lit = segment.points.slice(0, head.index + 1).concat([head]);
      graphics.lineStyle(FLOW.glowWidth, theme.color('accent'), FLOW.glowAlpha);
      graphics.strokePoints(lit, false, false);
      graphics.lineStyle(FLOW.coreWidth, FLOW.coreColor, FLOW.coreAlpha);
      graphics.strokePoints(lit, false, false);
      if (progress < 1) {
        graphics.fillStyle(0xffffff, 1);
        graphics.fillCircle(head.x, head.y, FLOW.headRadius);
        graphics.fillStyle(theme.color('accent'), FLOW.haloAlpha);
        graphics.fillCircle(head.x, head.y, FLOW.haloRadius);
        return;
      }
      const speed = (FLOW.step / Math.max(FLOW.minSegment, segment.length)) * FLOW.electrons;
      for (let dot = 0; dot < FLOW.electrons; dot += 1) {
        const electron = pointAlong(segment, ((time / FLOW.electronPeriod) * speed + dot / FLOW.electrons) % 1);
        graphics.fillStyle(0xffffff, 1);
        graphics.fillCircle(electron.x, electron.y, FLOW.electronRadius);
      }
    });

    plan.components.forEach((entry) => {
      if (reached.has(entry.id) || time < entry.start * FLOW.step) return;
      reached.add(entry.id);
      const view = this.views.get(entry.id);
      if (!view) return;
      view.pop(FLOW.componentPop);
      view.celebrate(Boolean(this.mission.effects?.fade));
      if (view.instance.type !== 'battery') audio.play('snap', { pitch: reached.size * FLOW.pitchStep });
    });

    if (!flow.finished && time >= plan.duration * FLOW.step + FLOW.endPause) {
      flow.finished = true;
      this.views.forEach((view, id) => {
        if (!reached.has(id)) view.celebrate(Boolean(this.mission.effects?.fade));
      });
      const minus = plan.sinkPosition;
      if (minus) {
        this.sparkAt(minus.x, minus.y, theme.color('accent'), FLOW.endSparks);
        this.floatText(minus.x, minus.y - FLOW.signLift, '−', { size: FLOW.signSize, duration: FLOW.signDuration });
      }
      this.scene.cameras.main.flash(FLOW.flashMs, ...FLOW.flashColor);
      this.floatText(this.area.x + this.area.width / 2, this.area.y + this.area.height / 2, randomFrom(FLOW_WORDS), {
        size: FLOW.bannerSize,
        duration: FLOW.bannerDuration,
        rise: FLOW.bannerRise,
      });
      audio.play('success');
      this.scene.time.delayedCall(FLOW.solvedDelay, () => {
        if (!this.destroyed) flow.onDone?.();
      });
    }
  }

  verify() {
    if (this.destroyed || this.locked || this.pendingVerify) return null;
    if (this.isMoving()) {
      this.pendingVerify = this.scene.time.delayedCall(ARRANGE.verifyRetryMs, () => {
        this.pendingVerify = null;
        this.verify();
      });
      return null;
    }
    const result = verifyCircuit(this.model, this.mission);
    this.clearSelection();

    if (result.ok) {
      this.setEraser(false);
      this.locked = true;
      this.redrawWires(true);
      this.chips.forEach((chip) => {
        if (chip.zone.input) chip.zone.input.enabled = false;
      });
      [this.autoButton, this.untangleButton].forEach((tool) => {
        if (tool?.zone.input) tool.zone.input.enabled = false;
      });
      this.views.forEach((view) => view.setLocked(true));
      result.crossings = this.crossings.length;
      result.wires = this.model.wires.length;
      result.untangled = this.untangled;
      this.onVerified?.(result);
      this.playFlow(() => this.onSolved?.(result));
    } else {
      const faults = findFaults(this.model);
      result.faults = faults;
      if (faults.length) {
        result.reasons = [...faults.map(describeFault), ...result.reasons];
        faults.forEach((fault, index) => {
          this.scene.time.delayedCall(index * FAIL_FX.stagger, () => {
            if (!this.destroyed) this.views.get(fault.id)?.explode();
          });
        });
        this.scene.cameras.main.shake(FAIL_FX.shakeMs, FAIL_FX.shakeForce);
        this.scene.cameras.main.flash(FAIL_FX.flashMs, ...FAIL_FX.flashColor);
      } else {
        this.views.forEach((view) => {
          if (view.instance.type === 'led') view.smoke();
        });
        this.scene.cameras.main.shake(FAIL_FX.softShakeMs, FAIL_FX.softShakeForce);
      }
      this.onFailed?.(result);
    }
    return result;
  }

  reset() {
    if (this.destroyed || this.locked) return;
    this.stopMotion();
    this.cancelPending();
    this.clearSelection();
    this.model.resetWires();
    Array.from(this.views.keys()).forEach((id) => {
      this.views.get(id).destroy();
      this.views.delete(id);
      this.model.removeComponent(id);
      this.chips.get(id)?.root.setVisible(true);
    });
    this.hoveredWire = null;
    this.refreshTray();
    this.redrawWires();
    this.notifyChange();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.spawn = null;
    this.flow = null;
    this.stopMotion();
    this.cancelPending();
    this.nudgeTimer?.remove(false);
    this.scene.events.off('update', this.onUpdate);
    this.effects.forEach((object) => {
      this.scene.tweens.killTweensOf(object);
      object.destroy();
    });
    this.effects.clear();
    this.chips.forEach((chip) => this.scene.tweens.killTweensOf(chip.root));
    this.scene.input.off('dragstart', this.onDragStart);
    this.scene.input.off('drag', this.onDrag);
    this.scene.input.off('dragend', this.onDragEnd);
    this.scene.input.off('pointerdown', this.onPointerDown);
    this.scene.input.off('pointermove', this.onPointerMove);
    this.scene.input.off('pointerup', this.onPointerUp);
    this.scene.input.off('pointerupoutside', this.onPointerUp);
    this.scene.input.keyboard?.off('keydown-ESC', this.onEscape);
    this.previewGraphics?.destroy();
    this.targetGraphics?.destroy();
    this.wireHint?.destroy();
    this.views.forEach((view) => view.destroy());
    this.views.clear();
    this.chips.forEach((chip) => chip.root.destroy(true));
    this.chips.clear();
    this.autoButton?.root.destroy(true);
    this.untangleButton?.root.destroy(true);
    this.trayZone?.destroy();
    this.trayEmpty?.destroy();
    this.crossGraphics?.destroy();
    this.flowGraphics?.destroy();
    this.board?.destroy();
    this.boardLabel?.destroy();
    this.boardTab?.destroy();
    this.schematicLabel?.destroy();
    this.wireGraphics?.destroy();
    this.trayGraphics?.destroy();
    this.trayLabel?.destroy();
    this.emptyHint?.destroy();
  }
}
