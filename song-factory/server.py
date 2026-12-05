#!/usr/bin/env python3
"""歌曲工厂后台：新建歌曲 → Whisper 对齐 → 生成独立学习页。"""
from __future__ import annotations

import json
import os
import re
import shutil
import sys
import traceback
import uuid
from datetime import datetime, timezone
from pathlib import Path

from flask import Flask, jsonify, redirect, request, send_file, send_from_directory
from io import BytesIO

from worksheet_pdf import build_worksheet_pdf, sections_from_query

ROOT = Path(__file__).resolve().parent
TEMPLATE = ROOT / "template"
SONGS = ROOT / "data" / "songs"
ADMIN = ROOT / "admin"
SCRIPTS = ROOT / "scripts"

sys.path.insert(0, str(SCRIPTS))
from align import align_song  # noqa: E402
from make_backing import make_backing  # noqa: E402

app = Flask(__name__, static_folder=None)
app.config["MAX_CONTENT_LENGTH"] = 120 * 1024 * 1024  # 120MB

SONGS.mkdir(parents=True, exist_ok=True)


@app.after_request
def add_cors_headers(resp):
    """Allow H5 / cross-origin audio fetches (mini-program uses domain whitelist)."""
    resp.headers["Access-Control-Allow-Origin"] = "*"
    resp.headers["Access-Control-Allow-Methods"] = "GET,POST,OPTIONS"
    resp.headers["Access-Control-Allow-Headers"] = "Content-Type,Range"
    resp.headers["Access-Control-Expose-Headers"] = "Content-Length,Content-Range,Accept-Ranges"
    return resp


def slugify(text: str) -> str:
    s = (text or "").strip().lower()
    s = re.sub(r"[^a-z0-9\u4e00-\u9fff]+", "-", s)
    s = re.sub(r"-{2,}", "-", s).strip("-")
    if not s:
        s = "song"
    # 路径安全：中文保留，空格已去
    return s[:48]


def unique_slug(base: str) -> str:
    slug = slugify(base)
    if not (SONGS / slug).exists():
        return slug
    for i in range(2, 1000):
        cand = f"{slug}-{i}"
        if not (SONGS / cand).exists():
            return cand
    return f"{slug}-{uuid.uuid4().hex[:6]}"


def _badge_sort_key(badge: str | None) -> tuple:
    if not badge:
        return (9999, "")
    m = re.search(r"(\d+)", badge)
    return (int(m.group(1)) if m else 9999, badge)


def list_songs() -> list[dict]:
    items = []
    for p in sorted(SONGS.iterdir()):
        if not p.is_dir():
            continue
        meta_path = p / "content.json"
        if not meta_path.exists():
            continue
        try:
            data = json.loads(meta_path.read_text(encoding="utf-8"))
            meta = data.get("meta") or {}
            cover = meta.get("cover") or "assets/cover.png"
            song = meta.get("song") or "assets/song.mp3"
            items.append(
                {
                    "id": meta.get("id") or p.name,
                    "titleEn": meta.get("titleEn"),
                    "titleZh": meta.get("titleZh"),
                    "badge": meta.get("badge"),
                    "url": f"/songs/{p.name}/",
                    "coverUrl": f"/songs/{p.name}/{cover}",
                    "audioUrl": f"/songs/{p.name}/{song}",
                    "createdAt": meta.get("createdAt"),
                    "sourcePack": meta.get("sourcePack"),
                }
            )
        except Exception:
            continue
    items.sort(key=lambda x: (_badge_sort_key(x.get("badge")), x.get("id") or ""))
    return items


def copy_template(dest: Path) -> None:
    dest.mkdir(parents=True, exist_ok=True)
    for name in ("index.html", "styles.css", "app.js"):
        shutil.copy2(TEMPLATE / name, dest / name)
    assets_src = TEMPLATE / "assets"
    assets_dst = dest / "assets"
    assets_dst.mkdir(exist_ok=True)
    for f in assets_src.iterdir():
        if f.is_file():
            shutil.copy2(f, assets_dst / f.name)


def save_upload(file_storage, dest: Path) -> Path:
    dest.parent.mkdir(parents=True, exist_ok=True)
    file_storage.save(dest)
    return dest


@app.get("/")
def home():
    return redirect("/admin/")


@app.get("/admin/")
def admin_index():
    return send_from_directory(ADMIN, "index.html")


@app.get("/admin/<path:path>")
def admin_static(path: str):
    return send_from_directory(ADMIN, path)


@app.get("/api/health")
def health():
    return jsonify({"ok": True, "songs": len(list_songs())})


@app.get("/api/songs")
def api_list_songs():
    return jsonify({"items": list_songs()})


@app.get("/api/catalog")
def api_catalog():
    """Prefer static catalog-01-30.json; fall back to live list_songs()."""
    path = SONGS / "catalog-01-30.json"
    if path.exists():
        try:
            return jsonify(json.loads(path.read_text(encoding="utf-8")))
        except Exception:
            pass
    items = list_songs()
    return jsonify({"version": 1, "count": len(items), "items": items})


@app.get("/api/songs/<slug>/worksheet.pdf")
def api_song_worksheet_pdf(slug: str):
    """Printable practice PDF: vocab / phrases / blanks."""
    folder = SONGS / slug
    meta_path = folder / "content.json"
    if not folder.exists() or not meta_path.exists():
        return jsonify({"ok": False, "error": "歌曲不存在"}), 404
    try:
        content = json.loads(meta_path.read_text(encoding="utf-8"))
        sections = sections_from_query(request.args.get("sections"))
        pdf = build_worksheet_pdf(content, sections)
        title = (content.get("meta") or {}).get("titleEn") or slug
        safe = re.sub(r"[^\w\-]+", "_", str(title))[:40] or slug
        return send_file(
            BytesIO(pdf),
            mimetype="application/pdf",
            as_attachment=True,
            download_name=f"{safe}-worksheet.pdf",
            max_age=300,
        )
    except Exception as e:
        traceback.print_exc()
        return jsonify({"ok": False, "error": str(e)}), 500


