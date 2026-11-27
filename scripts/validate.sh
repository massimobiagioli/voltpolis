#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
JSC="/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc"

if [ ! -x "${JSC}" ]; then
  echo "JavaScriptCore (jsc) non trovato: impossibile eseguire la validazione."
  exit 1
fi

LOGO="${ROOT}/assets/logo.png"
if [ ! -f "${LOGO}" ]; then
  echo "FAIL Logo partner mancante: aggiungi assets/logo.png (obbligatorio, vedi docs/WHITE_LABEL.md)."
  exit 1
fi
if [ "$(head -c 8 "${LOGO}" | od -An -tx1 | tr -d ' \n')" != "89504e470d0a1a0a" ]; then
  echo "FAIL assets/logo.png non è un file PNG valido."
  exit 1
fi
echo "ok   Logo partner presente: assets/logo.png"

exec "${JSC}" "${ROOT}/scripts/validate-missions.mjs"
