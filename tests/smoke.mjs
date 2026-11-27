import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const PORT = Number(process.env.SMOKE_PORT || 3100);
const BASE_URL = `http://localhost:${PORT}`;
const SERVER_PATH = fileURLToPath(new URL('../server.mjs', import.meta.url));

async function waitForServer(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return true;
    } catch {
      // server not ready yet
    }
    await delay(200);
  }
  throw new Error(`Server non raggiungibile su ${url}`);
}

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch (bundledError) {
    try {
      return await chromium.launch({ headless: true, channel: 'chrome' });
    } catch {
      throw new Error(
        `Nessun browser disponibile: installa Google Chrome oppure esegui "npx playwright install chromium". (${bundledError.message.split('\n')[0]})`,
      );
    }
  }
}

async function run() {
  const server = spawn(process.execPath, [SERVER_PATH], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: 'ignore',
  });

  let browser = null;
  try {
    await waitForServer(`${BASE_URL}/`);

    browser = await launchBrowser();
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });

    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });

    const click = async (x, y, wait = 260) => {
      await page.mouse.click(x, y);
      await page.waitForTimeout(wait);
    };
    const space = async (count = 20, wait = 60) => {
      for (let index = 0; index < count; index += 1) {
        await page.keyboard.press('Space');
        await page.waitForTimeout(wait);
      }
    };

    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    if ((await page.locator('canvas').count()) !== 1) {
      throw new Error('Canvas Phaser non trovato');
    }

    await page.evaluate(() => window.localStorage.clear());
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);

    await click(640, 420, 700);
    await click(250, 290, 700);
    await space(30);
    await page.waitForTimeout(500);

    await click(180, 271, 700);
    await space(20);
    await page.waitForTimeout(500);

    const drag = async (from, to, wait = 260) => {
      await page.mouse.move(from.x, from.y);
      await page.mouse.down();
      for (let step = 1; step <= 12; step += 1) {
        await page.mouse.move(from.x + ((to.x - from.x) * step) / 12, from.y + ((to.y - from.y) * step) / 12);
        await page.waitForTimeout(16);
      }
      await page.mouse.up();
      await page.waitForTimeout(wait);
    };
    const missionInfo = () =>
      page.evaluate(() => {
        const scene = window.__VOLTPOLIS__.scene.getScene('Mission');
        const puzzle = scene.puzzle;
        const chips = {};
        ['BAT', 'R1', 'LED1'].forEach((id) => {
          chips[id] = puzzle.trayChipPosition(id);
        });
        const controls = {};
        Object.entries(scene.controlByKey || {}).forEach(([key, value]) => {
          controls[key] = { x: value.x, y: value.y };
        });
        return { chips, controls, placed: [...puzzle.views.keys()], wires: puzzle.model.wires.length };
      });

    const info = await missionInfo();
    await drag(info.chips.BAT, { x: 300, y: 530 });
    await drag(info.chips.R1, { x: 300, y: 280 });
    await drag(info.chips.LED1, { x: 1000, y: 450 });
    const placed = await missionInfo();
    if (placed.placed.length !== 3) throw new Error(`Componenti sul banco: ${placed.placed.join(', ')}`);

    const term = (id) =>
      page.evaluate((terminalId) => window.__VOLTPOLIS__.scene.getScene('Mission').puzzle.terminalPosition(terminalId), id);
    const wires = async () => (await missionInfo()).wires;

    await drag(await term('BAT.plus'), await term('R1.a'));
    await click((await term('R1.b')).x, (await term('R1.b')).y);
    await click((await term('LED1.anode')).x, (await term('LED1.anode')).y);
    await drag(await term('LED1.cathode'), await term('BAT.minus'));
    if ((await wires()) !== 3) throw new Error(`Fili attesi: 3, trovati ${await wires()}`);

    await click(info.controls.eraser.x, info.controls.eraser.y);
    await click((await term('LED1.cathode')).x, (await term('LED1.cathode')).y);
    await click(info.controls.eraser.x, info.controls.eraser.y);
    if ((await wires()) !== 2) throw new Error('La gomma non ha staccato il filo');
    await drag(await term('LED1.cathode'), await term('BAT.minus'));

    const handle = await page.evaluate(() => {
      const view = window.__VOLTPOLIS__.scene.getScene('Mission').puzzle.views.get('R1');
      const bounds = view.rotateHandle.zone.getBounds();
      return { x: bounds.centerX, y: bounds.centerY };
    });
    await click(handle.x, handle.y, 400);
    const rotation = await page.evaluate(() => window.__VOLTPOLIS__.scene.getScene('Mission').puzzle.views.get('R1').rotation);
    if (rotation !== 90) throw new Error(`Rotazione attesa 90, trovata ${rotation}`);

    const autoButton = await page.evaluate(() => {
      const bounds = window.__VOLTPOLIS__.scene.getScene('Mission').puzzle.autoButton.zone.getBounds();
      return { x: bounds.centerX, y: bounds.centerY };
    });
    await click(autoButton.x, autoButton.y, 900);
    const arranged = await page.evaluate(() => {
      const puzzle = window.__VOLTPOLIS__.scene.getScene('Mission').puzzle;
      const view = puzzle.views.get('R1');
      return { x: Math.round(view.container.x), y: Math.round(view.container.y), rotation: view.rotation, wires: puzzle.model.wires.length };
    });
    if (arranged.x !== 300 || arranged.y !== 280 || arranged.rotation !== 0 || arranged.wires !== 3) {
      throw new Error(`AUTO non ha riordinato: ${JSON.stringify(arranged)}`);
    }

    await click(info.controls.verify.x, info.controls.verify.y, 3500);
    const completion = await page.evaluate(() => {
      const last = window.__VOLTPOLIS__.scene.getScene('Mission').lastCompletion;
      return last && { points: last.points, base: last.basePoints, bonuses: last.bonuses.map((bonus) => bonus.id) };
    });
    if (!completion) throw new Error('Verifica non completata: nessun risultato missione');

    const save = await page.evaluate(() =>
      JSON.parse(window.localStorage.getItem('voltpolis.save.v1') || 'null'),
    );

    if (!save) throw new Error('Salvataggio assente dopo la verifica');
    if (!save.completed['l1:0']) throw new Error('Missione 1.1 non completata');
    if (completion.base !== 50) throw new Error(`Punti base inattesi: ${completion.base}`);
    if (!completion.bonuses.includes('fast') || !completion.bonuses.includes('first-try')) {
      throw new Error(`Bonus attesi mancanti: ${completion.bonuses.join(', ')}`);
    }
    if (save.voltPoints !== completion.points) throw new Error(`Punti inattesi: ${save.voltPoints} invece di ${completion.points}`);
    if (!save.badges?.some((badge) => badge.id === 'primo-circuito')) {
      throw new Error('Badge Primo Circuito assente');
    }
    if (errors.length) throw new Error(`Errori browser: ${errors.join(' | ')}`);

    console.log('SMOKE OK: menu, livello 1, missione 1.1, verifica e reward.');
  } finally {
    await browser?.close();
    server.kill('SIGTERM');
    await delay(200);
  }
}

run().catch((error) => {
  console.error('SMOKE FAIL:', error.message);
  process.exitCode = 1;
});
