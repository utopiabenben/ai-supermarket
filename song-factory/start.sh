#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

echo "==> 歌曲工厂启动"

have_cmd() { command -v "$1" >/dev/null 2>&1; }

ensure_brew() {
  if have_cmd brew; then return 0; fi
  echo "==> 未找到 Homebrew，尝试安装…"
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  # Apple Silicon 常见路径
  if [ -x /opt/homebrew/bin/brew ]; then
    eval "$(/opt/homebrew/bin/brew shellenv)"
  elif [ -x /usr/local/bin/brew ]; then
    eval "$(/usr/local/bin/brew shellenv)"
  fi
  have_cmd brew
}

ensure_python() {
  if have_cmd python3; then
    local ver
    ver=$(python3 -c 'import sys; print("%d.%d"%sys.version_info[:2])' 2>/dev/null || echo 0)
    echo "==> 已有 Python3: $(python3 --version 2>/dev/null || true)"
    # 粗检：需要 3.9+
    python3 -c 'import sys; raise SystemExit(0 if sys.version_info>=(3,9) else 1)' 2>/dev/null && return 0
    echo "==> Python 版本过旧（需要 3.9+），尝试升级…"
  else
    echo "==> 未检测到 python3，尝试自动安装…"
  fi

  case "$(uname -s)" in
    Darwin)
      ensure_brew || { echo "无法安装 Homebrew，请手动安装 Python 3.9+"; exit 1; }
      brew install python@3.11 || brew install python
      ;;
    Linux)
      if have_cmd apt-get; then
        sudo apt-get update -y
        sudo apt-get install -y python3 python3-venv python3-pip
      elif have_cmd dnf; then
        sudo dnf install -y python3 python3-pip
      elif have_cmd yum; then
        sudo yum install -y python3 python3-pip
      else
        echo "未识别的 Linux 包管理器，请手动安装 Python 3.9+"
        exit 1
      fi
      ;;
    *)
      echo "当前系统请手动安装 Python 3.9+"
      exit 1
      ;;
  esac

  have_cmd python3 || { echo "Python 安装失败"; exit 1; }
  echo "==> Python 就绪: $(python3 --version)"
}

ensure_ffmpeg() {
  if have_cmd ffmpeg; then
    echo "==> 已有 ffmpeg: $(ffmpeg -version 2>/dev/null | head -1 || true)"
    return 0
  fi
  echo "==> 未检测到 ffmpeg，尝试自动安装…"
  case "$(uname -s)" in
    Darwin)
      ensure_brew || { echo "无法安装 Homebrew，请手动: brew install ffmpeg"; return 1; }
      brew install ffmpeg
      ;;
    Linux)
      if have_cmd apt-get; then
        sudo apt-get update -y
        sudo apt-get install -y ffmpeg
      elif have_cmd dnf; then
        sudo dnf install -y ffmpeg
      elif have_cmd yum; then
        sudo yum install -y ffmpeg
      else
        echo "请手动安装 ffmpeg"
        return 1
      fi
      ;;
    *)
      echo "请手动安装 ffmpeg"
      return 1
      ;;
  esac
  have_cmd ffmpeg || { echo "ffmpeg 安装失败（仍可启动，但转音频/伴奏可能不可用）"; return 1; }
  echo "==> ffmpeg 就绪"
}

ensure_python
ensure_ffmpeg || true

if [ ! -d .venv ]; then
  echo "==> 创建虚拟环境 .venv"
  python3 -m venv .venv
fi

# shellcheck disable=SC1091
source .venv/bin/activate
python -m pip install -U pip >/dev/null
echo "==> 安装 Python 依赖（首次较慢；Whisper 模型会在第一次生成歌曲时下载）"
pip install -r requirements.txt

echo "==> 启动后台 http://127.0.0.1:8790/admin/"
exec python server.py
