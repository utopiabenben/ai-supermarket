"""Generate printable song practice worksheets as PDF."""
from __future__ import annotations

import io
import re
from typing import Any, Iterable

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.cidfonts import UnicodeCIDFont
from reportlab.pdfgen import canvas

_FONT = "STSong-Light"
try:
    pdfmetrics.registerFont(UnicodeCIDFont(_FONT))
except Exception:
    _FONT = "Helvetica"


def _blank_line(en: str, vocab_bank: set[str]) -> str:
    if not vocab_bank:
        return en or ""

    def repl(m: re.Match[str]) -> str:
        w = m.group(0)
        return "__________" if w.lower() in vocab_bank else w

    return re.sub(r"[A-Za-z']+", repl, en or "")


def _safe_sections(raw: str | None) -> set[str]:
    allowed = {"vocab", "phrases", "blanks"}
    if not raw or not raw.strip():
        return set(allowed)
    parts = {p.strip().lower() for p in raw.split(",") if p.strip()}
    hit = parts & allowed
    return hit or set(allowed)


def build_worksheet_pdf(content: dict[str, Any], sections: Iterable[str] | None = None) -> bytes:
    """Build A4 PDF bytes from song content.json payload."""
    sec = set(sections) if sections is not None else {"vocab", "phrases", "blanks"}
    meta = content.get("meta") or {}
    title_en = str(meta.get("titleEn") or meta.get("id") or "Song")
    title_zh = str(meta.get("titleZh") or "")
    badge = str(meta.get("badge") or "")
    lyrics = content.get("lyrics") or []
    vocab = content.get("vocab") or []
    phrases = content.get("phrases") or []
    bank = {str(v.get("en") or "").lower() for v in vocab if v.get("en")}

    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)
    width, height = A4
    left = 18 * mm
    right = width - 18 * mm
    top = height - 16 * mm
    bottom = 16 * mm
    y = top

    def new_page() -> None:
        nonlocal y
        c.showPage()
        c.setFont(_FONT, 10)
        y = top

    def ensure(space: float) -> None:
        nonlocal y
        if y - space < bottom:
            new_page()

    def draw_title(text: str, size: float = 14) -> None:
        nonlocal y
        ensure(size + 8)
        c.setFont(_FONT, size)
        c.drawString(left, y, text)
        y -= size + 6

    def draw_line(text: str, size: float = 10, indent: float = 0) -> None:
        nonlocal y
        max_w = right - left - indent
        c.setFont(_FONT, size)
        # crude wrap by character width estimate
        avg = size * 0.55
        line = ""
        for ch in text:
            if (len(line) + 1) * avg > max_w:
                ensure(size + 4)
                c.drawString(left + indent, y, line)
                y -= size + 4
                line = ch
            else:
                line += ch
        if line:
            ensure(size + 4)
            c.drawString(left + indent, y, line)
            y -= size + 4

    # Header
    head = f"{badge}  {title_en}".strip()
    draw_title(head, 16)
    if title_zh:
        draw_line(title_zh, 11)
    draw_line("AI Smart English · 练习单（可打印）", 9)
    y -= 4
    c.setStrokeColorRGB(0.35, 0.8, 0.1)
    c.setLineWidth(1.2)
    c.line(left, y, right, y)
    y -= 12

    if "vocab" in sec:
        draw_title(f"一、单词（{len(vocab)}）", 13)
        if not vocab:
            draw_line("（本首暂无单词表）", 10)
        else:
            for i, v in enumerate(vocab, 1):
                en = str(v.get("en") or "")
                ipa = str(v.get("ipa") or "")
                zh = str(v.get("zh") or "")
                bits = [f"{i}. {en}"]
                if ipa:
                    bits.append(ipa)
                if zh:
                    bits.append(zh)
                draw_line("  ".join(bits), 10)
        y -= 8

    if "phrases" in sec:
        count = sum(len(g.get("items") or []) for g in phrases)
        draw_title(f"二、词组（{count}）", 13)
        if not phrases:
            draw_line("（本首暂无词组）", 10)
        else:
            for g in phrases:
                group = str(g.get("group") or "词组")
                draw_line(f"【{group}】", 11)
                for it in g.get("items") or []:
                    en = str(it.get("en") or "")
                    zh = str(it.get("zh") or "")
                    draw_line(f"· {en}    {zh}", 10, indent=8)
        y -= 8

    if "blanks" in sec:
        draw_title(f"三、歌词填空（{len(lyrics)} 句）", 13)
        draw_line("根据本首单词把空填上；可先听歌再写。", 9)
        if not lyrics:
            draw_line("（本首暂无歌词）", 10)
        else:
            for i, line in enumerate(lyrics, 1):
                en = str(line.get("en") or "")
                zh = str(line.get("zh") or "")
                blank = _blank_line(en, bank)
                draw_line(f"{i}. {blank}", 10)
                if zh:
                    draw_line(f"   {zh}", 9)
                y -= 2

    y -= 10
    ensure(40)
    c.setFont(_FONT, 9)
    c.drawString(left, y, "姓名：__________    日期：__________    得分：__________")

    c.save()
    return buf.getvalue()


def sections_from_query(raw: str | None) -> set[str]:
    return _safe_sections(raw)
