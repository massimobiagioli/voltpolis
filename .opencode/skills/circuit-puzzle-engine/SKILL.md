---
name: circuit-puzzle-engine
description: Use when changing circuit simulation, terminal wiring, union-find connectivity, CircuitModel, CircuitVerifier, ComponentView, CircuitPuzzle or RepairPuzzle, or when adding an electronic component. Triggers on src/systems/Circuit*, src/puzzles/, groups, forbidden, requireButtonClosed, potRange, short circuit.
---

# Circuit puzzle engine

## Model

`src/data/components.js` defines types:

```js
battery        terminals: plus, minus
resistor       terminals: a, b
led            terminals: anode, cathode
button         terminals: a, b
capacitor      terminals: plus, minus
potentiometer  terminals: a, wiper, b
```

A mission instance is `{ id, type, value?, color? }`. A terminal ID is always `"<id>.<terminal>"`, for example `R1.a` or `BAT.plus`.

`CircuitModel` stores:

- `components: Map<id, instance>`
- `wires: [{ a, b }]` — undirected terminal pairs
- `buttonStates: Map<id, boolean>` — closed contact when true
- `potValues: Map<id, number>`

## Connectivity

- Wires alone define physical connectivity (`model.wireConnectivity()`).
- Closed buttons add an internal `a`–`b` connection (`model.connectivity()`).
- All other components do **not** conduct between their own terminals in the model: current paths must be built with wires.
- Verification uses union-find. Never compare wire arrays literally; order and direction are irrelevant.

## Verifier order

`verifyCircuit(model, mission)` checks:

1. **Required components** — every `required` entry must match type, optional `value`, optional `color`.
2. **Shorts** — no two terminals of the same component may be connected by wires. This catches battery `+`/`−`, a resistor bypassed by a wire, etc. Button internal closure is excluded because it is not a wire.
3. **Groups** — every terminal in a `groups` array must share one electrical node.
4. **Forbidden pairs** — listed pairs must not be connected.
5. **Button** — every button must be closed when `requireButtonClosed` is true.
6. **Potentiometer** — every pot value must be inside `mission.potRange`.
7. **No wires at all** — fail when groups exist but the board is empty.

Returns `{ ok, reasons }`. Reasons are Italian strings shown to the player; keep them actionable and non-punitive.

## Authoring a topology

Think in nodes, not in wire lists.

- Series: `BAT+ -> R.a`, `R.b -> LED1.anode`, `LED1.cathode -> LED2.anode`, `LED2.cathode -> BAT-`.
- Parallel: `BAT+ -> R1.a` and `BAT+ -> R2.a`; each resistor feeds its own LED; both cathodes return to `BAT-`.
- Capacitor across an LED: `cap.plus` shares the LED anode node, `cap.minus` shares the cathode node.
- Potentiometer: use `POT.a` and `POT.wiper` as the series path; `POT.b` may stay unused.

Data rules:

- Every ID in `components` is unique within the mission.
- Every terminal in `groups` and `forbidden` exists in `components`.
- Add `forbidden: [['BAT.plus', 'BAT.minus']]` when a battery is present.
- Prefer 3 to 8 wires for level 1 difficulty.
- The verifier does not require terminals to be used; unused pot pins are valid.

## Interaction contract

- Click terminal A, then terminal B: add wire. Click the same pair again: remove it.
- The first terminal is highlighted with the accent color and scale 1.25.
- Dragging a component updates wire endpoints through `terminalPosition()`.
- `RESET` clears wires and resets button/pot state while the puzzle is not locked.
- After a correct verification `locked = true`; further verify/reset/drag must be ignored.
- Failure feedback: LED smoke puffs, camera shake, toast with the first mission error line and up to two reasons.

## Adding a component

1. Add `label`, `width`, `height`, `color`, `terminals` to `COMPONENTS`.
2. Draw the body in `ComponentView.redrawBody` and describe its value in `describeValue`.
3. Add an action chip only if the component is interactive (button, potentiometer).
4. Extend `CircuitModel` only if the component changes connectivity or state.
5. Add checks to `CircuitVerifier` only if it changes verification semantics.
6. Update `scripts/validate-core.mjs` only if new terminal rules need enforcement.
7. Run `npm run validate` and `npm run check`.

## Testing checklist

- Build each mission using only on-screen hints.
- Try a wrong topology and confirm a specific reason appears.
- Try shorting a component and confirm the short-circuit reason appears.
- Confirm button missions fail while open and succeed after `PREMI`.
- Confirm pot missions fail outside `potRange` and succeed inside it.
- Confirm `RESET` restores initial state before victory and is inert after victory.
- Reload the scene twice and confirm no duplicate wires or lingering listeners.
