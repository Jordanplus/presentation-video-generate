#!/usr/bin/env python3
"""Zero-dependency ECMA-376 OOXML (.pptx) generator for bilingual dark-tech decks."""

from __future__ import annotations

import argparse
import datetime
import json
import re
import struct
import sys
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape as xml_escape

PX = 6350  # 1920*6350 = 12192000 EMU (13.333 in), 1080*6350 = 6858000 EMU (7.5 in)
SLIDE_W = 1920 * PX
SLIDE_H = 1080 * PX

CTRL_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")

THEME_HEX = {
    "bgDeep": "0B1020",
    "bgCard": "0F172A",
    "bgSurface": "1E293B",
    "textPrimary": "F8FAFC",
    "textSecondary": "CBD5E1",
    "textMuted": "94A3B8",
    "cyan": "22D3EE",
    "cobalt": "3B82F6",
    "indigo": "818CF8",
    "emerald": "10B981",
    "amber": "F59E0B",
    "red": "F87171",
    "slate": "94A3B8",
}

ACCENT_BG = {
    "cyan": ("22D3EE", "0A2636", "22D3EE"),
    "cobalt": ("3B82F6", "112244", "3B82F6"),
    "indigo": ("818CF8", "1D1D48", "818CF8"),
    "emerald": ("10B981", "0B2B25", "10B981"),
    "amber": ("F59E0B", "2E1D0B", "F59E0B"),
    "red": ("F87171", "33141B", "F87171"),
    "slate": ("94A3B8", "1E293B", "64748B"),
}


def xesc(val: object) -> str:
    clean = CTRL_RE.sub("", "" if val is None else str(val))
    return xml_escape(clean, {'"': "&quot;", "'": "&apos;"})


def pick(obj: dict, key_base: str, lang: str, default: object = "") -> object:
    val = obj.get(f"{key_base}_{lang}")
    if val is not None and val != "":
        return val
    alt = "en" if lang == "zh" else "zh"
    val2 = obj.get(f"{key_base}_{alt}")
    if val2 is not None and val2 != "":
        return val2
    return obj.get(key_base, default)


def read_image_size(path: Path) -> tuple[int, int, str]:
    """Return (width_px, height_px, ext) for PNG or JPEG without third-party libs."""
    data = path.read_bytes()
    if data.startswith(b"\x89PNG\r\n\x1a\n") and len(data) >= 24:
        w, h = struct.unpack(">II", data[16:24])
        return max(1, w), max(1, h), "png"
    if data[:2] == b"\xff\xd8":
        i = 2
        while i + 9 < len(data):
            if data[i] != 0xFF:
                i += 1
                continue
            marker = data[i + 1]
            if marker in (0xC0, 0xC1, 0xC2, 0xC3):
                h, w = struct.unpack(">HH", data[i + 5 : i + 9])
                return max(1, w), max(1, h), "jpeg"
            if marker == 0xD9 or marker == 0xDA:
                break
            seg_len = struct.unpack(">H", data[i + 2 : i + 4])[0]
            i += 2 + max(2, seg_len)
        return 1920, 1080, "jpeg"
    raise ValueError(f"Unsupported image format (expect PNG or JPEG): {path}")


def fit_box(img_w: int, img_h: int, box_x: int, box_y: int, box_w: int, box_h: int) -> tuple[int, int, int, int]:
    """Fit (img_w, img_h) inside (box_x, box_y, box_w, box_h) preserving aspect ratio."""
    scale = min(box_w / img_w, box_h / img_h)
    w = max(1, int(round(img_w * scale)))
    h = max(1, int(round(img_h * scale)))
    x = box_x + (box_w - w) // 2
    y = box_y + (box_h - h) // 2
    return x, y, w, h


