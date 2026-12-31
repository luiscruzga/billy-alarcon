#!/bin/bash
# Regenera imágenes, PDF y Word desde data/cv.json (macOS + Chrome + python-docx)
set -euo pipefail
cd "$(dirname "$0")/.."
PORT="${PORT:-8791}"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 & SRV=$!
trap 'kill $SRV' EXIT
sleep 1
B="http://127.0.0.1:$PORT"
TMP="$(mktemp -d)"
trap 'kill $SRV; rm -rf "$TMP"' EXIT
shot() { local id="$1"; shift; "$CHROME" --headless=new --user-data-dir="$TMP/$id" --no-first-run --hide-scrollbars "$@" 2>/dev/null; }
# la credencial va primero: el PDF y el Word la usan
shot badge --window-size=640,640 --screenshot=assets/img/badge.png "$B/assets/img/badge.svg"
pids=()
shot og --window-size=1200,630 --virtual-time-budget=8000 --screenshot=assets/img/og.png "$B/scripts/og.html" & pids+=($!)
for l in es en; do
  shot "$l" --no-pdf-header-footer --virtual-time-budget=10000 \
    --print-to-pdf="cv/Billy_Alarcon_CV_$(echo $l | tr a-z A-Z).pdf" "$B/cv/?lang=$l" & pids+=($!)
done
python3 scripts/build_docx.py & pids+=($!)
for p in "${pids[@]}"; do wait "$p"; done
