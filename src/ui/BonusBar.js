import { theme } from '../core/services.js';
import { FONT_BODY, DEPTH, TOUCH_TARGET } from '../config/gameConfig.js';
import { bonusById, bonusHint, BONUS_TAB_TEXT } from '../data/bonuses.js';
import { drawIcon } from './Icons.js';

const SECONDS_PER_MINUTE = 60;
const TAB_HEIGHT = 30;
const ZONE_HEIGHT = Math.max(TAB_HEIGHT, TOUCH_TARGET);
const TAB_GAP = 10;
const TAB_OVERLAP = 2;
const TAB_RADIUS = 10;
const TAB_PADDING = 14;
const ICON_SIZE = 16;
const ICON_GAP = 8;
const FONT_SIZE = 14;
const FILL_ALPHA = 0.96;
const BORDER_ALPHA = { dim: 0.45, active: 0.9 };
const WARNING_SECONDS = 10;
const CHANGE_POP = { from: 1.25, duration: 220 };

function formatTime(seconds) {
  const safe = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(safe / SECONDS_PER_MINUTE)}:${String(safe % SECONDS_PER_MINUTE).padStart(2, '0')}`;
}

export class BonusBar {
  constructor(scene, { x, y, showTidy = true }) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.tabs = [];
    this.fastBonus = bonusById('fast');
    this.tidyBonus = bonusById('tidy');
    this.fast = this.createTab('bolt', this.fastBonus);
    this.tidy = showTidy ? this.createTab('untangle', this.tidyBonus) : null;
  }

  createTab(icon, bonus) {
    const graphics = this.scene.add.graphics().setDepth(DEPTH.boardTab);
    const iconGraphics = this.scene.add.graphics().setDepth(DEPTH.boardTabLabel);
    const text = this.scene.add
      .text(0, 0, '', { fontFamily: FONT_BODY, fontSize: `${FONT_SIZE}px`, fontStyle: 'bold', color: theme.css('textDim') })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.boardTabLabel);
    const zone = this.scene.add.zone(0, 0, TAB_HEIGHT, ZONE_HEIGHT).setOrigin(0).setDepth(DEPTH.boardTabLabel).setInteractive();
    const hint = bonusHint(bonus);
    if (hint) this.scene.tooltip?.attach(zone, hint);
    const tab = { graphics, iconGraphics, text, zone, icon, label: '', tone: 'dim' };
    this.tabs.push(tab);
    return tab;
  }

  setTab(tab, label, tone) {
    if (!tab || (tab.label === label && tab.tone === tone)) return;
    const changed = tab.label !== '' && tab.tone !== tone;
    tab.label = label;
    tab.tone = tone;
    tab.text.setText(label);
    this.layout();
    if (changed) {
      this.scene.tweens.add({
        targets: tab.text,
        scale: { from: CHANGE_POP.from, to: 1 },
        duration: CHANGE_POP.duration,
        ease: 'Back.easeOut',
      });
    }
  }

  layout() {
    let left = this.x;
    const top = this.y - TAB_HEIGHT + TAB_OVERLAP;
    const corners = { tl: TAB_RADIUS, tr: TAB_RADIUS, bl: 0, br: 0 };
    const tones = { dim: 'textDim', good: 'primary', hot: 'accent', bad: 'danger' };
    this.tabs.forEach((tab) => {
      const width = TAB_PADDING * 2 + ICON_SIZE + ICON_GAP + tab.text.width;
      const color = theme.color(tones[tab.tone]);
      const middle = top + TAB_HEIGHT / 2;
      tab.graphics.clear();
      tab.graphics.fillStyle(theme.color('panel'), FILL_ALPHA);
      tab.graphics.fillRoundedRect(left, top, width, TAB_HEIGHT, corners);
      tab.graphics.lineStyle(2, color, tab.tone === 'dim' ? BORDER_ALPHA.dim : BORDER_ALPHA.active);
      tab.graphics.strokeRoundedRect(left, top, width, TAB_HEIGHT, corners);
      drawIcon(tab.iconGraphics, tab.icon, ICON_SIZE, color).setPosition(left + TAB_PADDING + ICON_SIZE / 2, middle);
      tab.text.setPosition(left + TAB_PADDING + ICON_SIZE + ICON_GAP, middle).setColor(theme.css(tones[tab.tone]));
      tab.zone.setPosition(left, top + TAB_HEIGHT - ZONE_HEIGHT).setSize(width, ZONE_HEIGHT);
      left += width + TAB_GAP;
    });
  }

  update({ secondsLeft, crossings = 0, wires = 0, untangled = false }) {
    const fast = this.fastBonus.label.toUpperCase();
    if (secondsLeft > 0) this.setTab(this.fast, `${fast} ${formatTime(secondsLeft)}`, secondsLeft <= WARNING_SECONDS ? 'bad' : 'hot');
    else this.setTab(this.fast, `${fast}: ${BONUS_TAB_TEXT.timeUp}`, 'dim');
    if (!this.tidy) return;
    const tidy = this.tidyBonus.label.toUpperCase();
    if (untangled) this.setTab(this.tidy, `${tidy}: ${BONUS_TAB_TEXT.untangled}`, 'dim');
    else if (crossings > 0) this.setTab(this.tidy, `${BONUS_TAB_TEXT.crossed}: ${crossings}`, 'bad');
    else this.setTab(this.tidy, tidy, wires > 0 ? 'good' : 'dim');
  }

  destroy() {
    this.tabs.forEach((tab) => {
      this.scene.tweens.killTweensOf(tab.text);
      [tab.graphics, tab.iconGraphics, tab.text, tab.zone].forEach((object) => object.destroy());
    });
    this.tabs = [];
  }
}