class SlideCanvas:
    """Accumulator of shapes and pictures for a single PPTX slide."""

    def __init__(self, lang: str) -> None:
        self.lang = lang
        self.lang_tag = "zh-TW" if lang == "zh" else "en-US"
        self.ea_font = "Noto Sans TC" if lang == "zh" else "Segoe UI"
        self.next_id = 2
        self.elements: list[str] = []
        self.pic_rels: list[tuple[str, str]] = []  # (rId, media_filename)

    def _alloc_id(self) -> int:
        sid = self.next_id
        self.next_id += 1
        return sid

    def add_rect(
        self,
        x_px: float,
        y_px: float,
        w_px: float,
        h_px: float,
        fill_hex: str | None = None,
        fill_alpha: int | None = None,
        line_hex: str | None = None,
        line_pt: float = 1.25,
        radius: int | None = None,
    ) -> None:
        sid = self._alloc_id()
        x, y, w, h = int(x_px * PX), int(y_px * PX), int(w_px * PX), int(h_px * PX)
        geom = "roundRect" if radius is not None else "rect"
        av = f'<a:avLst><a:gd name="adj" fmla="val {radius}"/></a:avLst>' if radius is not None else "<a:avLst/>"
        if fill_hex:
            alpha_xml = f'<a:alpha val="{fill_alpha}"/>' if fill_alpha is not None else ""
            fill_xml = f'<a:solidFill><a:srgbClr val="{fill_hex}">{alpha_xml}</a:srgbClr></a:solidFill>'
        else:
            fill_xml = "<a:noFill/>"
        if line_hex:
            lw = int(line_pt * 12700)
            line_xml = f'<a:ln w="{lw}"><a:solidFill><a:srgbClr val="{line_hex}"/></a:solidFill></a:ln>'
        else:
            line_xml = "<a:ln><a:noFill/></a:ln>"

        self.elements.append(
            f'<p:sp><p:nvSpPr><p:cNvPr id="{sid}" name="Shape {sid}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>'
            f'<p:spPr><a:xfrm><a:off x="{x}" y="{y}"/><a:ext cx="{w}" cy="{h}"/></a:xfrm>'
            f'<a:prstGeom prst="{geom}">{av}</a:prstGeom>{fill_xml}{line_xml}</p:spPr></p:sp>'
        )

    def add_textbox(
        self,
        x_px: float,
        y_px: float,
        w_px: float,
        h_px: float,
        paragraphs: list[dict],
        fill_hex: str | None = None,
        fill_alpha: int | None = None,
        line_hex: str | None = None,
        line_pt: float = 1.25,
        radius: int | None = None,
        valign: str = "t",
        pad_px: tuple[float, float, float, float] = (12, 8, 12, 8),
    ) -> None:
        sid = self._alloc_id()
        x, y, w, h = int(x_px * PX), int(y_px * PX), int(w_px * PX), int(h_px * PX)
        geom = "roundRect" if radius is not None else "rect"
        av = f'<a:avLst><a:gd name="adj" fmla="val {radius}"/></a:avLst>' if radius is not None else "<a:avLst/>"
        if fill_hex:
            alpha_xml = f'<a:alpha val="{fill_alpha}"/>' if fill_alpha is not None else ""
            fill_xml = f'<a:solidFill><a:srgbClr val="{fill_hex}">{alpha_xml}</a:srgbClr></a:solidFill>'
        else:
            fill_xml = "<a:noFill/>"
        if line_hex:
            lw = int(line_pt * 12700)
            line_xml = f'<a:ln w="{lw}"><a:solidFill><a:srgbClr val="{line_hex}"/></a:solidFill></a:ln>'
        else:
            line_xml = "<a:ln><a:noFill/></a:ln>"

        li, ti, ri, bi = (int(v * PX) for v in pad_px)
        p_xml_list: list[str] = []
        for para in paragraphs or [{"text": ""}]:
            txt = para.get("text", "")
            sz = int(round(para.get("pt", 14) * 100))
            bold = ' b="1"' if para.get("bold") else ' b="0"'
            color = para.get("color", THEME_HEX["textPrimary"])
            align = para.get("align", "l")
            mono = para.get("mono", False)
            latin = "Cascadia Code" if mono else "Segoe UI"
            ea = latin if mono else self.ea_font
            spc_after = int(round(para.get("space_after", 4) * 100))
            lines = str(txt).split("\n")
            runs = []
            for li_idx, line_str in enumerate(lines):
                if li_idx > 0:
                    runs.append(
                        f'<a:br><a:rPr lang="{self.lang_tag}" sz="{sz}"{bold}/></a:br>'
                    )
                runs.append(
                    f'<a:r><a:rPr lang="{self.lang_tag}" sz="{sz}"{bold} dirty="0">'
                    f'<a:solidFill><a:srgbClr val="{color}"/></a:solidFill>'
                    f'<a:latin typeface="{latin}"/><a:ea typeface="{ea}"/><a:cs typeface="{latin}"/>'
                    f"</a:rPr><a:t>{xesc(line_str)}</a:t></a:r>"
                )
            p_xml_list.append(
                f'<a:p><a:pPr algn="{align}"><a:spcAft><a:spcPts val="{spc_after}"/></a:spcAft></a:pPr>'
                f'{"".join(runs)}'
                f'<a:endParaRPr lang="{self.lang_tag}" sz="{sz}"/></a:p>'
            )

        self.elements.append(
            f'<p:sp><p:nvSpPr><p:cNvPr id="{sid}" name="Text {sid}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>'
            f'<p:spPr><a:xfrm><a:off x="{x}" y="{y}"/><a:ext cx="{w}" cy="{h}"/></a:xfrm>'
            f'<a:prstGeom prst="{geom}">{av}</a:prstGeom>{fill_xml}{line_xml}</p:spPr>'
            f'<p:txBody><a:bodyPr wrap="square" lIns="{li}" tIns="{ti}" rIns="{ri}" bIns="{bi}" anchor="{valign}"/>'
            f'<a:lstStyle/>{"".join(p_xml_list)}</p:txBody></p:sp>'
        )

    def add_picture(
        self,
        media_name: str,
        img_w: int,
        img_h: int,
        box_x_px: float,
        box_y_px: float,
        box_w_px: float,
        box_h_px: float,
        stretch: bool = False,
    ) -> None:
        sid = self._alloc_id()
        rid = f"rId{len(self.pic_rels) + 3}"
        self.pic_rels.append((rid, media_name))
        bx, by, bw, bh = int(box_x_px * PX), int(box_y_px * PX), int(box_w_px * PX), int(box_h_px * PX)
        if stretch:
            x, y, w, h = bx, by, bw, bh
        else:
            x, y, w, h = fit_box(img_w, img_h, bx, by, bw, bh)
        self.elements.append(
            f'<p:pic><p:nvPicPr><p:cNvPr id="{sid}" name="Picture {sid}"/>'
            '<p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr>'
            f'<p:blipFill><a:blip r:embed="{rid}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>'
            f'<p:spPr><a:xfrm><a:off x="{x}" y="{y}"/><a:ext cx="{w}" cy="{h}"/></a:xfrm>'
            '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>'
        )


