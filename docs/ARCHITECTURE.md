# Architecture

## Project map

```text
index.html                 Phaser CDN, white-label theme hook, bootstrap
server.mjs                 static Node server for dist/ (port 3000, built-in modules only)
dist/                      build output (generated, git-ignored)
src/main.js                Phaser.Game configuration and first scene
src/config/                global constants (layout, DEPTH, sizes), theme presets, fonts
src/core/                  shared services: state, save, audio, theme, event bus
src/data/                  cast, components, levels and missions, banter, bonuses, kit, UI copy (missionText)
src/systems/               circuit model, verifier, scoring, badges, analytics
src/puzzles/               component views, circuit and repair puzzles, wire geometry
src/ui/                    buttons, icons, HUD, modal panels (Overlay, TablePanel), BonusBar, dialogues, tooltips, bubbles, effects, tutorial
src/scenes/                Phaser scene flow
styles/main.css            fullscreen layout, touch lock, embed mode
scripts/                   build, syntax check, data validation, Playwright install
tests/                     Playwright smoke test (validate.html is not part of dist/)
assets/logo.png            partner logo (white label, mandatory)
docs/                      design, narrative and technical documentation
```

## Build

`npm run build` runs `scripts/build.mjs`: it fails if `assets/logo.png` is missing, recreates `dist/`, copies `index.html`, `src/`, `styles/`, `assets/` and writes `dist/build.json` (name, version, build time). `server.mjs` serves only `dist/` and refuses to start without it. `npm start` and `npm test` build first.

## Layers

- `core/services.js` is the single access point to `theme`, `state`, `audio` and `analytics`.
- Scenes import UI, puzzles and services. Puzzles import `systems` and `data`. `systems` and `data` never import scenes or UI.
- Puzzles receive UI capabilities by injection: `tooltip` (a `Tooltip` instance) and `makeButton` (the button factory) are passed as options by `MissionScene`.
- No import cycles between `core`, `systems`, `data`, `ui` and `scenes`.

## Scene flow

```text
Boot -> Menu -> LevelSelect -> LevelIntro -> MissionSelect
     -> Mission (brief -> puzzle -> verify -> current flow -> victory dialogue -> reward)
     -> MissionSelect / next Mission / Recap -> LevelSelect
Menu -> HighScore
```

- `BootScene` preloads the partner logo (`assets/logo.png`, texture `brand-logo`).
- `MissionSelect` unlocks mission `N` only when `N-1` is completed (or `N` is already completed, for replay).
- `state.completeMission(...)` awards points and badge only on the first victory.
- `Recap` unlocks when every mission of the level is completed.
- `LevelSelect` unlocks a level only when it is `playable` and the previous one is complete.

## Circuit engine

- `systems/CircuitModel.js`: placed components, wires, button state, potentiometer value, union-find nets.
- `systems/CircuitVerifier.js`: required components, shorts, groups, forbidden pairs, button, potentiometer. Returns `{ ok, reasons }`. `findFaults(model)` returns the LEDs and capacitors that explode (shorted, reversed, LED without resistor).
- `systems/ScoringSystem.js`: base points minus hint penalty, plus bonuses from `data/bonuses.js`.
- `puzzles/ComponentView.js`: rendering and input of one component (terminals, drag zone, rotate handle, chips, effects). World positions of terminals always come from `getTerminalPosition`, which applies scale and rotation.
- `puzzles/CircuitPuzzle.js`: tray, drag and drop, wiring, eraser, crossings, untangle, verify, current-flow animation, reset.
- `puzzles/WireGeometry.js`: wire curves, crossing detection, untangle planner, current-flow path (BFS from `BAT.plus` to `BAT.minus`).
- `puzzles/RepairPuzzle.js`: "broken cable" variant (mission 1.9).
- `systems/KitList.js`: builds the KIT shopping list from a mission (components, or `repair.parts` for repair missions, grouped by type and characteristics, plus wires: terminals minus electrical nodes of `groups`).

## UI building blocks

- `ui/Overlay.js` `createModal`: shared modal shell (scrim, framed panel, title, optional X, CHIUDI button, input-swallowing body). `showPanel` (CONSIGLI) and `ui/TablePanel.js` `showTablePanel` (KIT) are built on it; the table wraps cells and switches to a compact size when it would not fit the screen.
- `ui/Button.js`: fires only when the press started on the button (no ghost taps when a dialogue closes under the finger); the press squish animates an inner body, so tweens on the button root (VERIFICA pulse) survive.
- `CircuitPuzzle` motion: AUTO, SBROGLIA and rotations are tracked; drag, AUTO and SBROGLIA are ignored while parts move, VERIFICA waits, RESET and destroy stop every motion tween. `onVerified` fires as soon as verify succeeds, before the current-flow animation.

## Untangle planner

`planUntangle` (in `WireGeometry.js`) first scores ring, grid and `layout` arrangements with straight chords, then refines the best starts by local search on a lattice of board positions and the four rotations. The full cost adds, in decreasing weight: wire crossings, overlapping footprints (terminals and chips included), parts outside the board, wires crossing another component body, rotation (half turns cost more than quarter turns) and total wire length.

## Persistence, analytics, embed

- Save: `localStorage` key `voltpolis.save.v1`, only through `SaveManager`.
- Analytics: `systems/Analytics.js` calls `window.VOLTPOLIS_TRACK` and, inside an iframe, posts `{ source: 'voltpolis', event, payload, at }` to the parent (`?parentOrigin=` restricts the target).
- Events: `level_start`, `mission_start`, `mission_fail`, `hint_used`, `tutorial_start`, `mission_complete` (with `bonuses`), `level_complete`.
- White label setup for partners: see `WHITE_LABEL.md`.
