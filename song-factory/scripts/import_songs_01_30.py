#!/usr/bin/env python3
"""Import offline songs-01-30 pack into song-factory/data/songs.

Copies index.html + assets (mp3/cover) + lyric texts, skips OPEN-ME /
学习页 duplicates / m4a, and writes content.json for /api/songs.
"""
from __future__ import annotations

import json
import re
import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "data" / "songs"

# title map from pack README
TITLES: dict[str, tuple[str, str]] = {
    "01-my-happy-family": ("My Happy Family", "快乐的一家"),
    "02-a-busy-day-at-home": ("A Busy Day at Home", "忙碌的居家日"),
    "03-a-day-at-school": ("A Day at School", "在学校的一天"),
    "04-the-rainbow-food-parade": ("The Rainbow Food Parade", "彩虹食物大游行"),
    "05-a-fruit-and-drink-picnic": ("A Fruit and Drink Picnic", "水果与饮料野餐"),
    "06-getting-dressed-for-the-day": ("Getting Dressed for the Day", "穿衣打扮的一天"),
    "07-shopping-day-at-the-market": ("Shopping Day at the Market", "热闹的市场购物日"),
    "08-adventure-along-the-way": ("Adventure Along the Way", "一路上的旅行大冒险"),
    "09-money-matters": ("Money Matters", "钱很重要"),
    "10-a-celebration-to-remember": ("A Celebration to Remember", "一场难忘的庆祝活动"),
    "11-lets-have-fun": ("Let's Have Fun!", "快乐娱乐时光"),
    "12-people-around-me": ("People Around Me", "我身边的人"),
    "13-when-i-grow-up": ("When I Grow Up", "长大以后"),
    "14-growing-every-day": ("Growing Every Day", "每天都在成长"),
    "15-lets-talk-together": ("Let's Talk Together", "快乐交际"),
    "16-my-wonderful-city": ("My Wonderful City", "美丽的城市"),
    "17-lets-go-somewhere": ("Let's Go Somewhere!", "一起去探索吧！"),
    "18-amazing-animals": ("Amazing Animals", "奇妙动物世界"),
    "19-my-amazing-body": ("My Amazing Body", "神奇的人体"),
    "20-hello-wonderful-world": ("Hello, Wonderful World!", "你好，精彩世界"),
    "21-the-wonders-of-nature": ("The Wonders of Nature", "大自然的奇妙世界"),
    "22-welcome-to-the-future": ("Welcome to the Future", "欢迎来到未来世界"),
    "23-we-are-born-to-play": ("We Are Born to Play", "我们天生热爱运动"),
    "24-time-goes-by": ("Time Goes By", "时光悄悄向前走"),
    "25-the-magic-of-numbers": ("The Magic of Numbers", "数字的魔法"),
    "26-take-care-of-you": ("Take Care of You", "照顾好自己"),
    "27-let-your-imagination-fly": ("Let Your Imagination Fly", "让想象力飞起来"),
    "28-think-wonder-and-discover": ("Think, Wonder and Discover", "思考、好奇与发现"),
    "29-how-things-work": ("How Things Work", "万物是怎样运转的"),
    "30-brave-hearts-in-a-storm": ("Brave Hearts in a Storm", "风雨中的勇敢之心"),
}

LINE_RE = re.compile(
    r"^(\d+)\s+\[(\d{2}):(\d{2})\.(\d{2})\]\s+(.+)$"
)


def parse_lyrics(text: str) -> tuple[list[dict], list[dict]]:
    lyrics: list[dict] = []
    timeline: list[dict] = []
    lines = text.splitlines()
    i = 0
    while i < len(lines):
        m = LINE_RE.match(lines[i].strip())
        if not m:
            i += 1
            continue
        mm, ss, cs = int(m.group(2)), int(m.group(3)), int(m.group(4))
        start = mm * 60 + ss + cs / 100.0
        en = m.group(5).strip()
        zh = ""
        if i + 1 < len(lines):
            nxt = lines[i + 1]
            if nxt.strip() and not LINE_RE.match(nxt.strip()) and not nxt.startswith("【"):
                zh = nxt.strip()
                i += 1
        lyrics.append({"en": en, "zh": zh, "keys": []})
        timeline.append({"start": round(start, 2), "end": None})
        i += 1

    for idx in range(len(timeline)):
        if idx + 1 < len(timeline):
            timeline[idx]["end"] = timeline[idx + 1]["start"]
        else:
            timeline[idx]["end"] = timeline[idx]["start"] + 4.0
    return lyrics, timeline


