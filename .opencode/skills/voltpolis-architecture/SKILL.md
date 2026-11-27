---
name: voltpolis-architecture
description: Use when working on VOLTPOLIS repo structure, Phaser scene flow, src/core services, state/save, adding a scene or a mission, or understanding where code belongs. Triggers on paths like src/scenes/, src/core/, src/data/levels/, src/systems/, and on questions about game flow or data model.
---

# VOLTPOLIS architecture

## Dependency direction

```text
scenes -> ui, puzzles, core, data, systems
puzzles -> ui, core, data, systems
ui -> core, data, config
systems -> data, config
data -> nothing outside data
core -> data, systems, config
```

- Never import a scene from a system, data module, puzzle, or UI module.
- `src/core/services.js` is the only place that instantiates `ThemeProvider`, `SaveManager`, `StateManager`, `AudioManager`, `Analytics`.
- Import the singletons, never create duplicates: `import { theme, state, audio, analytics } from '../core/services.js';`

## Services

| Export | Responsibility |
|---|---|
| `theme` | White-label colors and fonts. `theme.color(key)` returns a Phaser number; `theme.css(key)` returns `#rrggbb`. |
| `state` | Progress, points, badges, unlocks, mission completion, hints. Persists through `save`. |
| `save` | `localStorage` under `voltpolis.save.v1`. Only `StateManager` writes through it. |
| `audio` | WebAudio synth: `click`, `ding`, `buzz`, `pop`, `fail`, `success`. |
| `analytics` | Calls `window.VOLTPOLIS_TRACK(event, payload)` when defined. |

## Scene flow

```text
Boot -> Menu -> LevelSelect -> LevelIntro -> MissionSelect
     -> Mission -> (victory dialogue) -> (reward overlay)
     -> Mission | MissionSelect | Recap -> LevelSelect
Menu -> HighScore
```

Scene keys live in `src/config/gameConfig.js` (`SCENES`). Pass data with `scene.start(SCENES.MISSION, { levelId, missionIndex })` and read it in `init(data)`.

## State rules

- Complete a mission only through `state.completeMission(levelId, index, { points, badge })`.
- `completeMission` awards points and the badge only on the first completion; replays return `awarded: false`.
- `state.isMissionUnlocked(levelId, index)` is true for index 0, for already completed missions, and when the previous mission is complete.
- `state.isLevelUnlocked(levelId)` requires the level to be `playable` and the previous level to be complete.
- `state.isLevelComplete(levelId)` requires every mission to be complete.
- Do not mutate `state.state` directly from a scene.

## Adding a scene

1. Create `src/scenes/YourScene.js` extending `Phaser.Scene`, with `constructor(){ super(SCENES.YOUR_KEY); }`.
2. Add the key to `SCENES` in `src/config/gameConfig.js`.
3. Register the class in `src/main.js` scene array.
4. Import `createHUD` for the top bar and `makeButton` for actions.
5. If the scene starts timers, listeners, tweens or containers, register `this.events.once('shutdown', () => this.cleanup())`.
6. Navigate with `this.scene.start(...)`, never with window navigation.

## Adding a mission

1. Append the mission object to the correct level in `src/data/levels/`.
2. Update `index` (0-based), `points`, optional `badge`, dialogue arrays, `components`, `required`, `groups`, `forbidden`.
3. Use `kind: 'circuit'` for wiring missions or `kind: 'repair'` for cable missions.
4. Run `npm run validate`; it checks terminals, speakers, requirements and mission count.
5. Play through: `npm start`, Menu -> Livello 1 -> mission -> verify -> reward.

If the mission needs new behavior, extend the puzzle engine (`src/systems/`, `src/puzzles/`) and keep the data declarative. Do not put narrative or levels inside scenes.

## Adding or changing a component

1. Add the type in `src/data/components.js` with `label`, `width`, `height`, `color`, `terminals` (offset + label).
2. Add rendering in `src/puzzles/ComponentView.js` (`redrawBody`, `describeValue`).
3. If the component is interactive, add a chip or action in `ComponentView.buildChip`.
4. If it changes connectivity, update `CircuitModel` and `CircuitVerifier`.
5. Validate: every `groups`/`forbidden` terminal must exist as `ID.terminal`.

## UI depth layers

| Layer | Depth |
|---|---|
Always use `DEPTH` from `src/config/gameConfig.js`; never type a depth number.

| Layer | `DEPTH` key | Value |
|---|---|---|
| Characters, board, Lince | `characters`, `board`, `lince` | 3–6 |
| Board tabs, props | `boardTab`, `boardTabLabel`, `props` | 7–8 |
| Wires, crossings | `wires`, `crossings` | 12–13 |
| Components, targets, flow | `components` … `sparks` | 20–27 |
| Tray | `tray`, `trayItems` | 30–31 |
| Explosion effects | `blastSmoke` … `blastText` | 35–40 |
| HUD | `hud`, `hudPill`, `hudContent` | 40–50 |
| Controls | `controls` | 60 |
| Speech bubbles | `speech` | 1200 |
| Tutorial panel | `tutorialPanel`, `tutorialControls` | 1300–1301 |
| Toast, float text, tooltip | `toast`, `floatText`, `tooltip` | 2200–2400 |
| Modal panel | `panel` | 2500 |
| Reward overlay | `reward` | 2600 |
| Dialogue box | `dialogue` | 3000 |

## Cleanup checklist

- Remove scene input listeners (`scene.input.off('drag', handler)`).
- Destroy puzzle views, graphics, containers and labels.
- Kill tweens on objects before destroying them.
- Remove keyboard listeners registered by `DialogueBox` (it does this itself when destroyed).
- Never leave a `DialogueBox` onComplete that starts a scene during shutdown; destroy with `complete=false` in cleanup.
