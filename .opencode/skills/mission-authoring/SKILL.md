---
name: mission-authoring
description: Use when writing, editing or balancing VOLTPOLIS missions and level data in src/data/levels/. Triggers on mission schema, groups, forbidden, required components, points, badges, didactic, frankieHint, linceTease, victory, error, or "aggiungi una missione".
---

# Mission authoring

All content lives in `src/data/levels/`. Scenes only render data; never hardcode mission text in a scene.

## Level shape

```js
{
  id: 'l1',
  index: 1,
  title: 'Il Laboratorio Abbandonato',
  neighborhood: 'Laboratorio',
  theme: 'Componenti base, LED, resistori, corrente',
  objective: '...',
  npc: 'frankie',
  playable: true,
  intro: [{ speaker: 'sparks', text: '...' }],
  recap: [{ speaker: 'frankie', text: '...' }],
  missions: [...]
}
```

- `playable: true` requires exactly 10 missions for a full level.
- `playable: false` must have `missions: []`.
- `id` is referenced by `SCENES` navigation and `localStorage`; keep it stable.
- `index` is 1-based and sequential.
- `speaker` must exist in `src/data/cast.js`.

## Mission shape

```js
{
  index: 0,
  title: 'La Luce nel Buio',
  objective: 'Accendi il primo LED.',
  kind: 'circuit',
  points: 50,
  badge: { id: 'primo-circuito', name: 'Primo Circuito' },
  didactic: [{ speaker: 'frankie', text: '...' }],
  tips: ['...', '...', '...'],
  frankieHint: '...',
  linceTease: '...',
  victory: [{ speaker: 'zak', text: '...' }],
  error: [{ speaker: 'zak', text: '...' }],
  components: [{ id: 'BAT', type: 'battery', mirror: true }],
  layout: { BAT: { x: 300, y: 530 }, R1: { x: 300, y: 280 }, LED1: { x: 1000, y: 450 } },
  required: [{ type: 'battery' }],
  groups: [['BAT.plus', 'R1.a']],
  forbidden: [['BAT.plus', 'BAT.minus']]
}
```

- `index` is 0-based and must match the array position.
- `points` typically runs 50, 60, 70, 70, 80, 80, 90, 100, 110, 200 across a level.
- `badge` is optional; badge `id` must be globally unique.
- `kind` is `'circuit'` or `'repair'`.
- Optional circuit fields: `requireButtonClosed`, `potRange`, `schematic`, `effects: { fade: true }`.

## Narrative beats

Every mission is a short scene with five beats:

1. **Didactic** (2–4 lines): Frankie explains the concept in plain Italian. Zak asks one naive but smart question.
2. **Tips** (3 strings): short factual reminders shown in a modal. No story needed.
3. **Frankie hint** (1 string): a concrete next step, not the full solution. Using it costs 10 points.
4. **Lince tease** (1 string): only annoying (yawns, food, sitting on the bench, interruptions), never advice, not even wrong advice. Examples from `src/data/banter.js`: "Miao. Ho fame. Non che mi interessi il tuo circuito, eh.", "Miao. Questo banco è tiepido. Lo dichiaro mio."
5. **Victory** (2–4 lines) and **error** (2–3 lines): celebrate or joke about the mistake; never scold. Error lines are all shown in order as speech bubbles: the first is a comic reaction valid for any failure (open circuit or burned part), the last is Frankie's gentle reframe.

Writing constraints:

- Maximum 2 lines of dialogue per beat on screen: speech-bubble lines (`frankieHint`, `linceTease`, `error`) stay within 90 characters.
- Maximum 4 consecutive lines before an action or a new speaker.
- Every failure is comic and recoverable.
- Italian UI text, no emoji, no sarcasm aimed at the player.

Real-build accuracy (the KIT panel lists real parts on a 9 V battery):

- One red LED on 9 V uses 470 Ω (about 15 mA); never 220 Ω, which pushes over 30 mA.
- LEDs in parallel get one resistor per branch; never share one resistor between parallel LEDs.
- A potentiometer in series with a LED always has a fixed protective resistor.
- Electrolytic capacitors are rated at least 16 V; copy about charge times must match the RC values.
- Every value quoted in didactic, tips, hint, tutorial and objective matches `components` and `required`.

## Circuit missions

Use the topology rules in `.opencode/skills/circuit-puzzle-engine/SKILL.md`.

- `components` are spawned automatically on the board. `layout` positions them in canvas coordinates; without it the puzzle falls back to a grid.
- `mirror: true` flips the component's terminals horizontally without changing terminal IDs. Use it to orient batteries and LEDs along a clean wiring loop.
- `required` mirrors the components needed to solve; it catches accidental data drift.
- `groups` defines electrical nodes; `forbidden` prevents a battery short.
- For button missions set `requireButtonClosed: true` and include a `button` component.
- For potentiometer missions set `potRange` and use `POT.a` + `POT.wiper`.
- For a fade-out effect set `effects: { fade: true }`.
- For a schematic mission set `schematic: true`; the info is currently conveyed by tips and hint.

## Repair missions

```js
{
  kind: 'repair',
  repair: { cables: 3, broken: 1 },
  ...
}
```

- `broken` is a 0-based index lower than `cables`.
- Do not include `components`, `groups` or `required`.
- The player clicks the broken cable; clicking an intact one is a comic failure, not a lockout.

## Points and badges

- Replays award no points or badge.
- `state.completeMission` is the only writer of points and badges.
- Badge names are Italian and textual: `Primo Circuito`, `Blueprint Parallelo`, `Riparatore`, `Debugger`, `Campione del Laboratorio`.

## Validation

Run:

```bash
npm run validate
npm run check
```

`scripts/validate-core.mjs` checks:

- 5 levels, unique ids, sequential indexes.
- Playable levels have 10 missions with sequential indexes.
- Every dialogue speaker exists in the cast.
- Every circuit terminal in `groups` and `forbidden` exists.
- Required components exist in the instance list.
- Pot ranges are valid and ordered.
- Repair cable indexes are valid.
- Badge ids are unique.

The same checks run in the browser at `http://localhost:3000/tests/validate.html`.

## Definition of done for a mission

1. Data validates.
2. The mission is solvable using only tips, hint and visible labels.
3. Winning once awards the expected points and badge.
4. Replaying awards nothing extra.
5. The next mission unlocks.
6. Failure produces a useful reason and a comic line.
7. The three-line rhythm and Italian tone match `voltpolis-narrative`.
