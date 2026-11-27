# AGENTS.md — VOLTPOLIS

Rules and quality gates for anyone (human or agent) changing this repository. VOLTPOLIS is an Italian educational point & click game for children aged 8+, built with Phaser 3 and vanilla JavaScript. Read this file first, then the relevant document in `docs/` and the matching skill.

## 1. Commands

```bash
npm install        # installs Playwright (devDependency) and its Chromium
npm run build      # assembles dist/ (runtime files only)
npm start          # build + serve dist/ on http://localhost:3000
npm run serve      # serve the existing dist/ without rebuilding
npm run check      # syntax check of every .js/.mjs module (JavaScriptCore)
npm run validate   # data validation: levels, missions, tutorials, circuits, partner logo
npm test           # build + Playwright smoke test (falls back to the installed Google Chrome)
```

- The game needs HTTP (ES modules); never open it from `file://`. The server only serves `dist/`: rebuild after every source change.
- If `jsc` is missing, `npm run check` cannot run: report it, never invent a result.

## 2. Non-negotiable rules

1. **No runtime dependencies.** Phaser 3.86 comes from the CDN in `index.html`. Playwright is the only devDependency and is used only by `tests/`; `src/` never imports it.
2. **Vanilla JavaScript + ES modules**, explicit extensions in imports (`./file.js`). No TypeScript, JSX, frameworks or bundlers.
3. **No compilation.** `npm run build` (`scripts/build.mjs`) only copies runtime files (`index.html`, `src/`, `styles/`, `assets/`) into `dist/` and writes `dist/build.json`: no bundling, transpiling or minification. Source files must run unchanged in the browser. Never edit `dist/` by hand.
4. **Data-driven content.** Levels, missions, dialogues, scoring, bonuses and badges live in `src/data/`. Scenes contain no narrative copy.
5. **Language.** User-facing text in Italian; identifiers, files, code and project docs in English.
6. **No emoji** in code or UI unless explicitly requested.
7. **No comments**, except to explain non-obvious math or logic.
8. **No binary assets except the partner logo.** Procedural graphics (Phaser Graphics) and synthesized audio (WebAudio). `assets/logo.png` is mandatory; any other asset must be optional and properly licensed.

## 3. Clean code

Applies to the whole codebase.

- **No magic numbers.** Every number with a meaning (size, offset, duration, delay, alpha, color, count, threshold, score) is a named constant. Exceptions: `0`, `1`, `2`, `-1` and `0.5` used as neutral factors (halving, centering, indexing, origins).
- **Where constants live.** Values shared across files go in `src/config/gameConfig.js` (`MISSION_LAYOUT`, `DEPTH`, `COMPONENT_SCALE`, `TOUCH_TARGET`, `TERMINAL_TARGET`, `SNAP_DISTANCE`, `FULL_TURN`). File-local values go at the top of the file, grouped in UPPER_CASE objects by purpose (for example `TRAY_STYLE`, `FLOW`, `REWARD`). Game rules (points, penalties, bonus thresholds) belong to `src/data/` or `src/systems/` and are reused in UI copy through template strings, never retyped.
- **Depth** always comes from `DEPTH`; colors from `theme.color()` / `theme.css()`, or from a named constant for fixed art colors.
- **Procedural art.** Shape coordinates may stay inline inside one drawing function (they are path data, like SVG). Styling (stroke widths, alphas, radii, colors) still uses named constants. Legacy drawing code that does not follow this yet is migrated when it is touched.
- **Names** say what a value means (`BOARD_TAB.padding`, not `PAD16`). Functions do one thing; prefer small helpers to long methods. No duplicated logic: extract and reuse.
- **No dead code**, no unused imports, no leftover debug output.

## 4. Architecture rules

- `core/services.js` is the only access point to `theme`, `state`, `audio`, `analytics`. Never create duplicate service instances.
- Scenes import UI, puzzles and services; puzzles import `systems` and `data`; `systems` and `data` never import scenes or UI. UI capabilities reach puzzles by injection (`tooltip`, `makeButton`). No import cycles.
- Save only through `SaveManager` (key `voltpolis.save.v1`).
- Every scene registers `this.events.once('shutdown', ...)` and destroys puzzles, dialogues, timers, tweens and listeners it created. No tween or input listener may outlive its object.
- Terminal world positions come only from `ComponentView.getTerminalPosition`.
- Details: `docs/ARCHITECTURE.md`, `docs/DATA_MODEL.md`.

