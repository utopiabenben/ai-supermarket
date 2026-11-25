#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
OUT="../dist"
mkdir -p "$OUT"
NAME="song-factory-$(date +%Y%m%d-%H%M)"
ZIP="$OUT/${NAME}.zip"
rm -f "$ZIP"
# 不带 .venv，对方用 start.sh 自建
zip -r "$ZIP" . \
  -x "./.venv/*" \
  -x "./__pycache__/*" \
  -x "./scripts/__pycache__/*" \
  -x "./.DS_Store" \
  -x "./data/songs/*/assets/song_raw.*"
echo "packed: $ZIP"
ls -lh "$ZIP"
