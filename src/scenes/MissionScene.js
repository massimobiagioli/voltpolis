import { SCENES, FONT_BODY, FONT_TITLE, MISSION_LAYOUT, DEPTH, SCRIM } from '../config/gameConfig.js';
import { theme, state, audio, analytics } from '../core/services.js';
import { createHUD } from '../ui/HUD.js';
import { makeButton } from '../ui/Button.js';
import { DialogueBox } from '../ui/DialogueBox.js';
import { showPanel } from '../ui/Overlay.js';
import { ScoringSystem } from '../systems/ScoringSystem.js';
import { CircuitPuzzle } from '../puzzles/CircuitPuzzle.js';
import { RepairPuzzle } from '../puzzles/RepairPuzzle.js';
import { createLabScenery } from '../ui/Scenery.js';
import { CharacterArt } from '../ui/CharacterArt.js';
import { showSpeech } from '../ui/SpeechBubble.js';
import { LINCE_BANTER, randomFrom } from '../data/banter.js';
import { TutorialGuide } from '../ui/TutorialGuide.js';
import { Tooltip } from '../ui/Tooltip.js';
import { showTablePanel } from '../ui/TablePanel.js';
import { buildKit } from '../systems/KitList.js';
import { KIT_TEXT } from '../data/kit.js';
import { BonusBar } from '../ui/BonusBar.js';
import { burstConfetti } from '../ui/Effects.js';
import { bonusById, LINCE_PURRS, READY_LINES } from '../data/bonuses.js';
import { CONTROL_TEXT, MISSION_TEXT, REWARD_TEXT, NAV_TEXT } from '../data/missionText.js';

const CONTROLS_Y = MISSION_LAYOUT.controlsY;
const BONUS_TABS_X = MISSION_LAYOUT.board.x + 430;
const MS_PER_SECOND = 1000;
const BONUS_REFRESH_MS = 250;
const VICTORY_DIALOGUE_DELAY = 380;
const READY_PULSE = { scale: 1.08, duration: 420 };
const AMBIENT_DELAY = { min: 14000, max: 20000 };
const REACTION = { winceDelay: 120, winceStagger: 50, cheerStagger: 90 };

const CAST_LAYOUT = {
  frankie: { x: 112, y: 262, scale: 0.74 },
  sparks: { x: 905, y: 258, scale: 0.68 },
  zak: { x: 1062, y: 262, scale: 0.74, flip: true },
  lince: { x: 1206, y: 212, scale: 0.6, depth: DEPTH.lince },
};
const LINCE_TAP_AREA = { width: 120, height: 150 };

const SHELF = {
  x: 1130,
  y: 206,
  width: 142,
  height: 12,
  radius: 5,
  legInset: 10,
  legWidth: 8,
  legHeight: 22,
  color: 0x6d4428,
  outline: 0x2a1a10,
  legColor: 0x8a5a36,
};

const SPEECH_TOP = 66;
const SPEECH_LAYOUT = {
  frankie: { x: 190, width: 460, tail: 'left' },
  lince: { x: 760, width: 460, tail: 'right' },
  zak: { x: 560, width: 460, tail: 'right' },
  sparks: { x: 420, width: 460, tail: 'right' },
};
const SPEECH_DURATION = { default: 7000, ready: 5200, purr: 6000, lince: 7200, hint: 8500, errorStep: 2600, error: 9000 };
const MAX_REASONS = 2;

const CONTROL = {
  height: 52,
  gap: 14,
  fontSize: 17,
  widths: { verify: 180, hint: 150, tips: 170, eraser: 200, tutorial: 170, reset: 140 },
};

