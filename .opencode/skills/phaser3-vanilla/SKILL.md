---
name: phaser3-vanilla
description: Use when implementing Phaser 3 scenes, UI, input, drag and drop, containers, tweens or procedural graphics in VOLTPOLIS. Triggers on src/scenes/, src/ui/, src/puzzles/, Phaser APIs, canvas scaling, and error messages about game objects, scenes or input.
---

# Phaser 3 without assets

VOLTPOLIS uses **Phaser 3.86 from CDN** with plain ES modules. No plugins, no preload assets, no scenes loaded from strings, no external UI library.

## Bootstrap

- `index.html` loads Phaser from jsDelivr, then `src/main.js` as `type="module"`.
- `src/main.js` creates one `Phaser.Game` with `scene: [...]`, `scale.mode = FIT`, `audio.noAudio = true`.
- The game runs on `http://localhost:3000` via `npm start`; ES modules do not run from `file://`.

## Scene skeleton

```js
import { SCENES } from '../config/gameConfig.js';
import { theme } from '../core/services.js';
import { createHUD } from '../ui/HUD.js';

export class ExampleScene extends Phaser.Scene {
  constructor() {
    super(SCENES.EXAMPLE);
  }

  init(data) {
    this.levelId = data?.levelId;
  }

  create() {
    this.cameras.main.setBackgroundColor(theme.css('background'));
    createHUD(this, { title: 'Titolo', onBack: () => this.scene.start(SCENES.MENU) });
    this.events.once('shutdown', () => this.cleanup());
  }

  cleanup() {
    this.children.removeAll(true);
  }
}
```

## Colors and text

- Phaser numeric color: `graphics.fillStyle(theme.color('panel'), 1)`.
- Text color is a CSS string: `this.add.text(0, 0, 'Ciao', { color: theme.css('text') })`.
- Do not hardcode colors. Add semantic keys to `src/config/theme.js` if needed.
- Fonts: `FONT_BODY` and `FONT_TITLE` from `src/config/gameConfig.js`.

## Procedural graphics

There are no sprite assets. Draw with `this.add.graphics()`:

```js
const g = this.add.graphics();
g.fillStyle(theme.color('panel'), 1);
g.fillRoundedRect(-120, -30, 240, 60, 14);
g.lineStyle(2, theme.color('primary'), 0.8);
g.strokeRoundedRect(-120, -30, 240, 60, 14);
```

Prefer graphics plus text over loaded images. If optional assets are added later, keep the procedural fallback.

## Containers and input

- Build a component as a `Container` with graphics, text, zones and circles.
- For a clickable area, use `this.add.zone(x, y, w, h).setInteractive({ useHandCursor: true })`.
- For draggable components, do **not** make the whole container interactive: its hit area would steal terminal clicks. Add a body-sized `Zone`, set it draggable, store `dragZone.setData('componentRoot', container)`, and move the container from pointer deltas in `dragstart`/`drag`/`dragend`.
- Child terminals call `event.stopPropagation()` in `pointerdown`; keep them outside the body drag zone so they are always reachable.
- Set `scene.input.dragDistanceThreshold = 6` to separate clicks from drags.
- Clamp dragged positions to the area rectangle; do not let components leave the board.
- Remove global input listeners in cleanup: `scene.input.off('drag', this.onDrag)`.

## UI helpers

| Helper | File | Use |
|---|---|---|
| `makeButton` | `src/ui/Button.js` | Primary/secondary/ghost/danger buttons with hover and click sound. |
| `createHUD` | `src/ui/HUD.js` | Top bar with title, subtitle, points, back. |
| `DialogueBox` | `src/ui/DialogueBox.js` | Typewriter dialogue, keyboard/click advance, optional skip. |
| `showToast` | `src/ui/Overlay.js` | Transient top message. |
| `showPanel` | `src/ui/Overlay.js` | Blocking modal with lines and a close button. |
| `CharacterArt` | `src/ui/CharacterArt.js` | Procedural cast members, faces, portraits and idle animation. |
| `createLabScenery` | `src/ui/Scenery.js` | 2.5D lab backdrop, shelves, lamp, dust, monitor. |
| `showSpeech` | `src/ui/SpeechBubble.js` | In-scene character line with portrait and tail. |

Use these instead of building one-off overlays. For a modal with custom buttons, copy the reward overlay pattern in `MissionScene.showReward`.

## Tweens and lifecycle

- Kill tweens before destroying objects: `this.scene.tweens.killTweensOf(object)`.
- Do not start a tween on an object that may be destroyed by a scene transition unless the scene owns its lifecycle.
- Use `this.time.delayedCall` for short sequences; guard callbacks with `if (!this.scene.isActive()) return;`.
- In multi-mission scenes, reset `this.solved`, `this.puzzle`, `this.dialogue`, `this.controls` in `create`, not `init`, when they are runtime objects.

## Audio

Phaser audio is disabled. Use `audio.play(name)` from `src/core/services.js`. It synthesizes tones with WebAudio and unlocks on the first click/button interaction. Do not add audio files as required assets.

## Scaling and layout

- Design for 1280x720. Use `this.scale.width` and `this.scale.height`, but layouts may assume 1280x720.
- `FIT` + `CENTER_BOTH` handles resize; no manual resize listeners needed.
- Keep interactive objects inside the canvas; the browser handles the rest.

## Common failures

| Symptom | Cause |
|---|---|
| Blank canvas | Phaser CDN blocked, or an ES module import path missing `.js`. |
| Click does nothing | A full-screen blocker or modal zone is above the target depth. |
| Terminal click starts a drag | Missing `event.stopPropagation()` on the terminal handler. |
| Wires stay behind after scene change | Puzzle not destroyed in `shutdown`. |
| Tween errors after navigation | Tween kept targeting a destroyed object; kill it first. |
| Text invisible | `theme.color()` used instead of `theme.css()` for text color. |
