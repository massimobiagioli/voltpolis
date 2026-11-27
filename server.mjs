import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('./dist', import.meta.url)));
const DEFAULT_PORT = 3000;
const HTTP = { ok: 200, badRequest: 400, forbidden: 403, notFound: 404, methodNotAllowed: 405, serverError: 500 };
const PORT = Number(process.env.PORT || DEFAULT_PORT);

if (!existsSync(join(ROOT, 'index.html'))) {
  console.error('Cartella dist/ assente: esegui prima npm run build (oppure npm start, che la crea).');
  process.exit(1);
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
};

const TEXT_PLAIN = { 'Content-Type': 'text/plain; charset=utf-8' };
const MISSING_FILE = new Set(['ENOENT', 'ENOTDIR']);

function send(response, status, body, headers = TEXT_PLAIN) {
  response.writeHead(status, { 'Cache-Control': 'no-store', ...headers });
  response.end(body);
}

function decodePath(rawUrl, host) {
  try {
    const url = new URL(rawUrl, `http://${host || 'localhost'}`);
    const pathname = decodeURIComponent(url.pathname);
    return pathname.endsWith('/') ? `${pathname}index.html` : pathname;
  } catch {
    return null;
  }
}

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    send(response, HTTP.methodNotAllowed, 'Metodo non consentito');
    return;
  }

  const pathname = decodePath(request.url, request.headers.host);
  if (pathname === null) {
    send(response, HTTP.badRequest, 'Richiesta non valida');
    return;
  }

  const filePath = normalize(join(ROOT, pathname));
  if (filePath !== ROOT && !filePath.startsWith(ROOT + sep)) {
    send(response, HTTP.forbidden, 'Accesso negato');
    return;
  }

  try {
    const info = await stat(filePath);
    const target = info.isDirectory() ? join(filePath, 'index.html') : filePath;
    const data = await readFile(target);
    send(response, HTTP.ok, request.method === 'HEAD' ? undefined : data, {
      'Content-Type': MIME_TYPES[extname(target).toLowerCase()] || 'application/octet-stream',
      'Content-Length': data.byteLength,
    });
  } catch (error) {
    if (MISSING_FILE.has(error.code)) {
      send(response, HTTP.notFound, 'Pagina non trovata');
      return;
    }
    console.error('Errore nella richiesta:', error);
    send(response, HTTP.serverError, 'Errore interno del server');
  }
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`La porta ${PORT} è già in uso. Avvia con: PORT=3001 npm start`);
  } else {
    console.error('Errore del server:', error);
  }
  process.exitCode = 1;
});

server.listen(PORT, () => {
  console.log(`VOLTPOLIS (dist/) in ascolto su http://localhost:${PORT}`);
});