def draw_visual(
    canvas: SlideCanvas,
    visual: dict,
    lang: str,
    bx: float,
    by: float,
    bw: float,
    bh: float,
) -> None:
    kind = visual.get("kind", "grid")

    if kind == "flow":
        steps = visual.get("steps", [])
        n = max(1, len(steps))
        gap = 28.0
        card_w = (bw - gap * (n - 1)) / n
        for idx, st in enumerate(steps):
            accent = st.get("accent") or ("cyan" if st.get("highlight") else "cobalt")
            fg, bg, bd = ACCENT_BG.get(accent, ACCENT_BG["cobalt"])
            cx = bx + idx * (card_w + gap)
            canvas.add_rect(cx, by, card_w, bh, fill_hex=bg, line_hex=bd, line_pt=2.0 if st.get("highlight") else 1.25, radius=5500)
            canvas.add_textbox(
                cx,
                by + 12,
                card_w,
                bh - 24,
                [
                    {"text": st.get("num", f"{idx + 1:02d}"), "pt": 15, "bold": True, "color": fg, "mono": True, "space_after": 6},
                    {"text": pick(st, "label", lang), "pt": 13.5, "bold": True, "color": THEME_HEX["textPrimary"], "space_after": 6},
                    {"text": pick(st, "desc", lang), "pt": 10.5, "color": THEME_HEX["textSecondary"]},
                ],
                pad_px=(14, 10, 14, 10),
            )
            if idx < n - 1:
                canvas.add_textbox(
                    cx + card_w,
                    by + bh / 2 - 22,
                    gap,
                    44,
                    [{"text": ">", "pt": 16, "bold": True, "color": THEME_HEX["cyan"], "align": "ctr", "mono": True}],
                    valign="ctr",
                    pad_px=(0, 0, 0, 0),
                )

    elif kind == "compare":
        columns = visual.get("columns", [])[:2]
        footer = pick(visual, "footer", lang)
        footer_h = 68.0 if footer else 0.0
        col_h = bh - (footer_h + 18.0 if footer else 0.0)
        col_w = (bw - 28.0) / 2.0
        for idx, col in enumerate(columns):
            fg, bg, bd = ACCENT_BG.get(col.get("accent", "cyan"), ACCENT_BG["cyan"])
            cx = bx + idx * (col_w + 28.0)
            canvas.add_rect(cx, by, col_w, col_h, fill_hex=bg, line_hex=bd, line_pt=1.75, radius=4500)
            paras: list[dict] = [
                {"text": pick(col, "tag", lang), "pt": 10, "bold": True, "color": fg, "mono": True, "space_after": 6},
                {"text": pick(col, "title", lang), "pt": 16, "bold": True, "color": THEME_HEX["textPrimary"], "space_after": 10},
            ]
            for pt_text in pick(col, "points", lang, []) or []:
                paras.append({"text": f"•  {pt_text}", "pt": 12, "color": THEME_HEX["textSecondary"], "space_after": 6})
            canvas.add_textbox(cx, by + 10, col_w, col_h - 20, paras, pad_px=(22, 14, 22, 12))
        if footer:
            canvas.add_textbox(
                bx,
                by + col_h + 18.0,
                bw,
                footer_h,
                [{"text": footer, "pt": 12, "bold": True, "color": THEME_HEX["cyan"], "align": "ctr"}],
                fill_hex=THEME_HEX["bgCard"],
                line_hex="38BDF8",
                line_pt=1.0,
                radius=4000,
                valign="ctr",
            )

    elif kind == "grid":
        cards = visual.get("cards", [])
        cols = 2 if len(cards) <= 4 else 3
        rows = max(1, (len(cards) + cols - 1) // cols)
        gx, gy = 22.0, 22.0
        cw = (bw - gx * (cols - 1)) / cols
        ch = (bh - gy * (rows - 1)) / rows
        for idx, card in enumerate(cards):
            r, c = divmod(idx, cols)
            fg, bg, bd = ACCENT_BG.get(card.get("accent", "cyan"), ACCENT_BG["cyan"])
            cx = bx + c * (cw + gx)
            cy = by + r * (ch + gy)
            canvas.add_rect(cx, cy, cw, ch, fill_hex=bg, line_hex=bd, line_pt=1.5, radius=4500)
            paras: list[dict] = []
            tag = pick(card, "tag", lang)
            if tag:
                paras.append({"text": tag, "pt": 10, "bold": True, "color": fg, "mono": True, "space_after": 4})
            paras.append({"text": pick(card, "title", lang), "pt": 15, "bold": True, "color": THEME_HEX["textPrimary"], "space_after": 6})
            paras.append({"text": pick(card, "desc", lang), "pt": 11.5, "color": THEME_HEX["textSecondary"]})
            canvas.add_textbox(cx, cy + 8, cw, ch - 16, paras, pad_px=(20, 12, 20, 12))

    elif kind == "metrics":
        stats = visual.get("stats", [])
        n = max(1, len(stats))
        note = pick(visual, "note", lang)
        note_h = 68.0 if note else 0.0
        card_h = bh - (note_h + 20.0 if note else 0.0)
        gap = 24.0
        cw = (bw - gap * (n - 1)) / n
        for idx, st in enumerate(stats):
            fg, bg, bd = ACCENT_BG.get(st.get("accent", "cyan"), ACCENT_BG["cyan"])
            cx = bx + idx * (cw + gap)
            canvas.add_rect(cx, by, cw, card_h, fill_hex=bg, line_hex=bd, line_pt=1.75, radius=5000)
            canvas.add_textbox(
                cx,
                by + 16,
                cw,
                card_h - 32,
                [
                    {"text": pick(st, "value", lang), "pt": 26, "bold": True, "color": fg, "align": "ctr", "space_after": 8},
                    {"text": pick(st, "label", lang), "pt": 12, "color": THEME_HEX["textSecondary"], "align": "ctr"},
                ],
                valign="ctr",
                pad_px=(16, 12, 16, 12),
            )
        if note:
            canvas.add_textbox(
                bx,
                by + card_h + 20.0,
                bw,
                note_h,
                [{"text": note, "pt": 12, "bold": True, "color": THEME_HEX["cyan"], "align": "ctr"}],
                fill_hex=THEME_HEX["bgCard"],
                line_hex="38BDF8",
                line_pt=1.0,
                radius=4000,
                valign="ctr",
            )

    elif kind == "architecture":
        hub = visual.get("hub", {})
        h_fg, h_bg, h_bd = ACCENT_BG.get(hub.get("accent", "cyan"), ACCENT_BG["cyan"])
        hub_w = bw * 0.68
        hub_x = bx + (bw - hub_w) / 2.0
        hub_h = 148.0
        canvas.add_rect(hub_x, by, hub_w, hub_h, fill_hex=h_bg, line_hex=h_bd, line_pt=2.0, radius=5000)
        canvas.add_textbox(
            hub_x,
            by + 8,
            hub_w,
            hub_h - 16,
            [
                {"text": "SSOT HUB", "pt": 9.5, "bold": True, "color": h_fg, "align": "ctr", "mono": True, "space_after": 4},
                {"text": pick(hub, "title", lang), "pt": 17, "bold": True, "color": THEME_HEX["textPrimary"], "align": "ctr", "space_after": 4},
                {"text": pick(hub, "sub", lang), "pt": 11.5, "color": THEME_HEX["textSecondary"], "align": "ctr"},
            ],
            valign="ctr",
        )
        # Connector bar
        canvas.add_rect(bx + bw * 0.16, by + hub_h + 18, bw * 0.68, 2.5, fill_hex=THEME_HEX["cyan"])
        nodes = visual.get("nodes", [])
        n = max(1, len(nodes))
        gap = 18.0
        nw = (bw - gap * (n - 1)) / n
        ny = by + hub_h + 38.0
        nh = bh - hub_h - 38.0
        for idx, nd in enumerate(nodes):
            fg, bg, bd = ACCENT_BG.get(nd.get("accent", "cobalt"), ACCENT_BG["cobalt"])
            nx = bx + idx * (nw + gap)
            canvas.add_rect(nx, ny, nw, nh, fill_hex=bg, line_hex=bd, line_pt=1.5, radius=4500)
            canvas.add_textbox(
                nx,
                ny + 10,
                nw,
                nh - 20,
                [
                    {"text": pick(nd, "title", lang), "pt": 13, "bold": True, "color": fg, "space_after": 6},
                    {"text": pick(nd, "desc", lang), "pt": 11, "color": THEME_HEX["textSecondary"]},
                ],
                pad_px=(14, 10, 14, 10),
            )


def render_pptx_slide(
    sl: dict,
    idx: int,
    total: int,
    deck: dict,
    lang: str,
    media_registry: dict[str, tuple[str, int, int]],
) -> SlideCanvas:
    canvas = SlideCanvas(lang)
    meta = deck.get("meta", {})
    layout = sl.get("layout", "hybrid")
    kicker = str(pick(sl, "kicker", lang))
    title = str(pick(sl, "title", lang))
    subtitle = str(pick(sl, "subtitle", lang))
    bullets = pick(sl, "bullets", lang, []) or []
    badge = str(pick(sl, "badge", lang))
    img_rel = sl.get("image")
    backdrop_rel = sl.get("backdrop_image")
    img_cap = str(pick(sl, "image_caption", lang))
    visual = sl.get("visual")
    logo_rel = meta.get("logo_path")

    # Contextual full-bleed backdrop image with dark readability scrim (underneath foreground)
    if layout != "cover" and backdrop_rel and backdrop_rel in media_registry:
        m_name, iw, ih = media_registry[backdrop_rel]
        canvas.add_picture(m_name, iw, ih, 0, 0, 1920, 1080, stretch=True)
        canvas.add_rect(0, 0, 1920, 1080, fill_hex="0B1020", fill_alpha=80000)

    # Top progress bar
    canvas.add_rect(0, 0, 1920, 5, fill_hex="1E293B")
    prog_w = max(16.0, 1920.0 * (idx + 1) / max(1, total))
    canvas.add_rect(0, 0, prog_w, 5, fill_hex=THEME_HEX["cyan"])

    if layout == "cover":
        if img_rel and img_rel in media_registry:
            m_name, iw, ih = media_registry[img_rel]
            canvas.add_picture(m_name, iw, ih, 0, 0, 1920, 1080, stretch=True)
            canvas.add_rect(0, 0, 1920, 1080, fill_hex="0B1020", fill_alpha=74000)
        if logo_rel and logo_rel in media_registry:
            m_name, iw, ih = media_registry[logo_rel]
            canvas.add_picture(m_name, iw, ih, 1580, 52, 244, 66)
        if kicker:
            canvas.add_textbox(
                96,
                60,
                720,
                48,
                [{"text": kicker, "pt": 11, "bold": True, "color": THEME_HEX["cyan"], "mono": True}],
                fill_hex="083344",
                line_hex=THEME_HEX["cyan"],
                line_pt=1.0,
                radius=40000,
                valign="ctr",
                pad_px=(18, 4, 18, 4),
            )
        canvas.add_textbox(
            96,
            260,
            1380,
            300,
            [
                {"text": title, "pt": 32, "bold": True, "color": THEME_HEX["textPrimary"], "space_after": 14},
                {"text": subtitle, "pt": 16, "color": THEME_HEX["textSecondary"]},
            ],
        )
        if badge:
            canvas.add_textbox(
                96,
                610,
                760,
                62,
                [{"text": badge, "pt": 12.5, "bold": True, "color": THEME_HEX["cyan"], "mono": True}],
                fill_hex="0F172A",
                line_hex=THEME_HEX["cyan"],
                line_pt=1.25,
                radius=8000,
                valign="ctr",
                pad_px=(20, 6, 20, 6),
            )
        author = str(pick(meta, "author", lang))
        date_str = str(meta.get("date", ""))
        canvas.add_textbox(
            96,
            950,
            900,
            48,
            [{"text": f"{author}   ·   {date_str}", "pt": 12, "color": THEME_HEX["textMuted"], "mono": True}],
        )
        return canvas

    if layout == "closing":
        if logo_rel and logo_rel in media_registry:
            m_name, iw, ih = media_registry[logo_rel]
            canvas.add_picture(m_name, iw, ih, 740, 180, 440, 120)
        canvas.add_textbox(
            180,
            340,
            1560,
            235,
            [
                {"text": title, "pt": 28, "bold": True, "color": THEME_HEX["textPrimary"], "align": "ctr", "space_after": 14},
                {"text": subtitle, "pt": 15, "color": THEME_HEX["textSecondary"], "align": "ctr"},
            ],
        )
        if badge:
            canvas.add_textbox(
                420,
                585,
                1080,
                56,
                [{"text": badge, "pt": 12, "bold": True, "color": THEME_HEX["cyan"], "align": "ctr", "mono": True}],
                fill_hex="083344",
                line_hex=THEME_HEX["cyan"],
                line_pt=1.25,
                radius=40000,
                valign="ctr",
            )
        web = str(meta.get("website", ""))
        contact = str(meta.get("contact", ""))
        chip_y = 685 if badge else 665
        if web:
            canvas.add_textbox(
                430,
                chip_y,
                490,
                104,
                [
                    {"text": "Website" if lang == "en" else "官方網站", "pt": 9.5, "bold": True, "color": THEME_HEX["cyan"], "align": "ctr", "mono": True, "space_after": 4},
                    {"text": web, "pt": 12.5, "color": THEME_HEX["textPrimary"], "align": "ctr", "mono": True},
                ],
                fill_hex=THEME_HEX["bgCard"],
                line_hex=THEME_HEX["cyan"],
                line_pt=1.25,
                radius=6000,
                valign="ctr",
            )
        if contact:
            canvas.add_textbox(
                990,
                chip_y,
                500,
                104,
                [
                    {"text": "Contact" if lang == "en" else "聯絡信箱", "pt": 9.5, "bold": True, "color": THEME_HEX["cyan"], "align": "ctr", "mono": True, "space_after": 4},
                    {"text": contact, "pt": 12.5, "color": THEME_HEX["textPrimary"], "align": "ctr", "mono": True},
                ],
                fill_hex=THEME_HEX["bgCard"],
                line_hex=THEME_HEX["cyan"],
                line_pt=1.25,
                radius=6000,
                valign="ctr",
            )
        canvas.add_textbox(
            1680,
            1012,
            168,
            40,
            [{"text": f"{idx + 1:02d} / {total:02d}", "pt": 11, "bold": True, "color": THEME_HEX["textMuted"], "align": "r", "mono": True}],
        )
        return canvas

    # Standard header chrome
    if kicker:
        canvas.add_textbox(
            72,
            38,
            1280,
            46,
            [{"text": kicker, "pt": 10.5, "bold": True, "color": THEME_HEX["cyan"], "mono": True}],
            fill_hex="083344",
            line_hex="22D3EE",
            line_pt=1.0,
            radius=40000,
            valign="ctr",
            pad_px=(18, 4, 18, 4),
        )
    if logo_rel and logo_rel in media_registry:
        m_name, iw, ih = media_registry[logo_rel]
        canvas.add_picture(m_name, iw, ih, 1660, 38, 188, 50)

    canvas.add_textbox(
        1680,
        1014,
        168,
        38,
        [{"text": f"{idx + 1:02d} / {total:02d}", "pt": 11, "bold": True, "color": THEME_HEX["textMuted"], "align": "r", "mono": True}],
    )

    if layout == "section":
        cnum = sl.get("chapter_num")
        num_str = f"{int(cnum):02d}" if cnum is not None else "—"
        alt_title = str(sl.get("title_en", "")) if lang == "zh" else ""
        canvas.add_textbox(
            140,
            230,
            400,
            180,
            [{"text": num_str, "pt": 76, "bold": True, "color": "1E4E68", "mono": True}],
        )
        paras = [{"text": title, "pt": 32, "bold": True, "color": THEME_HEX["textPrimary"], "space_after": 12}]
        if alt_title and alt_title != title:
            paras.append({"text": alt_title, "pt": 17, "bold": True, "color": THEME_HEX["cyan"], "space_after": 10})
        if subtitle:
            paras.append({"text": subtitle, "pt": 14, "color": THEME_HEX["textSecondary"]})
        canvas.add_textbox(140, 415, 1600, 360, paras)
        return canvas

    if layout == "agenda":
        canvas.add_textbox(
            72,
            135,
            800,
            230,
            [
                {"text": title, "pt": 25, "bold": True, "color": THEME_HEX["textPrimary"], "space_after": 10},
                {"text": subtitle, "pt": 13, "color": THEME_HEX["textSecondary"]},
            ],
        )
        by = 385.0
        for b in bullets[:4]:
            canvas.add_rect(72, by, 6, 62, fill_hex=THEME_HEX["cyan"])
            canvas.add_textbox(
                88,
                by,
                770,
                74,
                [{"text": b, "pt": 12.5, "color": THEME_HEX["textPrimary"]}],
                fill_hex=THEME_HEX["bgCard"],
                line_hex="334155",
                line_pt=1.0,
                radius=4000,
                valign="ctr",
            )
            by += 94.0

        chapters = deck.get("chapters", [])
        cy = 135.0
        row_h = min(104.0, (855.0 - 16.0 * max(0, len(chapters) - 1)) / max(1, len(chapters)))
        for ch in chapters:
            cnum = ch["chapter_num"]
            ctitle = str(pick(ch, "title", lang))
            canvas.add_rect(920, cy, 928, row_h, fill_hex=THEME_HEX["bgCard"], line_hex="22D3EE", line_pt=1.0, radius=4500)
            canvas.add_textbox(
                936,
                cy + 6,
                84,
                row_h - 12,
                [{"text": f"{cnum:02d}", "pt": 15, "bold": True, "color": THEME_HEX["cyan"], "mono": True}],
                valign="ctr",
            )
            canvas.add_textbox(
                1024,
                cy + 6,
                804,
                row_h - 12,
                [{"text": ctitle, "pt": 13.5, "bold": True, "color": THEME_HEX["textPrimary"]}],
                valign="ctr",
            )
            cy += row_h + 15.0
        return canvas

    if layout in {"hybrid", "ai_illustration"}:
        # Left column: title, subtitle, bullets, badge
        title_h = 195 if subtitle else 135
        t_paras = [{"text": title, "pt": 23, "bold": True, "color": THEME_HEX["textPrimary"], "space_after": 8}]
        if subtitle:
            t_paras.append({"text": subtitle, "pt": 12.5, "color": THEME_HEX["textSecondary"]})
        canvas.add_textbox(72, 122, 830, title_h, t_paras)

        by = 122 + title_h + 16
        for b in bullets[:4]:
            bh_item = 108 if len(bullets) <= 3 else 88
            canvas.add_rect(72, by + 10, 6, bh_item - 20, fill_hex=THEME_HEX["cyan"])
            canvas.add_textbox(
                88,
                by,
                805,
                bh_item,
                [{"text": b, "pt": 13, "color": THEME_HEX["textPrimary"]}],
                fill_hex=THEME_HEX["bgCard"],
                line_hex="334155",
                line_pt=1.0,
                radius=4500,
                valign="ctr",
            )
            by += bh_item + 18

        if badge:
            canvas.add_textbox(
                72,
                min(by + 6, 900),
                820,
                68,
                [{"text": badge, "pt": 12, "bold": True, "color": THEME_HEX["cyan"]}],
                fill_hex="083344",
                line_hex=THEME_HEX["cyan"],
                line_pt=1.25,
                radius=5000,
                valign="ctr",
            )

        # Right column: image and/or visual
        if visual and img_rel and img_rel in media_registry:
            m_name, iw, ih = media_registry[img_rel]
            canvas.add_rect(942, 128, 906, 360, fill_hex="070B17", line_hex="38BDF8", line_pt=1.25, radius=5000)
            canvas.add_picture(m_name, iw, ih, 950, 136, 890, 344)
            draw_visual(canvas, visual, lang, 942, 508, 906, 470)
        elif img_rel and img_rel in media_registry:
            m_name, iw, ih = media_registry[img_rel]
            box_h = 740 if img_cap else 810
            canvas.add_rect(942, 145, 906, box_h, fill_hex="070B17", line_hex="38BDF8", line_pt=1.25, radius=5000)
            canvas.add_picture(m_name, iw, ih, 954, 157, 882, box_h - 24)
            if img_cap:
                canvas.add_textbox(
                    942,
                    145 + box_h + 12,
                    906,
                    58,
                    [{"text": img_cap, "pt": 11, "color": THEME_HEX["textSecondary"]}],
                    fill_hex=THEME_HEX["bgCard"],
                    line_hex="334155",
                    line_pt=1.0,
                    radius=4000,
                    valign="ctr",
                )
        elif visual:
            fb = visual.get(f"fallback_image_{lang}") or visual.get("fallback_image")
            if fb and fb in media_registry:
                m_name, iw, ih = media_registry[fb]
                canvas.add_rect(942, 138, 906, 840, fill_hex="070B17", line_hex="38BDF8", line_pt=1.5, radius=5000)
                canvas.add_picture(m_name, iw, ih, 950, 146, 890, 824)
            else:
                draw_visual(canvas, visual, lang, 942, 138, 906, 840)
        return canvas

    # Diagram layout
    top_h = 155 if subtitle else 105
    t_paras = [{"text": title, "pt": 24, "bold": True, "color": THEME_HEX["textPrimary"], "space_after": 6}]
    if subtitle:
        t_paras.append({"text": subtitle, "pt": 13, "color": THEME_HEX["textSecondary"]})
    canvas.add_textbox(72, 114, 1776, top_h, t_paras)

    vy = 114 + top_h + 12
    vh = 985 - vy - (76 if badge else 0)
    if visual and bullets:
        by = vy
        for b in bullets[:4]:
            bh_item = 110 if len(bullets) <= 3 else 92
            canvas.add_rect(72, by + 10, 6, bh_item - 20, fill_hex=THEME_HEX["cyan"])
            canvas.add_textbox(
                88,
                by,
                530,
                bh_item,
                [{"text": b, "pt": 12, "color": THEME_HEX["textPrimary"]}],
                fill_hex=THEME_HEX["bgCard"],
                line_hex="334155",
                line_pt=1.0,
                radius=4500,
                valign="ctr",
            )
            by += bh_item + 16
        draw_visual(canvas, visual, lang, 652, vy, 1196, vh)
    elif visual:
        fb = visual.get(f"fallback_image_{lang}") or visual.get("fallback_image")
        if fb and fb in media_registry:
            m_name, iw, ih = media_registry[fb]
            canvas.add_picture(m_name, iw, ih, 72, vy, 1776, vh)
        else:
            draw_visual(canvas, visual, lang, 72, vy, 1776, vh)
    else:
        by = vy
        for b in bullets[:4]:
            canvas.add_rect(72, by + 12, 6, 86, fill_hex=THEME_HEX["cyan"])
            canvas.add_textbox(
                92,
                by,
                1756,
                110,
                [{"text": b, "pt": 14, "color": THEME_HEX["textPrimary"]}],
                fill_hex=THEME_HEX["bgCard"],
                line_hex="334155",
                line_pt=1.0,
                radius=4500,
                valign="ctr",
            )
            by += 130
    if badge:
        canvas.add_textbox(
            72,
            920,
            1776,
            64,
            [{"text": badge, "pt": 12, "bold": True, "color": THEME_HEX["cyan"]}],
            fill_hex="083344",
            line_hex=THEME_HEX["cyan"],
            line_pt=1.25,
            radius=5000,
            valign="ctr",
        )
    return canvas


def build_slide_xml(canvas: SlideCanvas) -> str:
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
        'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">'
        "<p:cSld>"
        '<p:bg><p:bgPr><a:solidFill><a:srgbClr val="0B1020"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>'
        "<p:spTree>"
        '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>'
        '<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>'
        f'{"".join(canvas.elements)}'
        "</p:spTree></p:cSld>"
        '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>'
        "</p:sld>"
    )