const REWARD = {
  width: 780,
  height: 520,
  radius: 22,
  blockerAlpha: 0.6,
  fillAlpha: 0.99,
  borderWidth: 3,
  borderAlpha: 0.8,
  headerInset: 20,
  headerHeight: 84,
  headerRadius: 14,
  headerAlpha: 0.12,
  titleY: 62,
  titleSize: 34,
  titleStartScale: 0.6,
  popMs: 420,
  rowsTop: 136,
  rowMaxHeight: 38,
  rowsArea: 300,
  textMargin: 80,
  rowStartScale: 0.7,
  rowDelay: 250,
  rowStagger: 260,
  rowDuration: 260,
  rowSize: { big: 24, small: 15, normal: 19 },
  coinPitchStep: 2,
  buttonsBottom: 70,
  buttonHeight: 56,
  primary: { offset: 130, width: 340 },
  secondary: { offset: -200, width: 300, fontSize: 17 },
};

export class MissionScene extends Phaser.Scene {
  constructor() {
    super(SCENES.MISSION);
  }

  init(data) {
    this.levelId = data?.levelId;
    this.missionIndex = data?.missionIndex ?? 0;
  }

  create() {
    this.level = state.levelById(this.levelId);
    this.mission = this.level?.missions?.[this.missionIndex];
    if (!this.mission) {
      this.scene.start(SCENES.MISSION_SELECT, { levelId: this.levelId });
      return;
    }

    this.hintsUsed = 0;
    this.solved = false;
    this.verified = false;
    this.solvedSeconds = null;
    this.speechChain = null;
    this.kitPanel = null;
    this.tipsPanel = null;
    this.controls = [];
    this.puzzle = null;
    this.dialogue = null;
    this.speech = null;
    this.speechExpires = 0;
    this.ambientTimer = null;
    this.linceSaidTease = false;
    this.tutorial = null;
    this.tutorialCharged = false;
    this.controlByKey = {};
    this.startedAt = 0;
    this.failedChecks = 0;
    this.catTaps = 0;
    this.readyAnnounced = false;
    this.readyTween = null;
    this.bonusBar = null;
    this.bonusTimer = null;
    analytics.track('mission_start', { level: this.levelId, mission: this.missionIndex });

    this.cameras.main.setBackgroundColor(theme.css('background'));
    createLabScenery(this);
    this.characters = Object.fromEntries(
      Object.entries(CAST_LAYOUT).map(([key, layout]) => [
        key,
        new CharacterArt(this, key, { depth: DEPTH.characters, ...layout }),
      ]),
    );
    this.cast = Object.values(this.characters);
    this.characters.lince.makeTappable(() => this.petLince(), LINCE_TAP_AREA);
    this.drawShelf();

    this.tooltip = new Tooltip(this);
    this.hud = createHUD(this, {
      title: `${this.level.index}.${this.missionIndex + 1} · ${this.mission.title}`,
      subtitle: this.mission.objective,
      onBack: () => this.scene.start(SCENES.MISSION_SELECT, { levelId: this.levelId }),
      backHint: NAV_TEXT.backToMissions,
      kit: { label: KIT_TEXT.button, hint: KIT_TEXT.hint, onClick: () => this.showKit() },
    });

    this.area = { ...MISSION_LAYOUT.board };

    this.events.once('shutdown', () => this.cleanup());

    if (this.mission.didactic?.length) {
      this.dialogue = new DialogueBox(this, {
        onComplete: () => {
          this.dialogue = null;
          this.startPuzzle();
        },
      });
      this.dialogue.show(this.mission.didactic);
    } else {
      this.time.delayedCall(0, () => this.startPuzzle());
    }
  }

  drawShelf() {
    const { x, y, width, height, radius, legInset, legWidth, legHeight } = SHELF;
    const shelf = this.add.graphics().setDepth(DEPTH.props);
    shelf.fillStyle(SHELF.color, 1);
    shelf.fillRoundedRect(x, y, width, height, radius);
    shelf.lineStyle(2, SHELF.outline, 1);
    shelf.strokeRoundedRect(x, y, width, height, radius);
    shelf.fillStyle(SHELF.legColor, 1);
    shelf.fillRect(x + legInset, y + height, legWidth, legHeight);
    shelf.fillRect(x + width - legInset - legWidth, y + height, legWidth, legHeight);
  }

