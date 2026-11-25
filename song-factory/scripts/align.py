"""Whisper 词级对齐：英/中文歌词行 + 音频 → sung / lyrics 结构。"""
from __future__ import annotations

import re
from typing import Any


def _toks(s: str) -> list[str]:
    return re.findall(r"[A-Za-z']+", (s or "").lower())


def _clean_asr(w: str) -> str:
    return re.sub(r"[^a-z']", "", (w or "").lower())


def parse_lyric_lines(en_text: str, zh_text: str) -> list[dict[str, str]]:
    en_lines = [ln.strip() for ln in (en_text or "").splitlines() if ln.strip()]
    zh_lines = [ln.strip() for ln in (zh_text or "").splitlines() if ln.strip()]
    if not en_lines:
        raise ValueError("英文歌词不能为空")
    while len(zh_lines) < len(en_lines):
        zh_lines.append("")
    zh_lines = zh_lines[: len(en_lines)]
    return [{"en": e, "zh": z} for e, z in zip(en_lines, zh_lines)]


def extract_keys(en: str, limit: int = 3) -> list[str]:
    stop = {
        "a",
        "an",
        "the",
        "and",
        "or",
        "to",
        "of",
        "in",
        "on",
        "at",
        "for",
        "is",
        "are",
        "am",
        "my",
        "your",
        "our",
        "me",
        "you",
        "we",
        "i",
        "it",
        "with",
        "from",
        "by",
        "all",
        "day",
        "long",
        "come",
        "see",
    }
    keys = []
    for w in _toks(en):
        if len(w) < 3 or w in stop:
            continue
        if w not in keys:
            keys.append(w)
        if len(keys) >= limit:
            break
    return keys


def _probe_duration(audio_path: str) -> float:
    import subprocess

    try:
        r = subprocess.run(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                audio_path,
            ],
            capture_output=True,
            text=True,
            timeout=30,
        )
        return float((r.stdout or "0").strip() or 0)
    except Exception:
        return 0.0


def whisper_words(audio_path: str, model_size: str = "base.en") -> list[dict[str, Any]]:
    from faster_whisper import WhisperModel

    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    # 童谣/背景乐场景关掉 VAD，避免把人声滤掉
    segments, _info = model.transcribe(
        audio_path,
        language="en",
        word_timestamps=True,
        vad_filter=False,
        beam_size=5,
        condition_on_previous_text=False,
    )
    words: list[dict[str, Any]] = []
    for seg in segments:
        if not seg.words:
            continue
        for w in seg.words:
            text = (w.word or "").strip()
            if not text:
                continue
            words.append(
                {
                    "start": float(w.start),
                    "end": float(w.end),
                    "word": text,
                }
            )
    return words


def estimate_sung_from_duration(lines: list[dict[str, str]], duration: float) -> list[dict[str, Any]]:
    """ASR 太差时的回退：按音频时长均匀铺句，句内词均分。"""
    if duration <= 0:
        duration = max(30.0, len(lines) * 4.0)
    # 前奏约 5%，尾奏约 5%
    start = duration * 0.06
    end = duration * 0.92
    span = max(1.0, end - start)
    n = max(1, len(lines))
    sung: list[dict[str, Any]] = []
    for i, line in enumerate(lines):
        t0 = start + span * (i / n)
        t1 = start + span * ((i + 1) / n)
        parts = line["en"].split() or [line["en"]]
        step = (t1 - t0) / max(1, len(parts))
        word_objs = []
        for k, p in enumerate(parts):
            wt = t0 + step * k
            word_objs.append({"t": round(wt, 2), "e": round(wt + step * 0.9, 2), "text": p})
        sung.append(
            {
                "time": round(t0, 2),
                "en": line["en"],
                "zh": line["zh"],
                "words": word_objs,
            }
        )
    return sung


def align_lines_to_words(lines: list[dict[str, str]], words: list[dict[str, Any]]) -> list[dict[str, Any]]:
    sung: list[dict[str, Any]] = []
    wi = 0
    n = len(words)
    for i, line in enumerate(lines):
        want = _toks(line["en"])
        if not want:
            continue
        # 估计本句终点：下一句开始前 / 音频末
        # 贪心：从 wi 起按序匹配本句词
        matched: list[dict[str, Any]] = []
        local_wi = wi
        for tok in want:
            found = None
            # 在后续窗口内找
            end_search = min(n, local_wi + max(12, len(want) * 4))
            for j in range(local_wi, end_search):
                aw = _clean_asr(words[j]["word"])
                if not aw:
                    continue
                if aw == tok or (
                    len(aw) >= 3
                    and len(tok) >= 3
                    and (aw.startswith(tok[:3]) or tok.startswith(aw[:3]))
                ):
                    found = words[j]
                    local_wi = j + 1
                    break
            if found is None:
                # 估时
                if matched:
                    t0 = matched[-1]["e"]
                elif wi < n:
                    t0 = words[wi]["start"]
                else:
                    t0 = sung[-1]["time"] + 2 if sung else 0.0
                matched.append({"t": round(t0, 2), "e": round(t0 + 0.4, 2), "w": tok})
            else:
                matched.append(
                    {
                        "t": round(float(found["start"]), 2),
                        "e": round(float(found["end"]), 2),
                        "w": tok,
                    }
                )
        wi = local_wi
        # 把显示文本（带标点）映射到时间
        parts = line["en"].split()
        word_objs = []
        for k, p in enumerate(parts):
            meta = matched[min(k, len(matched) - 1)]
            word_objs.append({"t": meta["t"], "e": meta["e"], "text": p})
        t0 = word_objs[0]["t"] if word_objs else (sung[-1]["time"] + 2 if sung else 0.0)
        sung.append(
            {
                "time": round(t0, 2),
                "en": line["en"],
                "zh": line["zh"],
                "words": word_objs,
            }
        )
    if not sung:
        raise RuntimeError("对齐失败：没有可用唱词句")
    return sung


def build_lyrics(lines: list[dict[str, str]]) -> list[dict[str, Any]]:
    out = []
    for line in lines:
        out.append(
            {
                "en": line["en"],
                "zh": line["zh"],
                "keys": extract_keys(line["en"]),
            }
        )
    return out


def align_song(
    audio_path: str,
    en_text: str,
    zh_text: str,
    model_size: str = "base.en",
) -> dict[str, Any]:
    lines = parse_lyric_lines(en_text, zh_text)
    duration = _probe_duration(audio_path)
    words = whisper_words(audio_path, model_size=model_size)
    # 词太少或覆盖时长太短 → 回退均匀时间轴，保证页面可用
    need_fallback = False
    expected_min = max(20, len(lines) * 2)
    if len(words) < expected_min:
        need_fallback = True
    elif words:
        cover = float(words[-1]["end"]) - float(words[0]["start"])
        if duration > 0 and cover < duration * 0.35:
            need_fallback = True

    mode = "whisper"
    if need_fallback or not words:
        sung = estimate_sung_from_duration(lines, duration)
        mode = "estimate"
    else:
        sung = align_lines_to_words(lines, words)
    lyrics = build_lyrics(lines)
    return {
        "lyrics": lyrics,
        "sung": sung,
        "asr_words": words,
        "line_count": len(lines),
        "word_count": len(words),
        "alignMode": mode,
        "duration": duration,
    }