def build_slide_rels_xml(slide_num: int, pic_rels: list[tuple[str, str]]) -> str:
    extra = "".join(
        f'<Relationship Id="{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/{mname}"/>'
        for rid, mname in pic_rels
    )
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>'
        f'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide" Target="../notesSlides/notesSlide{slide_num}.xml"/>'
        f"{extra}</Relationships>"
    )


def build_notes_xml(notes_text: str, lang: str) -> str:
    lang_tag = "zh-TW" if lang == "zh" else "en-US"
    ea_font = "Noto Sans TC" if lang == "zh" else "Segoe UI"
    raw_lines = [ln for ln in (notes_text or "").splitlines()] or [""]
    paras = []
    for ln in raw_lines:
        if ln:
            paras.append(
                f'<a:p><a:r><a:rPr lang="{lang_tag}" sz="1200" dirty="0">'
                f'<a:latin typeface="Segoe UI"/><a:ea typeface="{ea_font}"/></a:rPr>'
                f"<a:t>{xesc(ln)}</a:t></a:r><a:endParaRPr lang=\"{lang_tag}\" sz=\"1200\"/></a:p>"
            )
        else:
            paras.append(f'<a:p><a:endParaRPr lang="{lang_tag}" sz="1200"/></a:p>')
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<p:notes xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
        'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">'
        "<p:cSld><p:spTree>"
        '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>'
        '<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>'
        '<p:sp><p:nvSpPr><p:cNvPr id="2" name="Slide Image Placeholder 1"/><p:cNvSpPr><a:spLocks noGrp="1" noRot="1" noChangeAspect="1"/></p:cNvSpPr>'
        '<p:nvPr><p:ph type="sldImg"/></p:nvPr></p:nvSpPr>'
        '<p:spPr><a:xfrm><a:off x="381000" y="685800"/><a:ext cx="6096000" cy="3429000"/></a:xfrm></p:spPr></p:sp>'
        '<p:sp><p:nvSpPr><p:cNvPr id="3" name="Notes Placeholder 2"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr>'
        '<p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr>'
        '<p:spPr><a:xfrm><a:off x="685800" y="4343400"/><a:ext cx="5486400" cy="4114800"/></a:xfrm></p:spPr>'
        f'<p:txBody><a:bodyPr/><a:lstStyle/>{"".join(paras)}</p:txBody></p:sp>'
        '<p:sp><p:nvSpPr><p:cNvPr id="4" name="Slide Number Placeholder 3"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr>'
        '<p:nvPr><p:ph type="sldNum" sz="quarter" idx="5"/></p:nvPr></p:nvSpPr>'
        '<p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:fld id="{A1B2C3D4-1111-2222-3333-444455556666}" type="slidenum">'
        f'<a:rPr lang="{lang_tag}"/><a:t>1</a:t></a:fld><a:endParaRPr lang="{lang_tag}"/></a:p></p:txBody></p:sp>'
        "</p:spTree></p:cSld>"
        '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>'
        "</p:notes>"
    )


