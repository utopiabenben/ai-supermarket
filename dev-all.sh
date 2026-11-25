#!/usr/bin/env bash
# 同时启动：歌曲工厂 (:8790) + ai-smart-english Vite (:5173)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"

cleanup() {
  if [[ -n "${SF_PID:-}" ]]; then kill "$SF_PID" 2>/dev/null || true; fi
  if [[ -n "${VITE_PID:-}" ]]; then kill "$VITE_PID" 2>/dev/null || true; fi
}
trap cleanup EXIT INT TERM

echo "==> 启动 song-factory (:8790)"
(
  cd "$ROOT/song-factory"
  if [[ ! -d .venv ]]; then
    python3 -m venv .venv
    # shellcheck disable=SC1091
    source .venv/bin/activate
    pip install -q -r requirements.txt
  else
    # shellcheck disable=SC1091
    source .venv/bin/activate
  fi
  exec python server.py
) &
SF_PID=$!

# 等工厂就绪
for i in $(seq 1 40); do
  if curl -fsS "http://127.0.0.1:8790/api/health" >/dev/null 2>&1; then
    echo "==> song-factory OK"
    break
  fi
  sleep 0.5
  if [[ "$i" -eq 40 ]]; then
    echo "song-factory 启动超时，请检查 Python/ffmpeg 与端口 8790"
    exit 1
  fi
done

echo "==> 启动 ai-smart-english (:5173)"
(
  cd "$ROOT/ai-smart-english"
  if [[ ! -d node_modules ]]; then
    npm install
  fi
  exec npm run dev -- --host --port 5173
) &
VITE_PID=$!

echo ""
echo "  孩子端：     http://127.0.0.1:5173/child"
echo "  歌曲跟唱：   http://127.0.0.1:5173/child/songs"
echo "  家长歌曲厂： http://127.0.0.1:5173/parent/song-factory"
echo "  工厂直连：   http://127.0.0.1:8790/admin/"
echo ""

wait
