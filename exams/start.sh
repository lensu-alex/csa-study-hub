#!/bin/sh
# Start the practice-exam server in the background (if it isn't running yet) and open the exams page.
# Used by the desktop shortcuts on macOS and Linux. Log: exams/results/server.log
cd "$(dirname "$0")/.." || exit 1
PORT=8643
URL="http://localhost:$PORT/exams.html"
PATH="$PATH:/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin"; export PATH

up() { curl -s "http://localhost:$PORT/api/exams" 2>/dev/null | grep -q '"exams"'; }

if ! up; then
  mkdir -p exams/results
  nohup python3 exams/server.py --port "$PORT" >> exams/results/server.log 2>&1 &
  i=0
  while [ $i -lt 30 ] && ! up; do sleep 0.2; i=$((i + 1)); done
fi

if command -v open >/dev/null 2>&1 && [ "$(uname)" = Darwin ]; then open "$URL"; else xdg-open "$URL" >/dev/null 2>&1 & fi