def build_notes_rels_xml(slide_num: int) -> str:
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesMaster" Target="../notesMasters/notesMaster1.xml"/>'
        f'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="../slides/slide{slide_num}.xml"/>'
        "</Relationships>"
    )


THEME_XML = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="DarkTech">
  <a:themeElements>
    <a:clrScheme name="DarkTech">
      <a:dk1><a:srgbClr val="0B1020"/></a:dk1>
      <a:lt1><a:srgbClr val="F8FAFC"/></a:lt1>
      <a:dk2><a:srgbClr val="0F172A"/></a:dk2>
      <a:lt2><a:srgbClr val="CBD5E1"/></a:lt2>
      <a:accent1><a:srgbClr val="22D3EE"/></a:accent1>
      <a:accent2><a:srgbClr val="3B82F6"/></a:accent2>
      <a:accent3><a:srgbClr val="10B981"/></a:accent3>
      <a:accent4><a:srgbClr val="F59E0B"/></a:accent4>
      <a:accent5><a:srgbClr val="818CF8"/></a:accent5>
      <a:accent6><a:srgbClr val="F87171"/></a:accent6>
      <a:hlink><a:srgbClr val="22D3EE"/></a:hlink>
      <a:folHlink><a:srgbClr val="818CF8"/></a:folHlink>
    </a:clrScheme>
    <a:fontScheme name="DarkTech">
      <a:majorFont><a:latin typeface="Segoe UI"/><a:ea typeface="Noto Sans TC"/><a:cs typeface="Segoe UI"/></a:majorFont>
      <a:minorFont><a:latin typeface="Segoe UI"/><a:ea typeface="Noto Sans TC"/><a:cs typeface="Segoe UI"/></a:minorFont>
    </a:fontScheme>
    <a:fmtScheme name="Office">
      <a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst>
      <a:lnStyleLst><a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="19050"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="25400"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst>
      <a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst>
      <a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst>
    </a:fmtScheme>
  </a:themeElements>
