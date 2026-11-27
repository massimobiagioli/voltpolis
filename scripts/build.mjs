import { cp, mkdir, rm, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DIST = join(ROOT, 'dist');
const RUNTIME_ENTRIES = ['index.html', 'src', 'styles', 'assets'];
const REQUIRED_LOGO = join(ROOT, 'assets', 'logo.png');

async function build() {
  if (!existsSync(REQUIRED_LOGO)) {
    console.error('Build interrotta: manca assets/logo.png (vedi docs/WHITE_LABEL.md).');
    process.exitCode = 1;
    return;
  }
  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });
  for (const entry of RUNTIME_ENTRIES) {
    await cp(join(ROOT, entry), join(DIST, entry), { recursive: true });
  }
  const pkg = JSON.parse(await readFile(join(ROOT, 'package.json'), 'utf8'));
  await writeFile(
    join(DIST, 'build.json'),
    `${JSON.stringify({ name: pkg.name, version: pkg.version, builtAt: new Date().toISOString() }, null, 2)}\n`,
  );
  console.log(`Build pronta in dist/ (${RUNTIME_ENTRIES.join(', ')}).`);
}

await build();
