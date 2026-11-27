import { theme, audio } from '../core/services.js';
import { speakerByName } from '../data/cast.js';
import { FONT_BODY, DEPTH, SCRIM, TOUCH_TARGET } from '../config/gameConfig.js';
import { createPortrait } from './CharacterArt.js';

const BLOCKER_ALPHA = 0.4;
const PANEL = {
  side: 64,
  bottom: 336,
  height: 300,
  radius: 22,
  fillAlpha: 0.98,
  borderAlpha: 0.65,
  header: { inset: 12, height: 54, radius: 14, alpha: 0.08 },
};
const NAME = { x: 196, y: 30, size: 24 };
const BODY = { x: 196, y: 84, size: 20, lineSpacing: 6, rightPad: 64 };
const CONTINUE = { right: 28, bottom: 22, size: 15, dimAlpha: 0.25, text: 'clicca per continuare ▸' };
const SKIP = { right: 24, top: 18, size: 15, padding: 12, text: 'SALTA ▸', hint: 'Salta il dialogo e vai al gioco.' };
const PORTRAIT = { size: 150, x: 102, y: 150 };
const TYPEWRITER = { delayMs: 16, charsPerTick: 2 };

export class DialogueBox {
  constructor(scene, { onComplete, allowSkip = true } = {}) {
    this.scene = scene;
    this.onComplete = onComplete;
    this.allowSkip = allowSkip;
    this.lines = [];
    this.index = 0;
    this.typing = false;
    this.typingEvent = null;
    this.fullText = '';
    this.visibleChars = 0;
    this.closed = false;
    this.root = null;
    this.bodyText = null;
    this.nameText = null;
    this.portraitNode = null;
    this.panelX = 0;
    this.panelY = 0;
    this.continueText = null;
    this.onKey = this.onKey.bind(this);
  }

  show(lines) {
    this.lines = Array.isArray(lines) ? lines.filter(Boolean) : [];
    this.index = 0;
    this.build();
    this.nextLine();
    return this;
  }

  build() {
    const width = this.scene.scale.width;
    const height = this.scene.scale.height;
    this.root = this.scene.add.container(0, 0).setDepth(DEPTH.dialogue);

    const blocker = this.scene.add
      .rectangle(0, 0, width, height, SCRIM.color, BLOCKER_ALPHA)
      .setOrigin(0)
      .setInteractive({ useHandCursor: true });
    blocker.on('pointerdown', () => this.advance());
    this.root.add(blocker);

    const panelX = PANEL.side;
    const panelY = height - PANEL.bottom;
    const panelW = width - PANEL.side * 2;
    const panelH = PANEL.height;
    const header = PANEL.header;
    this.panelX = panelX;
    this.panelY = panelY;

    const graphics = this.scene.add.graphics();
    graphics.fillStyle(theme.color('panel'), PANEL.fillAlpha);
    graphics.fillRoundedRect(panelX, panelY, panelW, panelH, PANEL.radius);
    graphics.fillStyle(theme.color('primary'), header.alpha);
    graphics.fillRoundedRect(panelX + header.inset, panelY + header.inset, panelW - header.inset * 2, header.height, header.radius);
    graphics.lineStyle(2, theme.color('primary'), PANEL.borderAlpha);
    graphics.strokeRoundedRect(panelX, panelY, panelW, panelH, PANEL.radius);
    this.root.add(graphics);

    this.nameText = this.scene.add.text(panelX + NAME.x, panelY + NAME.y, '', {
      fontFamily: FONT_BODY,
      fontSize: `${NAME.size}px`,
      fontStyle: 'bold',
      color: theme.css('primary'),
    });
    this.root.add(this.nameText);

    this.bodyText = this.scene.add.text(panelX + BODY.x, panelY + BODY.y, '', {
      fontFamily: FONT_BODY,
      fontSize: `${BODY.size}px`,
      color: theme.css('text'),
      lineSpacing: BODY.lineSpacing,
      wordWrap: { width: panelW - BODY.x - BODY.rightPad, useAdvancedWrap: true },
    });
    this.root.add(this.bodyText);

    this.continueText = this.scene.add
      .text(panelX + panelW - CONTINUE.right, panelY + panelH - CONTINUE.bottom, CONTINUE.text, {
        fontFamily: FONT_BODY,
        fontSize: `${CONTINUE.size}px`,
        color: theme.css('textDim'),
      })
      .setOrigin(1, 1);
    this.root.add(this.continueText);

    if (this.allowSkip) {
      const skip = this.scene.add
        .text(panelX + panelW - SKIP.right, panelY + SKIP.top, SKIP.text, {
          fontFamily: FONT_BODY,
          fontSize: `${SKIP.size}px`,
          fontStyle: 'bold',
          color: theme.css('textDim'),
        })
        .setOrigin(1, 0);
      const zoneWidth = Math.max(TOUCH_TARGET, skip.width + SKIP.padding * 2);
      const zoneHeight = Math.max(TOUCH_TARGET, skip.height + SKIP.padding * 2);
      const skipZone = this.scene.add
        .zone(skip.x - skip.width / 2, skip.y + skip.height / 2, zoneWidth, zoneHeight)
        .setInteractive({ useHandCursor: true });
      skipZone.on('pointerdown', (pointer, localX, localY, event) => {
        event?.stopPropagation?.();
        audio.play('click');
        this.destroy(true);
      });
      this.scene.tooltip?.attach(skipZone, SKIP.hint);
      this.root.add([skip, skipZone]);
    }

    if (this.scene.input.keyboard) {
      this.scene.input.keyboard.on('keydown-SPACE', this.onKey);
      this.scene.input.keyboard.on('keydown-ENTER', this.onKey);
    }
  }