</a:theme>"""

SLIDE_MASTER_XML = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:bg><p:bgPr><a:solidFill><a:srgbClr val="0B1020"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
    </p:spTree>
  </p:cSld>
  <p:clrMap bg1="dk1" tx1="lt1" bg2="dk2" tx2="lt2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>
  <p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst>
</p:sldMaster>"""

SLIDE_MASTER_RELS = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/>
</Relationships>"""

SLIDE_LAYOUT_XML = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank" preserve="1">
  <p:cSld name="Blank">
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
    </p:spTree>
  </p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sldLayout>"""

SLIDE_LAYOUT_RELS = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/>
</Relationships>"""

NOTES_MASTER_XML = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:notesMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
    </p:spTree>
  </p:cSld>
  <p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>
</p:notesMaster>"""

NOTES_MASTER_RELS = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/>
</Relationships>"""

PRES_PROPS_XML = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presProps xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"/>"""

VIEW_PROPS_XML = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:viewProps xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:normalViewPr><p:restoredLeft sz="15620"/><p:restoredTop sz="94660"/></p:normalViewPr>
  <p:slideViewPr><p:cSldViewPr><p:cViewPr varScale="1"><p:scale><a:sx n="100" d="100"/><a:sy n="100" d="100"/></p:scale><p:origin x="0" y="0"/></p:cViewPr></p:cSldViewPr></p:slideViewPr>