@app.post("/api/songs")
def api_create_song():
    try:
        title_en = (request.form.get("titleEn") or "").strip()
        title_zh = (request.form.get("titleZh") or "").strip()
        badge = (request.form.get("badge") or "").strip() or "SONG"
        en_lyrics = request.form.get("enLyrics") or ""
        zh_lyrics = request.form.get("zhLyrics") or ""
        song_file = request.files.get("song")
        cover_file = request.files.get("cover")

        if not title_en and not title_zh:
            return jsonify({"ok": False, "error": "请填写英文或中文歌名"}), 400
        if not song_file or not song_file.filename:
            return jsonify({"ok": False, "error": "请上传歌曲音频"}), 400
        if not cover_file or not cover_file.filename:
            return jsonify({"ok": False, "error": "请上传封面图片"}), 400
        if not (en_lyrics or "").strip():
            return jsonify({"ok": False, "error": "请填写英文歌词（一行一句）"}), 400

        slug = unique_slug(title_en or title_zh)
        dest = SONGS / slug
        if dest.exists():
            return jsonify({"ok": False, "error": "目录已存在，请换歌名"}), 400

        copy_template(dest)
        assets = dest / "assets"

        # 保存原文件扩展名
        song_ext = Path(song_file.filename).suffix.lower() or ".m4a"
        if song_ext not in {".m4a", ".mp3", ".wav", ".aac", ".mp4", ".ogg", ".flac"}:
            song_ext = ".m4a"
        cover_ext = Path(cover_file.filename).suffix.lower() or ".png"
        if cover_ext not in {".png", ".jpg", ".jpeg", ".webp", ".gif"}:
            cover_ext = ".png"

        raw_song = assets / f"song_raw{song_ext}"
        cover_path = assets / f"cover{cover_ext}"
        save_upload(song_file, raw_song)
        save_upload(cover_file, cover_path)

        # 统一转一份 m4a 给页面（若已是 m4a 则复制）
        song_m4a = assets / "song.m4a"
        if song_ext == ".m4a":
            shutil.copy2(raw_song, song_m4a)
        else:
            import subprocess

            r = subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-i",
                    str(raw_song),
                    "-c:a",
                    "aac",
                    "-b:a",
                    "192k",
                    str(song_m4a),
                ],
                capture_output=True,
                text=True,
                timeout=180,
            )
            if r.returncode != 0 or not song_m4a.exists():
                shutil.copy2(raw_song, assets / f"song{song_ext}")
                song_m4a = assets / f"song{song_ext}"

        backing_path = assets / "backing.m4a"
        backing_mode = make_backing(song_m4a, backing_path)

        # Whisper 对齐（可能较慢）
        aligned = align_song(str(song_m4a), en_lyrics, zh_lyrics, model_size="base.en")

        meta = {
            "id": slug,
            "titleEn": title_en or title_zh,
            "titleZh": title_zh or title_en,
            "badge": badge,
            "titlePage": f"{title_en or title_zh} · {title_zh or title_en}",
            "cover": f"assets/{cover_path.name}",
            "song": f"assets/{song_m4a.name}",
            "backing": f"assets/{backing_path.name}",
            "backingMode": backing_mode,
            "createdAt": datetime.now(timezone.utc).isoformat(),
        }
        content = {
            "meta": meta,
            "lyrics": aligned["lyrics"],
            "sung": aligned["sung"],
        }
        (dest / "content.json").write_text(
            json.dumps(content, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        (dest / "asr_words.json").write_text(
            json.dumps(
                {
                    "words": aligned["asr_words"],
                    "line_count": aligned["line_count"],
                    "word_count": aligned["word_count"],
                },
                ensure_ascii=False,
                indent=2,
            ),
            encoding="utf-8",
        )

        # 索引
        index_path = SONGS / "index.json"
        index_path.write_text(
            json.dumps({"items": list_songs()}, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )

        return jsonify(
            {
                "ok": True,
                "id": slug,
                "url": f"/songs/{slug}/",
                "lineCount": aligned["line_count"],
                "wordCount": aligned["word_count"],
                "alignMode": aligned.get("alignMode"),
                "backingMode": backing_mode,
            }
        )
    except Exception as e:
        traceback.print_exc()
        return jsonify({"ok": False, "error": str(e)}), 500


@app.get("/songs/<slug>/")
def song_index(slug: str):
    folder = SONGS / slug
    if not folder.exists():
        return "歌曲不存在", 404
    return send_from_directory(folder, "index.html")


@app.get("/songs/<slug>/<path:path>")
def song_static(slug: str, path: str):
    folder = SONGS / slug
    if not folder.exists():
        return "歌曲不存在", 404
    return send_from_directory(folder, path)


def main():
    port = int((ROOT / ".port").read_text().strip()) if (ROOT / ".port").exists() else 8790
    host = (os.environ.get("SONG_FACTORY_HOST") or "0.0.0.0").strip()
    print("=" * 56)
    print(" 歌曲工厂 Song Factory")
    print(f" 后台新建: http://{host}:{port}/admin/")
    print(f" 健康检查: http://{host}:{port}/api/health")
    print("=" * 56)
    app.run(host=host, port=port, debug=False, threaded=True)


if __name__ == "__main__":
    main()
