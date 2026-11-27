#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${1:-3000}"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js non trovato. Installa Node 18+ e riprova con: npm start"
  exit 1
fi

echo "VOLTPOLIS in ascolto su http://localhost:${PORT}"
echo "Validazione dati: http://localhost:${PORT}/tests/validate.html"

cd "${ROOT}"
PORT="${PORT}" exec node server.mjs