def import_one(src: Path, slug: str, num: int) -> dict:
    title_en, title_zh = TITLES[slug]
    dest = DEST / slug
    if dest.exists():
        shutil.rmtree(dest)
    dest.mkdir(parents=True)
    (dest / "assets").mkdir()

    # index.html
    shutil.copy2(src / "index.html", dest / "index.html")

    # assets
    assets = src / "assets"
    cover_name = "cover.png"
    for name in ("cover.png", "cover.jpg", "cover.jpeg", "cover.webp"):
        if (assets / name).exists():
            shutil.copy2(assets / name, dest / "assets" / name)
            cover_name = name
            break
    if (assets / "song.mp3").exists():
        shutil.copy2(assets / "song.mp3", dest / "assets" / "song.mp3")
    else:
        raise FileNotFoundError(f"missing song.mp3 in {src}")

    for extra in ("完整歌词.txt", "词汇出处核对表.txt", "README.txt"):
        if (src / extra).exists():
            shutil.copy2(src / extra, dest / extra)

    lyrics_path = src / "完整歌词.txt"
    lyrics, timeline = parse_lyrics(lyrics_path.read_text(encoding="utf-8"))
    content = {
        "meta": {
            "id": slug,
            "titleEn": title_en,
            "titleZh": title_zh,
            "badge": f"SONG {num:02d}",
            "titlePage": f"{title_en} · {title_zh}",
            "cover": f"assets/{cover_name}",
            "song": "assets/song.mp3",
            "sourcePack": "songs-01-30",
            "createdAt": datetime.now(timezone.utc).isoformat(),
        },
        "lyrics": lyrics,
        "timeline": timeline,
    }
    (dest / "content.json").write_text(
        json.dumps(content, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    return {
        "id": slug,
        "titleEn": title_en,
        "titleZh": title_zh,
        "badge": f"SONG {num:02d}",
        "cover": f"/songs/{slug}/assets/{cover_name}",
        "audio": f"/songs/{slug}/assets/song.mp3",
        "page": f"/songs/{slug}/",
        "lyricCount": len(lyrics),
    }


def main() -> int:
    src_root = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    if not src_root or not src_root.is_dir():
        print("Usage: import_songs_01_30.py /path/to/songs-01-30", file=sys.stderr)
        return 2

    catalog = []
    for slug, (en, zh) in TITLES.items():
        num = int(slug.split("-", 1)[0])
        folder = src_root / slug
        if not folder.is_dir():
            print(f"SKIP missing {slug}")
            continue
        item = import_one(folder, slug, num)
        catalog.append(item)
        print(f"OK {item['badge']} {slug} ({item['lyricCount']} lines)")

    catalog.sort(key=lambda x: x["badge"])
    out = {
        "version": 1,
        "count": len(catalog),
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "items": catalog,
    }
    catalog_path = DEST / "catalog-01-30.json"
    catalog_path.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    # also rewrite index.json for convenience
    index = {
        "items": [
            {
                "id": it["id"],
                "titleEn": it["titleEn"],
                "titleZh": it["titleZh"],
                "badge": it["badge"],
                "url": it["page"],
                "createdAt": out["updatedAt"],
            }
            for it in catalog
        ]
    }
    # keep legacy demo song if present
    legacy = DEST / "family-makes-me-happy" / "content.json"
    if legacy.exists():
        try:
            meta = json.loads(legacy.read_text(encoding="utf-8")).get("meta") or {}
            index["items"].append(
                {
                    "id": meta.get("id") or "family-makes-me-happy",
                    "titleEn": meta.get("titleEn"),
                    "titleZh": meta.get("titleZh"),
                    "badge": meta.get("badge") or "LEGACY",
                    "url": "/songs/family-makes-me-happy/",
                    "createdAt": meta.get("createdAt"),
                }
            )
        except Exception:
            pass
    (DEST / "index.json").write_text(
        json.dumps(index, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"\nImported {len(catalog)} songs → {DEST}")
    print(f"Catalog → {catalog_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