  onKey() {
    this.advance();
  }

  nextLine() {
    if (this.closed) return;
    if (this.index >= this.lines.length) {
      this.destroy(true);
      return;
    }
    const line = this.lines[this.index];
    this.index += 1;
    const speaker = speakerByName(line.speaker);
    const isStage = line.speaker === 'regia';

    this.setPortrait(line.speaker, speaker.color);
    this.nameText.setText(speaker.name);
    this.nameText.setColor(isStage ? theme.css('textDim') : theme.css('primary'));
    this.bodyText.setFontStyle(isStage ? 'italic' : 'normal');
    this.bodyText.setColor(isStage ? theme.css('textDim') : theme.css('text'));
    this.startTypewriter(line.text || '');
  }

  setPortrait(key, accent) {
    this.portraitNode?.destroy(true);
    this.portraitNode = createPortrait(this.scene, key, { size: PORTRAIT.size, accent });
    this.portraitNode.setPosition(this.panelX + PORTRAIT.x, this.panelY + PORTRAIT.y);
    this.root.add(this.portraitNode);
  }

  startTypewriter(text) {
    this.stopTyping();
    this.fullText = text;
    this.visibleChars = 0;
    this.bodyText.setText('');
    this.typing = true;
    this.continueText.setAlpha(CONTINUE.dimAlpha);
    this.typingEvent = this.scene.time.addEvent({
      delay: TYPEWRITER.delayMs,
      loop: true,
      callback: () => {
        this.visibleChars = Math.min(this.fullText.length, this.visibleChars + TYPEWRITER.charsPerTick);
        this.bodyText.setText(this.fullText.slice(0, this.visibleChars));
        if (this.visibleChars >= this.fullText.length) this.finishTyping();
      },
    });
  }

  stopTyping() {
    if (this.typingEvent) {
      this.typingEvent.remove(false);
      this.typingEvent = null;
    }
  }

  finishTyping() {
    this.stopTyping();
    this.typing = false;
    this.visibleChars = this.fullText.length;
    this.bodyText.setText(this.fullText);
    this.continueText.setAlpha(1);
  }

  advance() {
    if (this.closed) return;
    audio.play('click');
    if (this.typing) {
      this.finishTyping();
      return;
    }
    this.nextLine();
  }

  destroy(complete = false) {
    if (this.closed) return;
    this.closed = true;
    this.stopTyping();
    if (this.scene.input.keyboard) {
      this.scene.input.keyboard.off('keydown-SPACE', this.onKey);
      this.scene.input.keyboard.off('keydown-ENTER', this.onKey);
    }
    this.root?.destroy(true);
    this.root = null;
    if (complete) this.onComplete?.();
  }
}
