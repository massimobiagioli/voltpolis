# VOLTPOLIS

Italian educational point & click game for kids aged 8+: learn electronics by fixing circuits. Runs in the browser, on desktop and tablet.

## Run

Requires Node 18+.

```bash
npm install
npm start          # builds dist/ and serves it on http://localhost:3000
```

Operations:

```bash
npm run build      # create dist/ (deploy this folder to any static web server)
npm run serve      # serve the existing dist/
npm run check      # syntax check
npm run validate   # data and partner logo validation
npm test           # build + browser smoke test
PORT=3001 npm start
```

Partner branding (logo, colors, embedding): `docs/WHITE_LABEL.md`.

## How to play

1. **GIOCA** -> pick a level -> pick a mission. Read the briefing (tap to continue).
2. **Place the parts**: drag them from the drawer (*CASSETTO*) onto the workbench. **AUTO** places them for you. Drag a part back to the drawer to remove it.
3. **Connect**: drag from one green dot to another, or tap a dot and then the target. Use the round arrow to rotate a part, **SBROGLIA** to untangle the wires, **GOMMA** to remove a wire.
4. **VERIFICA**: if the circuit is right, the current flows from + to − and the mission is complete. If not, something goes BOOM (just for fun) and you get a hint about what went wrong.
5. **Help**: **AIUTO** (a hint from Zio Frankie) and **TUTORIAL** (step-by-step guide) cost 10 VOLT; **CONSIGLI** is free.
6. **KIT** (top right): the shopping list of real parts needed to build the circuit.

Bonus points: no crossed wires, solved in under a minute, right on the first try... and a secret about the cat.