  startPuzzle() {
    if (this.solved || this.puzzle) return;
    const handlers = {
      onSolved: (result) => this.handleSolved(result),
      onVerified: () => this.handleVerified(),
      onFailed: (result) => this.handleFailed(result),
      onChange: () => this.handlePuzzleChange(),
      tooltip: this.tooltip,
      makeButton,
    };

    this.puzzle =
      this.mission.kind === 'repair'
        ? new RepairPuzzle(this, this.area, this.mission, handlers)
        : new CircuitPuzzle(this, this.area, this.mission, handlers);

    this.buildControls();
    if (this.puzzle.setEraser) {
      this.puzzle.onEraserExit = () => this.setEraserButton(false);
    }
    this.startedAt = this.time.now;
    this.bonusBar = new BonusBar(this, { x: BONUS_TABS_X, y: this.area.y, showTidy: this.mission.kind === 'circuit' });
    this.refreshBonusBar();
    this.bonusTimer = this.time.addEvent({ delay: BONUS_REFRESH_MS, loop: true, callback: () => this.refreshBonusBar() });
    this.scheduleAmbient();
  }

  elapsedSeconds() {
    if (this.solvedSeconds !== null) return this.solvedSeconds;
    return this.startedAt ? (this.time.now - this.startedAt) / MS_PER_SECOND : 0;
  }

  refreshBonusBar() {
    if (!this.bonusBar || this.verified) return;
    this.bonusBar.update({
      secondsLeft: bonusById('fast').seconds - this.elapsedSeconds(),
      crossings: this.puzzle?.crossings?.length ?? 0,
      wires: this.puzzle?.model?.wires?.length ?? 0,
      untangled: Boolean(this.puzzle?.untangled),
    });
  }

  handlePuzzleChange() {
    this.refreshBonusBar();
    const ready = Boolean(this.puzzle?.isWiredUp?.()) && !this.verified;
    this.setVerifyPulse(ready);
    if (!ready || this.readyAnnounced || this.tutorial) return;
    this.readyAnnounced = true;
    this.characters?.zak.react('hop');
    if (this.speech && this.time.now < this.speechExpires) return;
    this.say('zak', [randomFrom(READY_LINES)], SPEECH_DURATION.ready);
  }

