# Gameplay and interaction

Target: Italian children aged 8+, on desktop and tablet. Every interaction must be forgiving and give immediate, positive feedback.

## Mission screen

- **Board** (`MISSION_LAYOUT.board`): starts empty. Tabs above its top edge show `BANCO DI LAVORO` (red `GOMMA ATTIVA` when the eraser is on) and the live bonus tabs (`FULMINE` countdown, `FILI IN ORDINE` / `FILI INCROCIATI`).
- **Tray** (`CASSETTO`): mission components as chips. Drag a chip onto the board to place it; drag a component back onto the tray to remove it with its wires. Chips bounce when the board stays empty.
- **AUTO**: places every component at its `layout` position with its initial rotation, keeping wires.
- **SBROGLIA**: moves and rotates placed components so wires do not cross, parts do not overlap and wires avoid other bodies; it rotates only when it really helps (it cancels the `Fili in ordine` bonus).
- **KIT** (HUD, top right, cart icon): dialog with the table of real parts to buy to build the circuit (component, characteristics, quantity, wires included).
- **Controls**: VERIFICA, AIUTO, CONSIGLI, GOMMA, TUTORIAL, RESET, each with an icon and a tooltip. While AUTO, SBROGLIA or a rotation is still moving parts, VERIFICA waits for them to settle.
- **Panels** (KIT, CONSIGLI): taps inside the panel never close it; close with the X, CHIUDI or a tap on the dark background.

## Wiring

- Drag from one terminal to another (dashed preview, snaps within `SNAP_DISTANCE`), or tap a terminal and then tap the target.
- Terminals have a large hit area (`TERMINAL_TARGET`); a tap on the empty board near a terminal counts as a tap on it.
- After the first tap every possible target pulses; already linked targets pulse red (tapping them removes the wire).
- A banner explains how to connect while there are components but no wires.
- Crossed wires are marked with a red ring on the board.
- `Esc` cancels the selection and turns off the eraser.
- **GOMMA**: tap a wire to remove it, tap a terminal to remove all its wires.

## Components

- Drawn at `COMPONENT_SCALE`; texts boosted by `COMPONENT_TEXT_BOOST`.
- Body drag moves the component; the rotate handle turns it 90° with animation; texts stay upright. The rotate handle is placed automatically where it does not overlap any terminal target; terminals are always on top of every other touch area of the component.
- Button: chip `PREMI` / `RILASCIA`. Potentiometer: chip `REGOLA` cycles from 100Ω to 1000Ω.

## Feedback loop

- Placement: pop animation, rising pitch, sparks.
- Wire: snap sound, sparks on both ends, `COMBO xN` with rising pitch for fast consecutive wires.
- Ready: when every component is placed and wired, VERIFICA pulses and Zak invites the player to verify.
- Verify OK: the time for the `Fulmine` bonus stops at once and the controls disappear. The current runs from `+` to `−` along the wires and through conducting parts (not through capacitors or an open button), components light up as the wave reaches them, then flash, banner, confetti and cast cheering.
- Verify KO: faulty LEDs and capacitors explode (BOOM bubble, sparks, smoke, flying cap) with the `boom` sound and the cast wincing; otherwise LEDs only smoke. The mission `error` lines play in order as bubbles of their speakers, then Zio Frankie's bubble lists up to two reasons and stays open.
- Reward: base points, bonuses revealed one by one with a coin sound, mission total, badge.

## Help and characters

- AIUTO: Zio Frankie gives a hint, costs `HINT_PENALTY` VOLT.
- TUTORIAL: step-by-step guide with hand and rings, costs `HINT_PENALTY` VOLT once per mission.
- Lince interjects every 14–20 seconds with a meow and an annoying line (never advice), silent during the tutorial and while a persistent bubble is open. Tapping Lince three times unlocks a hidden bonus.
- AIUTO and the last error bubble stay open until closed with the X; Lince's bubbles fade. Bubble lines are at most 90 characters (2 lines).
- After victory the puzzle is locked; RESET never unlocks it. Before victory RESET returns everything to the tray.

## Tablet

- Every touch area is at least `TOUCH_TARGET` (44px) in world space; no touch area overlaps a terminal.
- Tooltips appear after 380ms of hover or long press and never during a drag.
- CSS blocks zoom, scroll and the long-press menu.
