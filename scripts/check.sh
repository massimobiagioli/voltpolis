#!/usr/bin/env bash
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
JSC="/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc"

if [ ! -x "${JSC}" ]; then
  echo "JavaScriptCore (jsc) non trovato: impossibile eseguire il controllo sintattico."
  exit 1
fi

status=0
count=0

while IFS= read -r -d '' file; do
  count=$((count + 1))
  rel="${file#${ROOT}/}"
  if "${JSC}" -e "var f=\"${file}\"; var src=readFile(f); checkModuleSyntax(src, f);" >/dev/null 2>&1; then
    echo "ok   ${rel}"
  else
    echo "FAIL ${rel}"
    "${JSC}" -e "var f=\"${file}\"; var src=readFile(f); try { checkModuleSyntax(src, f); } catch (error) { print(String(error)); }" 2>&1
    status=1
  fi
done < <( { find "${ROOT}/src" "${ROOT}/scripts" \( -name '*.js' -o -name '*.mjs' \) -print0; find "${ROOT}" -maxdepth 1 -name '*.mjs' -print0; } )

echo "File controllati: ${count}"
exit "${status}"
