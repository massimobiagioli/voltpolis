import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);

let packageJsonPath;
try {
  packageJsonPath = require.resolve('playwright/package.json');
} catch {
  console.log('Playwright non installato: salto il download del browser.');
  process.exit(0);
}

const cliPath = join(dirname(packageJsonPath), 'cli.js');

try {
  execFileSync(process.execPath, [cliPath, 'install', 'chromium'], { stdio: 'inherit' });
} catch {
  console.warn('Chromium di Playwright non disponibile su questo sistema: npm test userà Google Chrome installato.');
}
