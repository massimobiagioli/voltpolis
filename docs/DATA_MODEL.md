# Data model

All content lives in `src/data/`. Scenes never hardcode narrative content.

## Level (`src/data/levels/*.js`)

```js
{
  id, index, title, neighborhood, theme, objective, npc, playable,
  intro: [{ speaker, text }],
  recap: [{ speaker, text }],
  missions: [mission]
}
```

Level 1 is complete (10 missions). Levels 2–5 have metadata, intro and recap, `missions: []` and `playable: false`.

## Circuit mission

```js
{
  index, title, objective, kind: 'circuit', points, badge: { id, name },
  didactic: [line], tips: [string], frankieHint, linceTease,
  victory: [line], error: [line],
  components: [{ id, type, value?, color?, mirror?, rotation? }],
  layout: { ID: { x, y } },
  required: [{ type, value?, color? }],
  groups: [['BAT.plus', 'R1.a'], ...],
  forbidden: [['BAT.plus', 'BAT.minus']],
  requireButtonClosed?: boolean,
  potRange?: { min, max },
  schematic?: boolean,
  effects?: { fade: boolean },
  tutorial?: [step]
}
```

- Terminals are written `COMPONENT_ID.name`; valid names come from `src/data/components.js`.
- `groups`: terminals that must end up in the same electrical node.
- `forbidden`: pairs that must not be connected.
- The verifier also rejects any direct short between two terminals of the same component (the button's internal contact excluded).
- `requireButtonClosed`: the button must be pressed when verifying.
- `potRange`: the potentiometer must be set inside the range.
- `linceTease`: one annoying line from Lince for this mission (never advice), said once by the ambient banter.
- `layout`: suggested positions, used by AUTO, the tutorial and as an untangle candidate.

## Repair mission

```js
{ index, title, objective, kind: 'repair', points, badge, didactic, tips,
  frankieHint, linceTease, victory, error, repair: { cables, broken, parts: [{ type, value?, color? }] }, tutorial? }
```

## Tutorial steps

Each step has `text` (max 130 characters, 2 lines) and at most one action; the game advances when the action is done.

```js
{ place: ['BAT', 'R1'], text }          // drag from the tray to the board
{ links: [['BAT.plus', 'R1.a']], text } // connect one or more pairs
{ press: 'BTN', text }                  // press the button
{ tune: 'POT', text }                   // set the potentiometer inside potRange
{ cable: true, text }                   // repair mission: tap the broken cable
{ verify: true, text }                  // last step: press VERIFICA
{ text }                                // explanation only, AVANTI button
```

`npm run validate` replays every tutorial and fails if it does not place all components or does not solve the mission.

## Components (`src/data/components.js`)

Each type defines `label`, `hint`, `width`, `height`, `color` and `terminals` (`offset`, `label`, `name`). New types may also need rendering logic in `ComponentView`.

## Kit (`src/data/kit.js`)

`KIT_TEXT` holds the dialog copy, `KIT_DETAILS` maps each component type to its shopping description, `KIT_EXTRAS` defines wires and spare cables. Wires needed = terminals named in `groups` minus the electrical nodes they form (shared terminals are merged). Repair missions list `repair.parts` (the real circuit to build), `cables - 1` wires and one spare cable. `npm run validate` checks that every mission kit lists all its parts and that they are valid component types.

## UI copy (`src/data/missionText.js`)

`CONTROL_TEXT`, `NAV_TEXT`, `MISSION_TEXT`, `REWARD_TEXT` and `PUZZLE_TEXT` hold control labels, tooltips and reward/puzzle messages. Values that come from rules (`HINT_PENALTY`, bonus points) are inserted with template strings.

Bubble lines (`frankieHint`, `linceTease`, `error[].text`) are at most 90 characters; `npm run validate` enforces it.

## Bonuses (`src/data/bonuses.js`)

```js
{ id, label, points, text, rule?, seconds?, hidden?, taps? }
```

`bonusHint(bonus)` builds the tooltip as `Bonus <label> (+<points>): <rule>`; `BONUS_TAB_TEXT` holds the board tab states.

```js
```

Rules are evaluated in `ScoringSystem.missionBonuses`: `tidy` (no crossed wires, SBROGLIA not used), `fast` (solved within `seconds`), `first-try` (no failed verify), `cat-cuddles` (hidden: tap Lince `taps` times). `LINCE_PURRS`, `READY_LINES` and `FLOW_WORDS` hold the related copy.