  setVerifyPulse(active) {
    const button = this.controlByKey.verify?.button;
    if (!button) return;
    if (active && !this.readyTween) {
      this.readyTween = this.tweens.add({
        targets: button,
        scaleX: READY_PULSE.scale,
        scaleY: READY_PULSE.scale,
        duration: READY_PULSE.duration,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    } else if (!active && this.readyTween) {
      this.readyTween.stop();
      this.readyTween = null;
      button.setScale(1);
    }
  }

  petLince() {
    if (this.verified || this.dialogue) return;
    const bonus = bonusById('cat-cuddles');
    this.catTaps += 1;
    this.characters.lince.react('hop');
    audio.play('purr');
    if (this.catTaps === bonus?.taps) {
      audio.play('coin');
      this.say('lince', [randomFrom(LINCE_PURRS), MISSION_TEXT.secretFound(bonus)], SPEECH_DURATION.purr);
    }
  }

  setEraserButton(active) {
    const button = this.controlByKey.eraser?.button;
    if (!button) return;
    button.setLabel(active ? CONTROL_TEXT.eraser.activeLabel : CONTROL_TEXT.eraser.label);
    button.setVariant(active ? 'danger' : 'secondary');
  }

  stopSpeechChain() {
    this.speechChain?.remove(false);
    this.speechChain = null;
  }

  sayChain(entries) {
    this.stopSpeechChain();
    const [first, ...rest] = entries;
    if (!first) return;
    const last = rest.length === 0;
    this.say(first.speaker, first.lines, last ? SPEECH_DURATION.error : SPEECH_DURATION.errorStep, { persistent: last, chained: true });
    if (last) return;
    this.speechChain = this.time.delayedCall(SPEECH_DURATION.errorStep, () => {
      this.speechChain = null;
      this.sayChain(rest);
    });
  }

  say(speaker, lines, duration = SPEECH_DURATION.default, { persistent = false, chained = false } = {}) {
    if (!chained) this.stopSpeechChain();
    const layout = SPEECH_LAYOUT[speaker] || SPEECH_LAYOUT.frankie;
    this.speech?.destroy();
    const token = {};
    this.speechToken = token;
    this.speech = showSpeech(this, {
      speaker,
      lines,
      x: layout.x,
      y: SPEECH_TOP,
      width: layout.width,
      tail: layout.tail,
      duration,
      persistent,
      onClose: () => {
        if (this.speechToken !== token) return;
        this.speech = null;
        this.speechExpires = 0;
      },
    });
    this.speechExpires = persistent ? Number.POSITIVE_INFINITY : this.time.now + duration;
  }

  scheduleAmbient() {
    this.ambientTimer?.remove(false);
    this.ambientTimer = this.time.delayedCall(Phaser.Math.Between(AMBIENT_DELAY.min, AMBIENT_DELAY.max), () => {
      if (!this.scene.isActive()) return;
      this.linceInterjects();
      this.scheduleAmbient();
    });
  }

  linceInterjects() {
    if (this.verified || this.dialogue || this.tutorial || this.speechChain) return;
    if (this.speech && this.time.now < this.speechExpires) return;
    const lines = [];
    if (!this.linceSaidTease && this.mission.linceTease) {
      lines.push(this.mission.linceTease);
      this.linceSaidTease = true;
    } else {
      lines.push(randomFrom(LINCE_BANTER));
    }
    this.say('lince', lines, SPEECH_DURATION.lince);
    this.characters?.lince.react('hop');
    audio.play('meow');
  }

  buildControls() {
    const isCircuit = this.mission.kind === 'circuit';
    const specs = [
      {
        key: 'verify',
        icon: 'check',
        label: CONTROL_TEXT.verify.label,
        variant: 'primary',
        width: CONTROL.widths.verify,
        hint: CONTROL_TEXT.verify.hint,
        onClick: () => this.puzzle?.verify(),
      },
      {
        key: 'hint',
        icon: 'help',
        label: CONTROL_TEXT.hint.label,
        variant: 'secondary',
        width: CONTROL.widths.hint,
        hint: CONTROL_TEXT.hint.hint,
        onClick: () => this.showFrankieHint(),
      },
      {
        key: 'tips',
        icon: 'bulb',
        label: CONTROL_TEXT.tips.label,
        variant: 'secondary',
        width: CONTROL.widths.tips,
        hint: CONTROL_TEXT.tips.hint,
        onClick: () => this.showTips(),
      },
      isCircuit && {
        key: 'eraser',
        icon: 'eraser',
        label: CONTROL_TEXT.eraser.label,
        variant: 'secondary',
        width: CONTROL.widths.eraser,
        hint: CONTROL_TEXT.eraser.hint,
        onClick: () => this.toggleEraser(),
      },
      this.mission.tutorial?.length && {
        key: 'tutorial',
        icon: 'play',
        label: CONTROL_TEXT.tutorial.label,
        variant: 'accent',
        width: CONTROL.widths.tutorial,
        hint: CONTROL_TEXT.tutorial.hint,
        onClick: () => this.toggleTutorial(),
      },
      {
        key: 'reset',
        icon: 'reset',
        label: CONTROL_TEXT.reset.label,
        variant: 'ghost',
        width: CONTROL.widths.reset,
        hint: isCircuit ? CONTROL_TEXT.reset.circuitHint : CONTROL_TEXT.reset.repairHint,
        onClick: () => this.puzzle?.reset(),
      },
    ].filter(Boolean);
    const gap = CONTROL.gap;
    const total = specs.reduce((sum, spec) => sum + spec.width, 0) + gap * (specs.length - 1);
    let cursor = (this.scale.width - total) / 2;
    this.controlByKey = {};

    specs.forEach((spec) => {
      const x = cursor + spec.width / 2;
      const button = makeButton(this, {
        x,
        y: CONTROLS_Y,
        width: spec.width,
        height: CONTROL.height,
        label: spec.label,
        variant: spec.variant,
        fontSize: CONTROL.fontSize,
        hint: spec.hint,
        icon: spec.icon,
        onClick: spec.onClick,
      });
      this.controls.push(button);
      this.controlByKey[spec.key] = { button, x, y: CONTROLS_Y, width: spec.width, height: CONTROL.height };
      cursor += spec.width + gap;
    });
  }

  toggleEraser() {
    if (this.verified || !this.puzzle?.setEraser) return;
    this.setEraserButton(this.puzzle.setEraser(!this.puzzle.eraser));
  }

  toggleTutorial() {
    if (this.tutorial) {
      this.tutorial.close();
      return;
    }
    if (this.verified || !this.puzzle || !this.mission.tutorial?.length) return;
    if (!this.tutorialCharged) {
      this.tutorialCharged = true;
      this.hintsUsed += 1;
      state.registerHint();
    }
    analytics.track('tutorial_start', { level: this.levelId, mission: this.missionIndex });
    this.speech?.destroy();
    this.speech = null;
    const verify = this.controlByKey.verify;
    this.puzzle.setEraser?.(false);
    this.setEraserButton(false);
    this.tutorial = new TutorialGuide(this, {
      puzzle: this.puzzle,
      mission: this.mission,
      verifyBounds: verify && { x: verify.x, y: verify.y, width: verify.width, height: verify.height },
      note: MISSION_TEXT.tutorialNote,
      onClose: () => {
        this.tutorial = null;
      },
    });
  }

  showFrankieHint() {
    if (this.verified) return;
    this.hintsUsed += 1;
    state.registerHint();
    analytics.track('hint_used', { level: this.levelId, mission: this.missionIndex, hintsUsed: this.hintsUsed });
    this.say(
      'frankie',
      [this.mission.frankieHint, MISSION_TEXT.hintUsed(this.hintsUsed)],
      SPEECH_DURATION.hint,
      { persistent: true },
    );
  }

  showKit() {
    if (this.kitPanel || this.verified) return;
    this.kitPanel = showTablePanel(this, {
      title: KIT_TEXT.title,
      intro: KIT_TEXT.intro,
      headers: KIT_TEXT.headers,
      rows: buildKit(this.mission),
      note: KIT_TEXT.note,
      closeLabel: KIT_TEXT.close,
      onClose: () => {
        this.kitPanel = null;
      },
    });
  }

  showTips() {
    if (this.tipsPanel) return;
    this.tipsPanel = showPanel(this, {
      title: MISSION_TEXT.tipsTitle,
      lines: this.mission.tips || [],
      onClose: () => {
        this.tipsPanel = null;
      },
    });
  }

  closePanels() {
    this.kitPanel?.destroy();
    this.kitPanel = null;
    this.tipsPanel?.destroy();
    this.tipsPanel = null;
  }

  handleFailed(result) {
    if (this.verified) return;
    audio.play(result.faults?.length ? 'boom' : 'fail');
    this.failedChecks += 1;
    this.cast?.forEach((character, index) => character.react('wince', REACTION.winceDelay + index * REACTION.winceStagger));
    analytics.track('mission_fail', {
      level: this.levelId,
      mission: this.missionIndex,
      reasons: (result.reasons || []).length,
    });
    const entries = (this.mission.error || []).map((line) => ({ speaker: line.speaker, lines: [line.text] }));
    const reasons = (result.reasons || []).slice(0, MAX_REASONS);
    if (reasons.length) entries.push({ speaker: 'frankie', lines: reasons });
    this.sayChain(entries);
  }

  handleVerified() {
    if (this.verified) return;
    this.verified = true;
    this.solvedSeconds = this.elapsedSeconds();
    this.refreshBonusBar();
    this.setVerifyPulse(false);
    this.bonusTimer?.remove(false);
    this.bonusTimer = null;
    this.tutorial?.destroy();
    this.tutorial = null;
    this.ambientTimer?.remove(false);
    this.ambientTimer = null;
    this.stopSpeechChain();
    this.speech?.destroy();
    this.speech = null;
    this.closePanels();
    this.controls.forEach((button) => button.setVisible(false));
  }

  handleSolved(result) {
    if (this.solved) return;
    this.handleVerified();
    this.solved = true;
    audio.play('success');

    const basePoints = ScoringSystem.missionPoints(this.mission, this.hintsUsed);
    const bonuses = ScoringSystem.missionBonuses(this.mission, {
      seconds: this.elapsedSeconds(),
      failedChecks: this.failedChecks,
      crossings: result.crossings ?? 0,
      wires: result.wires ?? 0,
      untangled: Boolean(result.untangled),
      catTaps: this.catTaps,
    });
    const points = basePoints + ScoringSystem.bonusPoints(bonuses);
    const completion = state.completeMission(this.levelId, this.missionIndex, {
      points,
      badge: this.mission.badge,
    });
    completion.basePoints = basePoints;
    completion.bonuses = bonuses;
    this.lastCompletion = completion;
    burstConfetti(this);
    this.cast?.forEach((character, index) => character.react('cheer', index * REACTION.cheerStagger));
    this.hud?.refresh?.();
    analytics.track('mission_complete', {
      level: this.levelId,
      mission: this.missionIndex,
      points,
      awarded: completion.awarded,
      hintsUsed: this.hintsUsed,
      bonuses: bonuses.map((bonus) => bonus.id),
      ok: result.ok,
    });
    if (completion.awarded && completion.levelCompleted) {
      analytics.track('level_complete', { level: this.levelId, totalPoints: completion.totalPoints });
    }

    this.time.delayedCall(VICTORY_DIALOGUE_DELAY, () => {
      if (!this.scene.isActive()) return;
      this.dialogue = new DialogueBox(this, {
        onComplete: () => {
          this.dialogue = null;
          this.showReward(completion);
        },
      });
      this.dialogue.show(this.mission.victory || []);
    });
  }

  showReward(completion) {
    const { width, height } = REWARD;
    const x = (this.scale.width - width) / 2;
    const y = (this.scale.height - height) / 2;
    const centerX = this.scale.width / 2;

    const root = this.add.container(0, 0).setDepth(DEPTH.reward);
    const blocker = this.add
      .rectangle(0, 0, this.scale.width, this.scale.height, SCRIM.color, REWARD.blockerAlpha)
      .setOrigin(0)
      .setInteractive();
    root.add(blocker);

    const graphics = this.add.graphics();
    const inset = REWARD.headerInset;
    graphics.fillStyle(theme.color('panel'), REWARD.fillAlpha);
    graphics.fillRoundedRect(x, y, width, height, REWARD.radius);
    graphics.lineStyle(REWARD.borderWidth, theme.color('primary'), REWARD.borderAlpha);
    graphics.strokeRoundedRect(x, y, width, height, REWARD.radius);
    graphics.fillStyle(theme.color('primary'), REWARD.headerAlpha);
    graphics.fillRoundedRect(x + inset, y + inset, width - inset * 2, REWARD.headerHeight, REWARD.headerRadius);
    root.add(graphics);

    const title = this.add
      .text(centerX, y + REWARD.titleY, completion.awarded ? REWARD_TEXT.titleAwarded : REWARD_TEXT.titleReplay, {
        fontFamily: FONT_TITLE,
        fontSize: `${REWARD.titleSize}px`,
        fontStyle: 'bold',
        color: theme.css('primary'),
      })
      .setOrigin(0.5)
      .setScale(REWARD.titleStartScale);
    root.add(title);
    this.tweens.add({ targets: title, scale: 1, duration: REWARD.popMs, ease: 'Back.easeOut' });

    const bonuses = completion.bonuses || [];
    const rows = [];
    rows.push({ text: REWARD_TEXT.base(completion.basePoints ?? completion.points), color: theme.css('text') });
    bonuses.forEach((bonus) =>
      rows.push({ text: REWARD_TEXT.bonus(bonus), sub: bonus.text, color: theme.css('accent'), bonus: true }),
    );
    if (!bonuses.length) rows.push({ text: REWARD_TEXT.noBonus, color: theme.css('textDim'), small: true });
    if (completion.awarded) rows.push({ text: REWARD_TEXT.total(completion.points), color: theme.css('primary'), big: true });
    else rows.push({ text: REWARD_TEXT.alreadyDone, color: theme.css('textDim'), small: true });
    rows.push({ text: REWARD_TEXT.allPoints(state.points), color: theme.css('text') });
    if (completion.badge) rows.push({ text: REWARD_TEXT.badge(completion.badge.name), color: theme.css('accent') });
    if (this.hintsUsed > 0) rows.push({ text: REWARD_TEXT.hints(this.hintsUsed), color: theme.css('textDim'), small: true });

    const rowHeight = Math.min(REWARD.rowMaxHeight, REWARD.rowsArea / rows.length);
    const { rowSize } = REWARD;
    rows.forEach((row, index) => {
      const label = row.sub ? `${row.text}   (${row.sub})` : row.text;
      const text = this.add
        .text(centerX, y + REWARD.rowsTop + index * rowHeight, label, {
          fontFamily: FONT_BODY,
          fontSize: `${row.big ? rowSize.big : row.small ? rowSize.small : rowSize.normal}px`,
          fontStyle: row.big || row.bonus ? 'bold' : 'normal',
          color: row.color,
          align: 'center',
          wordWrap: { width: width - REWARD.textMargin },
        })
        .setOrigin(0.5)
        .setAlpha(0)
        .setScale(REWARD.rowStartScale);
      root.add(text);
      this.tweens.add({
        targets: text,
        alpha: 1,
        scale: 1,
        delay: REWARD.rowDelay + index * REWARD.rowStagger,
        duration: REWARD.rowDuration,
        ease: 'Back.easeOut',
        onStart: () => {
          if (row.bonus) audio.play('coin', { pitch: index * REWARD.coinPitchStep });
          else if (row.big) audio.play('ding');
        },
      });
    });

    const hasNext = this.missionIndex + 1 < this.level.missions.length;
    const primaryText = hasNext ? REWARD_TEXT.next : completion.levelCompleted ? REWARD_TEXT.recap : REWARD_TEXT.missions;

    const primary = makeButton(this, {
      x: centerX + REWARD.primary.offset,
      y: y + height - REWARD.buttonsBottom,
      width: REWARD.primary.width,
      height: REWARD.buttonHeight,
      label: primaryText.label,
      hint: primaryText.hint,
      variant: 'primary',
      onClick: () => {
        root.destroy(true);
        if (hasNext) {
          this.scene.start(SCENES.MISSION, {
            levelId: this.levelId,
            missionIndex: this.missionIndex + 1,
          });
        } else if (completion.levelCompleted) {
          this.scene.start(SCENES.RECAP, { levelId: this.levelId });
        } else {
          this.scene.start(SCENES.MISSION_SELECT, { levelId: this.levelId });
        }
      },
    });
    root.add(primary);

    const secondary = makeButton(this, {
      x: centerX + REWARD.secondary.offset,
      y: y + height - REWARD.buttonsBottom,
      width: REWARD.secondary.width,
      height: REWARD.buttonHeight,
      label: REWARD_TEXT.missions.label,
      hint: REWARD_TEXT.missions.hint,
      variant: 'secondary',
      fontSize: REWARD.secondary.fontSize,
      onClick: () => {
        root.destroy(true);
        this.scene.start(SCENES.MISSION_SELECT, { levelId: this.levelId });
      },
    });
    root.add(secondary);
  }

  cleanup() {
    this.stopSpeechChain();
    this.closePanels();
    this.ambientTimer?.remove(false);
    this.ambientTimer = null;
    this.speech?.destroy?.();
    this.speech = null;
    this.tutorial?.destroy();
    this.tutorial = null;
    this.puzzle?.destroy?.();
    this.puzzle = null;
    this.dialogue?.destroy?.(false);
    this.dialogue = null;
    this.cast?.forEach((character) => character.destroy());
    this.readyTween?.stop();
    this.readyTween = null;
    this.bonusTimer?.remove(false);
    this.bonusTimer = null;
    this.bonusBar?.destroy();
    this.bonusBar = null;
    this.tooltip?.destroy();
    this.tooltip = null;
    this.cast = null;
  }
}