</p:viewProps>"""

TABLE_STYLES_XML = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<a:tblStyleLst xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" def="{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}"/>"""

ROOT_RELS = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>"""


def build_pptx(deck: dict, lang: str, out_path: Path, root: Path) -> None:
    meta = deck.get("meta", {})
    slides = deck.get("slides", [])
    total = len(slides)

    # Deduplicate and register all images referenced across the deck
    image_rels: list[str] = []
    for p in [meta.get("logo_path"), meta.get("cover_image")]:
        if p:
            image_rels.append(p)
    for sl in slides:
        if sl.get("image"):
            image_rels.append(sl["image"])
        if sl.get("backdrop_image"):
            image_rels.append(sl["backdrop_image"])
        vis = sl.get("visual") or {}
        fb = vis.get(f"fallback_image_{lang}") or vis.get("fallback_image")
        if fb:
            image_rels.append(fb)

    media_registry: dict[str, tuple[str, int, int]] = {}
    media_bytes: dict[str, bytes] = {}
    media_exts: set[str] = set()
    for idx, rel in enumerate(dict.fromkeys(image_rels), start=1):
        full = root / rel
        if not full.is_file():
            raise FileNotFoundError(f"Referenced image not found: {rel} (resolved {full})")
        iw, ih, ext = read_image_size(full)
        m_name = f"image{idx}.{ext}"
        media_registry[rel] = (m_name, iw, ih)
        media_bytes[m_name] = full.read_bytes()
        media_exts.add(ext)

    now_iso = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    title = str(pick(meta, "title", lang, "Presentation"))
    author = str(pick(meta, "author", lang, "Arvinsa"))

    core_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
        'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" '
        'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'
        f"<dc:title>{xesc(title)}</dc:title>"
        f"<dc:creator>{xesc(author)}</dc:creator>"
        f'<dcterms:created xsi:type="dcterms:W3CDTF">{now_iso}</dcterms:created>'
        f'<dcterms:modified xsi:type="dcterms:W3CDTF">{now_iso}</dcterms:modified>'
        "</cp:coreProperties>"
    )

    app_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">'
        "<Application>Presentation Deck Skill</Application>"
        f"<Slides>{total}</Slides>"
        "</Properties>"
    )

    sld_ids = []
    pres_rels = [
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>',
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesMaster" Target="notesMasters/notesMaster1.xml"/>',
        '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/presProps" Target="presProps.xml"/>',
        '<Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/viewProps" Target="viewProps.xml"/>',
        '<Relationship Id="rId5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml"/>',
        '<Relationship Id="rId6" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/tableStyles" Target="tableStyles.xml"/>',
    ]
    ct_overrides = [
        '<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>',
        '<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>',
        '<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>',
        '<Override PartName="/ppt/notesMasters/notesMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesMaster+xml"/>',
        '<Override PartName="/ppt/presProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presProps+xml"/>',
        '<Override PartName="/ppt/viewProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.viewProps+xml"/>',
        '<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>',
        '<Override PartName="/ppt/tableStyles.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.tableStyles+xml"/>',
        '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>',
        '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>',
    ]

    for i in range(1, total + 1):
        rid = f"rId{6 + i}"
        sld_ids.append(f'<p:sldId id="{255 + i}" r:id="{rid}"/>')
        pres_rels.append(
            f'<Relationship Id="{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide{i}.xml"/>'
        )
        ct_overrides.append(
            f'<Override PartName="/ppt/slides/slide{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>'
        )
        ct_overrides.append(
            f'<Override PartName="/ppt/notesSlides/notesSlide{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml"/>'
        )

    presentation_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
        'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" saveSubsetFonts="1">'
        '<p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>'
        '<p:notesMasterIdLst><p:notesMasterId r:id="rId2"/></p:notesMasterIdLst>'
        f'<p:sldIdLst>{"".join(sld_ids)}</p:sldIdLst>'
        f'<p:sldSz cx="{SLIDE_W}" cy="{SLIDE_H}"/>'
        '<p:notesSz cx="6858000" cy="9144000"/>'
        "</p:presentation>"
    )
    presentation_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        f'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">{"".join(pres_rels)}</Relationships>'
    )

    img_defaults = ""
    if "png" in media_exts:
        img_defaults += '<Default Extension="png" ContentType="image/png"/>'
    if "jpeg" in media_exts:
        img_defaults += '<Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="jpg" ContentType="image/jpeg"/>'
    content_types_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        '<Default Extension="xml" ContentType="application/xml"/>'
        f'{img_defaults}{"".join(ct_overrides)}</Types>'
    )

    out_path.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(out_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("[Content_Types].xml", content_types_xml)
        zf.writestr("_rels/.rels", ROOT_RELS)
        zf.writestr("docProps/core.xml", core_xml)
        zf.writestr("docProps/app.xml", app_xml)
        zf.writestr("ppt/presentation.xml", presentation_xml)
        zf.writestr("ppt/_rels/presentation.xml.rels", presentation_rels)
        zf.writestr("ppt/presProps.xml", PRES_PROPS_XML)
        zf.writestr("ppt/viewProps.xml", VIEW_PROPS_XML)
        zf.writestr("ppt/tableStyles.xml", TABLE_STYLES_XML)
        zf.writestr("ppt/theme/theme1.xml", THEME_XML)
        zf.writestr("ppt/slideMasters/slideMaster1.xml", SLIDE_MASTER_XML)
        zf.writestr("ppt/slideMasters/_rels/slideMaster1.xml.rels", SLIDE_MASTER_RELS)
        zf.writestr("ppt/slideLayouts/slideLayout1.xml", SLIDE_LAYOUT_XML)
        zf.writestr("ppt/slideLayouts/_rels/slideLayout1.xml.rels", SLIDE_LAYOUT_RELS)
        zf.writestr("ppt/notesMasters/notesMaster1.xml", NOTES_MASTER_XML)
        zf.writestr("ppt/notesMasters/_rels/notesMaster1.xml.rels", NOTES_MASTER_RELS)
        for m_name, raw in media_bytes.items():
            zf.writestr(f"ppt/media/{m_name}", raw)

        for idx, sl in enumerate(slides):
            snum = idx + 1
            canvas = render_pptx_slide(sl, idx, total, deck, lang, media_registry)
            zf.writestr(f"ppt/slides/slide{snum}.xml", build_slide_xml(canvas))
            zf.writestr(f"ppt/slides/_rels/slide{snum}.xml.rels", build_slide_rels_xml(snum, canvas.pic_rels))
            notes_txt = str(pick(sl, "notes", lang, ""))
            zf.writestr(f"ppt/notesSlides/notesSlide{snum}.xml", build_notes_xml(notes_txt, lang))
            zf.writestr(f"ppt/notesSlides/_rels/notesSlide{snum}.xml.rels", build_notes_rels_xml(snum))


def main() -> int:
    parser = argparse.ArgumentParser(description="Build native editable bilingual PPTX deck")
    parser.add_argument("--deck", required=True, help="Input slides.json path")
    parser.add_argument("--lang", choices=["zh", "en"], required=True, help="Target deck language")
    parser.add_argument("--output", required=True, help="Output .pptx file path")
    parser.add_argument("--root", default=".", help="Repository root directory")
    args = parser.parse_args()

    root = Path(args.root).resolve()
    deck_path = Path(args.deck)
    if not deck_path.is_absolute():
        deck_path = root / deck_path
    out_path = Path(args.output)
    if not out_path.is_absolute():
        out_path = root / out_path

    if not deck_path.is_file():
        print(f"ERROR: Deck file not found: {deck_path}", file=sys.stderr)
        return 1

    deck = json.loads(deck_path.read_text(encoding="utf-8"))
    sys.path.insert(0, str(Path(__file__).resolve().parents[4] / "scripts"))
    import qa_gate

    qa_gate.require_deck(deck_path, out_path, args.lang)  # stops when a check is missing
    build_pptx(deck, args.lang, out_path, root)
    size_kb = out_path.stat().st_size / 1024
    print(f"Built PPTX ({args.lang}): {out_path} ({size_kb:.1f} KB, {len(deck.get('slides', []))} slides)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