## 5. UI and UX rules

- Buttons with `makeButton` (supports `icon`, `hint`, `setLabel`, `setVariant`), icons from `src/ui/Icons.js`, panels with `showPanel`, temporary messages with `showToast`, dialogues only through `DialogueBox`, speech bubbles through `showSpeech`.
- Tablet first: every touch area is at least `TOUCH_TARGET`; terminals use `TERMINAL_TARGET`; no touch area overlaps a terminal.
- Every interactive control has a tooltip (`scene.tooltip` or `makeButton({ hint })`).
- Every player action gets immediate feedback (sound and/or animation). Errors are comic, never punitive.
- Audio only through `audio.play(name, { pitch })` with synthesized sounds.
- Behavior reference: `docs/GAMEPLAY.md`.

## 6. Narrative rules

- Canonical cast from `docs/SCENEGGIATURA.md`: Zak, Zio Frankie, Dr. Sparks, Lince. Macro-plot and level NPCs from `docs/SCRIPT.md`.
- Never reintroduce Pixel, Sparky, Nonna Resistenza or Dott. Cortocircuito.
- Affectionate tone: laugh at mishaps, never at people. Lince never gives advice, not even wrong advice: he is only annoying (yawns, demands food, sits on the bench, interrupts) and never evil. This overrides the "Consiglio sbagliato di Lince" beats in `docs/SCENEGGIATURA.md`.
- Max 2 lines per bubble on screen, max 4 consecutive lines before an action, every error gets a funny line.

## 7. Gates (definition of done)

A change is done only when all of these hold:

1. `npm run check` passes.
2. `npm run validate` passes.
3. `npm test` passes.
4. `npm start` serves the game with no console errors.
5. Every touched mission is solvable using only in-game information; victory, error, points, bonuses and badges match the data.
6. The touched manual path was played: Menu -> Level 1 -> mission -> verify -> reward, on desktop and with touch emulation when input changed.
7. No runtime dependency, bundler or transpiler was added; `npm run build` still only copies files.
8. Clean code rules (section 3) hold for every touched file.
9. Docs updated when behavior, data schema or commands change (`docs/`, `README.md` for user-facing operations).

## 8. References

### Documentation (`docs/`)

| File | Content |
|---|---|
| `ARCHITECTURE.md` | Project map, layers, scene flow, circuit engine, persistence, analytics |
| `DATA_MODEL.md` | Level, mission, tutorial, component and bonus schemas |
| `GAMEPLAY.md` | Interaction rules, feedback loop, help system, tablet behavior |
| `WHITE_LABEL.md` | Partner logo, theme, embedding, tracking |
| `SCENEGGIATURA.md` | Canonical script and cast |
| `SCRIPT.md` | Macro-plot, neighborhoods, roadmap |
| `STACK.md` | Stack notes (incomplete: this file and `package.json` win) |

### Skills (`.opencode/skills/`)

| Skill | Use |
|---|---|
| `voltpolis-architecture` | Repo map, scene flow, state/save, adding scenes or missions |
| `phaser3-vanilla` | Phaser 3 patterns without assets: input, containers, depth, cleanup |
| `circuit-puzzle-engine` | Terminals, wires, union-find, groups, verification, new components |
| `mission-authoring` | Mission schema, narrative beats, scoring, validation checklist |
| `voltpolis-narrative` | Cast bible, character voices, Italian writing rules |

### Agents (`.opencode/agents/`)

| Agent | Use |
|---|---|
| `game-architect` | Plan features, review scene flow, data model, cross-cutting impact (read-only) |
| `phaser-dev` | Scenes, UI, effects, transitions, Phaser interactions |
| `circuit-engineer` | Circuit model, verifier, components, puzzles |
| `mission-designer` | Write and balance missions in `src/data/levels/` |
| `narrative-writer` | Italian dialogues, lines, tips and copy within the canon |
| `qa-playtester` | Pre-merge review, play paths, regressions (no file changes) |

Delegate one coherent unit of work with files and acceptance criteria, then verify the result against section 7 before closing.
