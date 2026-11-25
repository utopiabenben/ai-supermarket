"""生成配音伴奏：优先尝试简易中置人声削弱，失败则复制原曲。"""
from __future__ import annotations

import shutil
import subprocess
from pathlib import Path


def make_backing(song_path: Path, out_path: Path) -> str:
    """返回方式说明：karaoke / copy。"""
    song_path = Path(song_path)
    out_path = Path(out_path)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    # ffmpeg 简易 karaoke（削弱中置人声），质量一般但开箱即用、适合批量
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(song_path),
        "-af",
        "pan=stereo|c0=c0-c1|c1=c1-c0,loudnorm",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        str(out_path),
    ]
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=180)
        if r.returncode == 0 and out_path.exists() and out_path.stat().st_size > 1000:
            return "karaoke"
    except Exception:
        pass

    # 回退：直接复制（配音时仍有原唱，但页面可跑）
    if song_path.suffix.lower() in {".m4a", ".mp4", ".aac"}:
        shutil.copy2(song_path, out_path)
    else:
        # 转成 m4a
        cmd2 = [
            "ffmpeg",
            "-y",
            "-i",
            str(song_path),
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            str(out_path),
        ]
        subprocess.run(cmd2, capture_output=True, text=True, timeout=180, check=False)
        if not out_path.exists():
            shutil.copy2(song_path, out_path)
    return "copy"
