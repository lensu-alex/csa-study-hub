#!/bin/sh
# Put a "CSA Exams" shortcut on the Desktop (macOS: a small app; Linux: a .desktop launcher).
# Run once per laptop:  sh exams/make-shortcut.sh
HERE=$(cd "$(dirname "$0")" && pwd)
DESK=$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Desktop")
if [ "$(uname)" = Darwin ]; then
  APP="$DESK/CSA Exams.app"
  rm -rf "$APP"
  osacompile -o "$APP" -e "do shell script quoted form of \"$HERE/start.sh\" & \" >/dev/null 2>&1\""
  echo "Created $APP"
else
  F="$DESK/csa-exams.desktop"
  cat > "$F" <<EOT
[Desktop Entry]
Type=Application
Name=CSA Exams
Comment=Practice exams for CSA, graded by Claude
Exec=sh "$HERE/start.sh"
Icon=accessories-text-editor
Terminal=false
EOT
  chmod +x "$F"
  command -v gio >/dev/null 2>&1 && gio set "$F" metadata::trusted true 2>/dev/null
  cp "$F" "$HOME/.local/share/applications/" 2>/dev/null
  echo "Created $F"
fi
