#!/bin/sh
# Open this hub's exams on this computer, corrected by Claude Code. All hubs share one server (and one Desktop shortcut,
# "Study Hubs"), which lives in the front page's repo next to this one. Without that repo, this hub's own server is used.
cd "$(dirname "$0")/.." || exit 1
ALL=../lensu-alex.github.io/local/start.sh
if [ -f "$ALL" ]; then exec sh "$ALL" "$(basename "$PWD")/exams.html"; fi
PATH="$PATH:/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin"; export PATH
mkdir -p exams/results
exec python3 exams/server.py --open
