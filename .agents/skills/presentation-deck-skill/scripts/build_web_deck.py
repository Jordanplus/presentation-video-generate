#!/usr/bin/env python3
"""Build a standalone interactive Plan C HTML5 presentation deck from slides.json."""

from __future__ import annotations

import argparse
import base64
import html
import json
import mimetypes
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import custom_visuals  # noqa: E402

ACCENT_COLORS = {
    "cyan": ("#22D3EE", "rgba(8, 51, 68, 0.55)", "rgba(34, 211, 238, 0.55)"),
    "cobalt": ("#3B82F6", "rgba(30, 58, 138, 0.45)", "rgba(59, 130, 246, 0.55)"),
    "indigo": ("#818CF8", "rgba(49, 46, 129, 0.45)", "rgba(129, 140, 248, 0.55)"),
    "emerald": ("#10B981", "rgba(6, 78, 59, 0.48)", "rgba(16, 185, 129, 0.55)"),
    "amber": ("#F59E0B", "rgba(120, 53, 15, 0.45)", "rgba(245, 158, 11, 0.55)"),
    "red": ("#F87171", "rgba(127, 29, 29, 0.42)", "rgba(248, 113, 113, 0.60)"),
    "slate": ("#94A3B8", "rgba(30, 41, 59, 0.65)", "rgba(148, 163, 184, 0.40)"),
}


def esc(text: object) -> str:
    return html.escape("" if text is None else str(text), quote=True)


def pick(obj: dict, key_base: str, lang: str, default: object = "") -> object:
    val = obj.get(f"{key_base}_{lang}")
    if val is not None and val != "":
        return val
    alt = "en" if lang == "zh" else "zh"
    val2 = obj.get(f"{key_base}_{alt}")
    if val2 is not None and val2 != "":
        return val2
    return obj.get(key_base, default)


def accent_tokens(name: str | None) -> tuple[str, str, str]:
    return ACCENT_COLORS.get((name or "cyan").lower(), ACCENT_COLORS["cyan"])


def collect_assets(deck: dict, root: Path, out_html: Path, embed: bool) -> tuple[dict[str, str], dict[str, str]]:
    """Collect image paths used by the deck and return (embedded_data_uris, relative_paths)."""
    meta = deck.get("meta", {})
    paths: list[str] = []
    for p in [meta.get("logo_path"), meta.get("cover_image")]:
        if p:
            paths.append(p)
    for sl in deck.get("slides", []):
        if sl.get("image"):
            paths.append(sl["image"])
        if sl.get("backdrop_image"):
            paths.append(sl["backdrop_image"])
        vis = sl.get("visual")
        if isinstance(vis, dict):
            for lk in ("steps", "cards"):
                for item in vis.get(lk, []) or []:
                    if isinstance(item, dict) and item.get("image"):
                        paths.append(item["image"])

    embedded: dict[str, str] = {}
    rel_map: dict[str, str] = {}
    for rel in dict.fromkeys(paths):
        full = root / rel
        if not full.is_file():
            raise FileNotFoundError(f"Referenced image not found: {rel} (resolved {full})")
        if embed:
            mime, _ = mimetypes.guess_type(str(full))
            mime = mime or "image/png"
            b64 = base64.b64encode(full.read_bytes()).decode("ascii")
            embedded[rel] = f"data:{mime};base64,{b64}"
        rel_map[rel] = Path(
            rel if out_html.parent == root else str(Path(full).relative_to(root))
        ).as_posix()
        try:
            rel_map[rel] = full.relative_to(out_html.parent).as_posix()
        except ValueError:
            # Compute relative path across directories using os.path.relpath
            import os

            rel_map[rel] = Path(os.path.relpath(full, out_html.parent)).as_posix()
    return embedded, rel_map


def collect_media_blobs(
    paths: list[str], root: Path, out_html: Path, embed: bool, default_mime: str, label: str
) -> tuple[dict[str, str], dict[str, str]]:
    """Collect media file data URIs (<= 8 MiB when embed=True) and relative fallback paths."""
    import os

    embedded: dict[str, str] = {}
    rel_map: dict[str, str] = {}
    for rel in dict.fromkeys(paths):
        full = root / rel
        if not full.is_file():
            raise FileNotFoundError(f"Referenced {label} not found: {rel} (resolved {full})")
        if embed and full.stat().st_size <= 8 * 1024 * 1024:
            mime, _ = mimetypes.guess_type(str(full))
            mime = mime or default_mime
            b64 = base64.b64encode(full.read_bytes()).decode("ascii")
            embedded[rel] = f"data:{mime};base64,{b64}"
        try:
            rel_map[rel] = full.relative_to(out_html.parent).as_posix()
        except ValueError:
            rel_map[rel] = Path(os.path.relpath(full, out_html.parent)).as_posix()
    return embedded, rel_map


def collect_videos(deck: dict, root: Path, out_html: Path, embed: bool) -> tuple[dict[str, str], dict[str, str]]:
    """Collect optional intro_video MP4 paths and return (embedded_data_uris, relative_paths)."""
    paths: list[str] = []
    for sl in deck.get("slides", []):
        rel = sl.get("intro_video")
        if not rel:
            continue
        if (root / rel).is_file():
            paths.append(rel)
        else:
            print(
                f"[WARN] Optional intro_video not found, falling back to static cover image: {rel}",
                file=sys.stderr,
            )
    return collect_media_blobs(paths, root, out_html, embed, "video/mp4", "intro_video")


def collect_audios(deck: dict, root: Path, out_html: Path, embed: bool) -> tuple[dict[str, str], dict[str, str]]:
    """Collect optional per-slide or per-card audio clip paths."""
    paths: list[str] = []
    for sl in deck.get("slides", []):
        if sl.get("audio"):
            paths.append(sl["audio"])
        vis = sl.get("visual") or {}
        if vis.get("audio"):
            paths.append(vis["audio"])
        for list_key in ("cards", "steps", "nodes"):
            for item in vis.get(list_key, []) or []:
                if item.get("audio"):
                    paths.append(item["audio"])
    return collect_media_blobs(paths, root, out_html, embed, "audio/mpeg", "audio")


def img_tag(rel: str, alt: str, cls: str, embed: bool, rel_map: dict[str, str], style: str = "") -> str:
    style_attr = f' style="{esc(style)}"' if style else ""
    if embed:
        return f'<img data-asset="{esc(rel)}" alt="{esc(alt)}" class="{esc(cls)}"{style_attr} />'
    return f'<img src="{esc(rel_map[rel])}" alt="{esc(alt)}" class="{esc(cls)}"{style_attr} />'


def render_msa2_prefetch_svg(lang: str, animated: bool = True) -> str:
    """Render an animated (or crisp static highlight) SVG of MSA2 2-Layer Lookahead + MFlashKV."""
    is_zh = lang == "zh"
    t = {
        "title": "提早兩層預抓時序 · 計算與 NVMe I/O 完全重疊" if is_zh else "2-Layer Lookahead Prefetch · Compute–I/O Overlap",
        "eyebrow": "MODEL–STORAGE CO-DESIGN",
        "step1": "STEP 1 · Layer n-2 Attn 輸出 Residual 特徵，即時旁路至 MSA2 索引分支" if is_zh else "STEP 1 · Layer n-2 Attn outputs Residual Stream to MSA2 Indexer",
        "step2": "STEP 2 · 計算 n-2 MoE ∥ MSA2 提前兩層向 NVMe SSD 發出目標 Block 讀取請求" if is_zh else "STEP 2 · Compute n-2 MoE || MSA2 issues 2-Layer Early NVMe Read",
        "step3": "STEP 3 · 計算 Layer n-1 ∥ MFlashKV 繞過瓶頸，非同步串流 KV 至 GPU HBM" if is_zh else "STEP 3 · Compute Layer n-1 || MFlashKV streams KV Blocks into GPU HBM",
        "step4": "STEP 4 · 進入 Layer n Attn → KV 已準時送達 HBM · 零停頓精準命中 ✓" if is_zh else "STEP 4 · Enter Layer n Attn -> KV Ready in HBM · Zero-Stall Hit ✓",
        "step_static": "兩條路線在 Layer n 會合：① 計算路線（藍）＋ ② 預抓路線（橘）→ 零停頓精準命中 ✓" if is_zh else "Both routes converge at Layer n: ① Compute (blue) + ② Prefetch (orange) → zero-stall exact hit ✓",
        "route_a": "① 計算路線" if is_zh else "① Compute route",
        "route_b": "② 預抓路線" if is_zh else "② Prefetch route",
        "hit": "★ 精準命中" if is_zh else "★ Exact Hit",
        "gpu_lane": "GPU COMPUTE PIPELINE (DECODE LAYER PROGRESSION)",
        "s1_t": "Layer n-2 Attn",
        "s1_s": "Attention 輸出" if is_zh else "Attention Output",
        "s2_t": "Layer n-2 MoE",
        "s2_s": "專家網路計算" if is_zh else "MoE FFN Compute",
        "s3_t": "Layer n-1",
        "s3_s": "Attn + MoE 計算" if is_zh else "Attn + MoE Compute",
        "s4_t": "Layer n Attn",
        "s4_s": "零停頓 · 精準命中 ✓" if is_zh else "Zero Stall · Exact Hit ✓",
        "tap_1": "跨層借用特徵" if is_zh else "Residual Tap",
        "tap_2": "Attn 後 · MoE 前" if is_zh else "Post-Attn / Pre-MoE",
        "idx_t": "MSA2 Trained Index Branch",
        "idx_s": "訓練期原生索引分支 · 非啟發式猜測" if is_zh else "Trained Native Indexer · Non-Heuristic",
        "ov_lbl": "計算 × I/O 重疊時段（隱藏微秒級 SSD 延遲）" if is_zh else "COMPUTE × I/O OVERLAP (HIDING µs SSD LATENCY)",
        "req_lbl": "提前兩層向 NVMe 發出讀取請求" if is_zh else "2-Layer Early Read Req",
        "io_lane": "ASYNC STORAGE & HBM STREAMING (MFLASHKV ENGINE)",
        "ssd_t": "NVMe SSD · KV Block Pool",
        "ssd_s": "只讀取精準目標 Block（零多餘搬運）" if is_zh else "Reads Exact Target Blocks Only",
        "mf_t": "MFlashKV（開源儲存引擎）" if is_zh else "MFlashKV (Open-Source Engine)",
        "mf_s1": "消除 PCIe 與檔案系統瓶頸" if is_zh else "Removes PCIe & Filesystem Bottlenecks",
        "mf_s2": "Decode 階段直接非同步串流" if is_zh else "Direct Async Streaming at Decode",
        "hbm_t": "GPU HBM · KV Ready",
        "hbm_s": "第 n 層 KV 準時就緒" if is_zh else "Layer n KV Ready in HBM",
        "jit_lbl": "Just-in-Time ✓",
        "cmp_l_tag": "傳統啟發式 PREFETCH（規則／統計猜測）" if is_zh else "TRADITIONAL HEURISTIC PREFETCH",
        "cmp_l_t": "靠經驗猜測 → 易猜錯污染快取" if is_zh else "Rule / Stat Guessing → Pollutes Cache",
        "cmp_l_1": "• 進入當層才算索引，或靠啟發規則猜下一批 Block" if is_zh else "• Late index triggers or rule/stat guesses",
        "cmp_l_2": "• 猜錯導致 Cache Pollution 與 PCIe 頻寬浪費" if is_zh else "• Mispredictions cause cache pollution & BW waste",
        "cmp_l_3": "• Cache Miss 需臨時重抓，GPU 在 Decode 停頓掉速" if is_zh else "• Cache misses force stalls & slow down Decode",
        "cmp_r_tag": "MSA2 訓練式索引（2-LAYER LOOKAHEAD）" if is_zh else "MSA2 TRAINED INDEX (2-LAYER LOOKAHEAD)",
        "cmp_r_t": "模型原生學會提前發出讀取請求 → 高命中零污染" if is_zh else "Trained Native Index → High Hit, Zero Pollution",
        "cmp_r_1": "• 訓練階段學會以 n-2 Residual 直挑第 n 層 Block" if is_zh else "• Trained on n-2 residual to pick exact Layer n blocks",
        "cmp_r_2": "• 非猜測式精準預抓，幾乎無 Cache Pollution" if is_zh else "• Non-heuristic exact targeting avoids wasted reads",
        "cmp_r_3": "• 計算與 NVMe I/O 完全重疊，Decode 不掉速" if is_zh else "• Full Compute–I/O overlap keeps Decode fast",
    }

    anim_css = """
    /* 16s slow synchronized timeline: Phase1(0-22%) -> Phase2(22-48%) -> Phase3(48-76%) -> Phase4(76-96%) */
    @keyframes msa2FocusP1 {
      0%, 20% { opacity: 1; filter: drop-shadow(0 0 14px rgba(34,211,238,0.85)); }
      25%, 95% { opacity: 0.34; filter: none; }
      99%, 100% { opacity: 1; filter: drop-shadow(0 0 14px rgba(34,211,238,0.85)); }
    }
    @keyframes msa2FocusP2 {
      0%, 19% { opacity: 0.34; filter: none; }
      23%, 46% { opacity: 1; filter: drop-shadow(0 0 16px rgba(251,191,36,0.85)); }
      51%, 100% { opacity: 0.34; filter: none; }
    }
    @keyframes msa2FocusP2Blue {
      0%, 19% { opacity: 0.34; filter: none; }
      23%, 46% { opacity: 1; filter: drop-shadow(0 0 14px rgba(96,165,250,0.85)); }
      51%, 100% { opacity: 0.34; filter: none; }
    }
    @keyframes msa2FocusP3Blue {
      0%, 44% { opacity: 0.34; filter: none; }
      48%, 74% { opacity: 1; filter: drop-shadow(0 0 14px rgba(96,165,250,0.85)); }
      79%, 100% { opacity: 0.34; filter: none; }
    }
    @keyframes msa2FocusP3Green {
      0%, 44% { opacity: 0.34; filter: none; }
      48%, 74% { opacity: 1; filter: drop-shadow(0 0 16px rgba(52,211,153,0.85)); }
      79%, 100% { opacity: 0.34; filter: none; }
    }
    @keyframes msa2FocusSSD {
      0%, 20% { opacity: 0.34; filter: none; }
      26%, 62% { opacity: 1; filter: drop-shadow(0 0 14px rgba(52,211,153,0.75)); }
      68%, 100% { opacity: 0.34; filter: none; }
    }
    @keyframes msa2FocusHBM {
      0%, 56% { opacity: 0.34; filter: none; }
      62%, 94% { opacity: 1; filter: drop-shadow(0 0 16px rgba(34,211,238,0.85)); }
      98%, 100% { opacity: 0.34; filter: none; }
    }
    @keyframes msa2FocusP4 {
      0%, 73% { opacity: 0.34; filter: none; }
      77%, 96% { opacity: 1; filter: drop-shadow(0 0 20px rgba(52,211,153,0.95)); }
      100% { opacity: 0.34; filter: none; }
    }
    @keyframes msa2Pill1 {
      0%, 20% { opacity: 1; }
      23%, 97% { opacity: 0; }
      100% { opacity: 1; }
    }
    @keyframes msa2Pill2 {
      0%, 21% { opacity: 0; }
      24%, 46% { opacity: 1; }
      49%, 100% { opacity: 0; }
    }
    @keyframes msa2Pill3 {
      0%, 47% { opacity: 0; }
      50%, 74% { opacity: 1; }
      77%, 100% { opacity: 0; }
    }
    @keyframes msa2Pill4 {
      0%, 75% { opacity: 0; }
      78%, 97% { opacity: 1; }
      100% { opacity: 0; }
    }
    @keyframes msa2DashFlow {
      from { stroke-dashoffset: 40; }
      to { stroke-dashoffset: 0; }
    }
    @keyframes msa2ReqDrop {
      0%, 20% { opacity: 0; transform: translate(0, 0); }
      24% { opacity: 1; transform: translate(0, 0); }
      31% { opacity: 1; transform: translate(0, 32px); }
      38% { opacity: 1; transform: translate(-146px, 32px); }
      45% { opacity: 1; transform: translate(-146px, 76px); }
      49%, 100% { opacity: 0; transform: translate(-146px, 76px); }
    }
    @keyframes msa2KvStream1 {
      0%, 44% { opacity: 0; transform: translateX(0px); }
      48% { opacity: 1; transform: translateX(0px); }
      68% { opacity: 1; transform: translateX(358px); }
      73%, 100% { opacity: 0; transform: translateX(358px); }
    }
    @keyframes msa2KvStream2 {
      0%, 52% { opacity: 0; transform: translateX(0px); }
      56% { opacity: 1; transform: translateX(0px); }
      74% { opacity: 1; transform: translateX(358px); }
      78%, 100% { opacity: 0; transform: translateX(358px); }
    }
    @keyframes msa2JitRise {
      0%, 73% { opacity: 0; transform: translateY(0px); }
      76% { opacity: 1; transform: translateY(0px); }
      84% { opacity: 1; transform: translateY(-174px); }
      94%, 100% { opacity: 0; transform: translateY(-174px); }
    }
    .msa2-s1 { stroke: #22D3EE; stroke-width: 3; }
    .msa2-s2, .msa2-s3 { stroke: #60A5FA; stroke-width: 3; }
    .msa2-s4 { stroke: #34D399; stroke-width: 3.4; }
    .msa2-idx { stroke: #FBBF24; stroke-width: 3.2; }
    /* The 16 s timeline plays once per slide visit; afterwards both complete routes are
       drawn in bold (route 1 compute = blue, route 2 prefetch = orange) converging on the hit. */
    .msa2-g-s1, .msa2-g-tap { animation: msa2FocusP1 16s 1 ease-in-out; }
    .msa2-g-s2 { animation: msa2FocusP2Blue 16s 1 ease-in-out; }
    .msa2-g-idx { animation: msa2FocusP2 16s 1 ease-in-out; }
    .msa2-g-s3 { animation: msa2FocusP3Blue 16s 1 ease-in-out; }
    .msa2-g-ssd { animation: msa2FocusSSD 16s 1 ease-in-out; }
    .msa2-g-mf { animation: msa2FocusP3Green 16s 1 ease-in-out; }
    .msa2-g-hbm { animation: msa2FocusHBM 16s 1 ease-in-out; }
    .msa2-g-s4, .msa2-g-jit { animation: msa2FocusP4 16s 1 ease-in-out; }
    .msa2-dash { animation: msa2DashFlow 2.8s infinite linear; }
    .msa2-phase-pill, .msa2-req-dot, .msa2-kv-1, .msa2-kv-2, .msa2-jit-dot { opacity: 0; }
    .msa2-req-dot { animation: msa2ReqDrop 16s 1 linear; }
    .msa2-kv-1 { animation: msa2KvStream1 16s 1 linear; }
    .msa2-kv-2 { animation: msa2KvStream2 16s 1 linear; }
    .msa2-jit-dot { animation: msa2JitRise 16s 1 linear; }
    .msa2-p1 { animation: msa2Pill1 16s 1 linear; }
    .msa2-p2 { animation: msa2Pill2 16s 1 linear; }
    .msa2-p3 { animation: msa2Pill3 16s 1 linear; }
    .msa2-p4 { animation: msa2Pill4 16s 1 linear; }
    @keyframes msa2FadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes msa2Draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
    @keyframes msa2HitPulse {
      0%, 100% { filter: drop-shadow(0 0 6px rgba(74,222,128,0.6)); }
      50% { filter: drop-shadow(0 0 22px rgba(74,222,128,1)); }
    }
    .msa2-static-pill { animation: msa2FadeIn 0.8s ease-out 16s both; }
    .msa2-route-a { animation: msa2Draw 1.6s ease-in-out 16.1s both; }
    .msa2-route-b { animation: msa2Draw 2.2s ease-in-out 17.0s both; }
    .msa2-route-tag-a { animation: msa2FadeIn 0.5s ease-out 16.1s both; }
    .msa2-route-tag-b { animation: msa2FadeIn 0.5s ease-out 17.0s both; }
    .msa2-hit { animation: msa2FadeIn 0.6s ease-out 19.2s both, msa2HitPulse 1.8s ease-in-out 19.8s infinite; }
    """
    static_css = """
    .msa2-s1 { stroke: #22D3EE; stroke-width: 2.2; }
    .msa2-s2, .msa2-s3 { stroke: #60A5FA; stroke-width: 2.0; }
    .msa2-s4 { stroke: #34D399; stroke-width: 2.6; }
    .msa2-idx { stroke: #FBBF24; stroke-width: 2.2; }
    .msa2-req-dot, .msa2-kv-1, .msa2-kv-2, .msa2-jit-dot { display: none; }
    .msa2-phase-pill { display: none; }
    .msa2-static-pill { display: block; }
    """

    req_dot_pos = (296, 268) if animated else (150, 316)
    kv1_x, kv1_y = (272, 434) if animated else (280, 396)
    kv2_x, kv2_y = (272, 434) if animated else (608, 396)
    jit_cx, jit_cy = (796, 338) if animated else (796, 206)

    svg = f"""<svg class="msa2-svg" viewBox="0 0 920 680" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{esc(t['title'])}">
  <defs>
    <marker id="arrCyan" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
      <path d="M0,1 L7,4 L0,7 Z" fill="#38BDF8"/>
    </marker>
    <marker id="arrAmber" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
      <path d="M0,1 L7,4 L0,7 Z" fill="#FBBF24"/>
    </marker>
    <marker id="arrGreen" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
      <path d="M0,1 L7,4 L0,7 Z" fill="#34D399"/>
    </marker>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#070B17"/>
      <stop offset="100%" stop-color="#0F172A"/>
    </linearGradient>
    <style>
      .msa2-t {{ font-family: "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif; }}
      .msa2-m {{ font-family: "JetBrains Mono", "SF Mono", Consolas, monospace; }}
      {anim_css if animated else static_css}
    </style>
  </defs>

  <rect x="0" y="0" width="920" height="680" rx="16" fill="url(#bgGrad)"/>
  <g stroke="rgba(56,189,248,0.06)" stroke-width="1">
    <line x1="0" y1="176" x2="920" y2="176"/>
    <line x1="0" y1="326" x2="920" y2="326"/>
    <line x1="0" y1="480" x2="920" y2="480"/>
  </g>

  <!-- Header -->
  <text x="28" y="34" class="msa2-t" font-size="18" font-weight="800" fill="#F8FAFC">{esc(t['title'])}</text>
  <rect x="688" y="14" width="204" height="25" rx="12.5" fill="rgba(8,51,68,0.85)" stroke="#22D3EE" stroke-width="1.2"/>
  <text x="790" y="31" text-anchor="middle" class="msa2-m" font-size="11.5" font-weight="800" fill="#22D3EE">{esc(t['eyebrow'])}</text>

  <!-- Live Synchronized Phase Status Banner (y=46..72) -->
  <g class="msa2-phase-pill msa2-p1">
    <rect x="28" y="46" width="864" height="26" rx="13" fill="rgba(8,51,68,0.85)" stroke="#22D3EE" stroke-width="1.4"/>
    <text x="460" y="63.5" text-anchor="middle" class="msa2-t" font-size="13" font-weight="800" fill="#67E8F9">{esc(t['step1'])}</text>
  </g>
  <g class="msa2-phase-pill msa2-p2">
    <rect x="28" y="46" width="864" height="26" rx="13" fill="rgba(120,53,15,0.68)" stroke="#FBBF24" stroke-width="1.6"/>
    <text x="460" y="63.5" text-anchor="middle" class="msa2-t" font-size="13" font-weight="800" fill="#FDE68A">{esc(t['step2'])}</text>
  </g>
  <g class="msa2-phase-pill msa2-p3">
    <rect x="28" y="46" width="864" height="26" rx="13" fill="rgba(30,58,138,0.65)" stroke="#60A5FA" stroke-width="1.6"/>
    <text x="460" y="63.5" text-anchor="middle" class="msa2-t" font-size="13" font-weight="800" fill="#BAE6FD">{esc(t['step3'])}</text>
  </g>
  <g class="msa2-phase-pill msa2-p4">
    <rect x="28" y="46" width="864" height="26" rx="13" fill="rgba(6,78,59,0.82)" stroke="#34D399" stroke-width="1.8"/>
    <text x="460" y="63.5" text-anchor="middle" class="msa2-t" font-size="13" font-weight="800" fill="#A7F3D0">{esc(t['step4'])}</text>
  </g>
  <g class="msa2-static-pill">
    <rect x="28" y="46" width="864" height="26" rx="13" fill="rgba(15,23,42,0.88)" stroke="rgba(56,189,248,0.45)" stroke-width="1.2"/>
    <text x="460" y="63.5" text-anchor="middle" class="msa2-t" font-size="12.5" font-weight="700" fill="#BAE6FD">{esc(t['step_static'])}</text>
  </g>

  <!-- Lane 1: GPU Compute -->
  <text x="28" y="90" class="msa2-m" font-size="11.5" font-weight="800" fill="#38BDF8" letter-spacing="0.8">{esc(t['gpu_lane'])}</text>

  <g class="msa2-g msa2-g-s1">
    <rect x="28" y="100" width="180" height="62" rx="11" fill="rgba(8,51,68,0.68)" class="msa2-s1"/>
    <text x="118" y="124" text-anchor="middle" class="msa2-m" font-size="14" font-weight="800" fill="#67E8F9">{esc(t['s1_t'])}</text>
    <text x="118" y="146" text-anchor="middle" class="msa2-t" font-size="13" fill="#E2E8F0">{esc(t['s1_s'])}</text>
  </g>

  <line x1="208" y1="131" x2="246" y2="131" stroke="#38BDF8" stroke-width="2" marker-end="url(#arrCyan)"/>

  <g class="msa2-g msa2-g-s2">
    <rect x="252" y="100" width="180" height="62" rx="11" fill="rgba(30,58,138,0.58)" class="msa2-s2"/>
    <text x="342" y="124" text-anchor="middle" class="msa2-m" font-size="14" font-weight="800" fill="#93C5FD">{esc(t['s2_t'])}</text>
    <text x="342" y="146" text-anchor="middle" class="msa2-t" font-size="13" fill="#E2E8F0">{esc(t['s2_s'])}</text>
  </g>

  <line x1="432" y1="131" x2="470" y2="131" stroke="#38BDF8" stroke-width="2" marker-end="url(#arrCyan)"/>

  <g class="msa2-g msa2-g-s3">
    <rect x="476" y="100" width="180" height="62" rx="11" fill="rgba(30,58,138,0.58)" class="msa2-s3"/>
    <text x="566" y="124" text-anchor="middle" class="msa2-m" font-size="14" font-weight="800" fill="#93C5FD">{esc(t['s3_t'])}</text>
    <text x="566" y="146" text-anchor="middle" class="msa2-t" font-size="13" fill="#E2E8F0">{esc(t['s3_s'])}</text>
  </g>

  <line x1="656" y1="131" x2="694" y2="131" stroke="#38BDF8" stroke-width="2" marker-end="url(#arrCyan)"/>

  <g class="msa2-g msa2-g-s4">
    <rect x="700" y="100" width="192" height="62" rx="11" fill="rgba(6,78,59,0.72)" class="msa2-s4"/>
    <text x="796" y="124" text-anchor="middle" class="msa2-m" font-size="14.5" font-weight="800" fill="#6EE7B7">{esc(t['s4_t'])}</text>
    <text x="796" y="146" text-anchor="middle" class="msa2-t" font-size="13" font-weight="700" fill="#D1FAE5">{esc(t['s4_s'])}</text>
  </g>

  <!-- Compute x IO Overlap Bracket (spans n-2 MoE & n-1) -->
  <path d="M254,170 L254,181 L654,181 L654,170" fill="none" stroke="#38BDF8" stroke-width="1.5"/>
  <rect x="282" y="170" width="344" height="22" rx="11" fill="#0B1328" stroke="rgba(56,189,248,0.5)" stroke-width="1"/>
  <text x="454" y="185" text-anchor="middle" class="msa2-t" font-size="11.5" font-weight="700" fill="#7DD3FC">{esc(t['ov_lbl'])}</text>

  <!-- Cross-Layer Residual Tap from post-Attn / pre-MoE -->
  <g class="msa2-g msa2-g-tap">
    <circle cx="228" cy="131" r="5" fill="#FBBF24"/>
    <path d="M228,136 L228,234 L248,234" fill="none" stroke="#FBBF24" stroke-width="2.6" marker-end="url(#arrAmber)"/>
    <rect x="28" y="210" width="186" height="48" rx="9" fill="rgba(120,53,15,0.45)" stroke="#FBBF24" stroke-width="1.6"/>
    <text x="121" y="230" text-anchor="middle" class="msa2-t" font-size="12.5" font-weight="800" fill="#FDE68A">{esc(t['tap_1'])}</text>
    <text x="121" y="248" text-anchor="middle" class="msa2-t" font-size="11.5" fill="#FCD34D">{esc(t['tap_2'])}</text>
  </g>

  <!-- MSA2 Trained Index Branch -->
  <g class="msa2-g msa2-g-idx">
    <rect x="254" y="202" width="386" height="64" rx="12" fill="rgba(120,53,15,0.62)" class="msa2-idx"/>
    <text x="447" y="227" text-anchor="middle" class="msa2-m" font-size="14.5" font-weight="800" fill="#FEF3C7">{esc(t['idx_t'])}</text>
    <text x="447" y="250" text-anchor="middle" class="msa2-t" font-size="13" font-weight="700" fill="#FCD34D">{esc(t['idx_s'])}</text>
  </g>

  <!-- 2-Layer Early Read Req path down to NVMe SSD -->
  <path d="M296,266 L296,300 L150,300 L150,338" fill="none" stroke="#FBBF24" stroke-width="2.4" stroke-dasharray="6 4" class="msa2-dash" marker-end="url(#arrAmber)"/>
  <rect x="312" y="278" width="194" height="22" rx="11" fill="#0F172A" stroke="#FBBF24" stroke-width="1.2"/>
  <text x="409" y="293" text-anchor="middle" class="msa2-t" font-size="11.5" font-weight="700" fill="#FDE68A">{esc(t['req_lbl'])}</text>
  <g class="msa2-req-dot">
    <circle cx="{req_dot_pos[0]}" cy="{req_dot_pos[1]}" r="14" fill="rgba(251,191,36,0.28)"/>
    <circle cx="{req_dot_pos[0]}" cy="{req_dot_pos[1]}" r="7.5" fill="#FBBF24" stroke="#FEF3C7" stroke-width="1.5"/>
  </g>

  <!-- Lane 2: Storage & Memory Async Overlap -->
  <text x="176" y="332" class="msa2-m" font-size="11.5" font-weight="800" fill="#34D399" letter-spacing="0.8">{esc(t['io_lane'])}</text>

  <!-- NVMe SSD -->
  <g class="msa2-g msa2-g-ssd">
    <rect x="28" y="346" width="240" height="116" rx="12" fill="rgba(15,23,42,0.94)" stroke="#34D399" stroke-width="2.2"/>
    <text x="148" y="370" text-anchor="middle" class="msa2-m" font-size="13.5" font-weight="800" fill="#A7F3D0">{esc(t['ssd_t'])}</text>
    <!-- 5x2 Block Pool showing ONLY exact selected blocks lit in green (zero wasted reads) -->
    <g transform="translate(52, 382)">
      <rect x="0" y="0" width="32" height="20" rx="4" fill="#1E293B" stroke="#334155"/>
      <rect x="40" y="0" width="32" height="20" rx="4" fill="#059669" stroke="#6EE7B7" stroke-width="2"/>
      <rect x="80" y="0" width="32" height="20" rx="4" fill="#1E293B" stroke="#334155"/>
      <rect x="120" y="0" width="32" height="20" rx="4" fill="#1E293B" stroke="#334155"/>
      <rect x="160" y="0" width="32" height="20" rx="4" fill="#059669" stroke="#6EE7B7" stroke-width="2"/>
      <rect x="0" y="26" width="32" height="20" rx="4" fill="#1E293B" stroke="#334155"/>
      <rect x="40" y="26" width="32" height="20" rx="4" fill="#1E293B" stroke="#334155"/>
      <rect x="80" y="26" width="32" height="20" rx="4" fill="#059669" stroke="#6EE7B7" stroke-width="2"/>
      <rect x="120" y="26" width="32" height="20" rx="4" fill="#1E293B" stroke="#334155"/>
      <rect x="160" y="26" width="32" height="20" rx="4" fill="#1E293B" stroke="#334155"/>
    </g>
    <text x="148" y="448" text-anchor="middle" class="msa2-t" font-size="11.5" fill="#CBD5E1">{esc(t['ssd_s'])}</text>
  </g>

  <!-- SSD -> MFlashKV -> HBM pipeline rail -->
  <line x1="268" y1="404" x2="314" y2="404" stroke="#34D399" stroke-width="2.4" marker-end="url(#arrGreen)"/>
  <line x1="598" y1="404" x2="644" y2="404" stroke="#34D399" stroke-width="2.4" marker-end="url(#arrGreen)"/>

  <!-- MFlashKV Engine -->
  <g class="msa2-g msa2-g-mf">
    <rect x="320" y="346" width="278" height="116" rx="12" fill="rgba(6,78,59,0.62)" stroke="#34D399" stroke-width="2.8"/>
    <text x="459" y="372" text-anchor="middle" class="msa2-t" font-size="15.5" font-weight="800" fill="#A7F3D0">{esc(t['mf_t'])}</text>
    <text x="459" y="396" text-anchor="middle" class="msa2-t" font-size="13" font-weight="700" fill="#F8FAFC">{esc(t['mf_s1'])}</text>
    <text x="459" y="418" text-anchor="middle" class="msa2-t" font-size="12.5" fill="#A7F3D0">{esc(t['mf_s2'])}</text>
    <line x1="342" y1="443" x2="576" y2="443" stroke="rgba(110,231,183,0.55)" stroke-width="2.2" stroke-dasharray="5 4"/>
  </g>

  <!-- GPU HBM -->
  <g class="msa2-g msa2-g-hbm">
    <rect x="650" y="346" width="242" height="116" rx="12" fill="rgba(8,51,68,0.74)" stroke="#22D3EE" stroke-width="2.6"/>
    <text x="771" y="372" text-anchor="middle" class="msa2-m" font-size="14" font-weight="800" fill="#67E8F9">{esc(t['hbm_t'])}</text>
    <g transform="translate(684, 386)">
      <rect x="0" y="0" width="52" height="28" rx="6" fill="#059669" stroke="#6EE7B7" stroke-width="2"/>
      <rect x="61" y="0" width="52" height="28" rx="6" fill="#059669" stroke="#6EE7B7" stroke-width="2"/>
      <rect x="122" y="0" width="52" height="28" rx="6" fill="#059669" stroke="#6EE7B7" stroke-width="2"/>
      <text x="26" y="18" text-anchor="middle" class="msa2-m" font-size="10.5" font-weight="800" fill="#ECFDF5">KV#1</text>
      <text x="87" y="18" text-anchor="middle" class="msa2-m" font-size="10.5" font-weight="800" fill="#ECFDF5">KV#2</text>
      <text x="148" y="18" text-anchor="middle" class="msa2-m" font-size="10.5" font-weight="800" fill="#ECFDF5">KV#3</text>
    </g>
    <text x="771" y="444" text-anchor="middle" class="msa2-t" font-size="12" font-weight="700" fill="#A7F3D0">{esc(t['hbm_s'])}</text>
  </g>

  <!-- Large Glowing Streaming KV Packets along MFlashKV -->
  <g class="msa2-kv-1">
    <rect x="{kv1_x}" y="{kv1_y}" width="34" height="18" rx="5" fill="#10B981" stroke="#ECFDF5" stroke-width="1.6"/>
    <text x="{kv1_x + 17}" y="{kv1_y + 12.5}" text-anchor="middle" class="msa2-m" font-size="10" font-weight="800" fill="#FFFFFF">KV</text>
  </g>
  <g class="msa2-kv-2">
    <rect x="{kv2_x}" y="{kv2_y}" width="34" height="18" rx="5" fill="#059669" stroke="#A7F3D0" stroke-width="1.6"/>
    <text x="{kv2_x + 17}" y="{kv2_y + 12.5}" text-anchor="middle" class="msa2-m" font-size="10" font-weight="800" fill="#FFFFFF">KV</text>
  </g>

  <!-- Just-in-Time Delivery Arrow up from HBM to Layer n Attn (clear lane at x=796) -->
  <g class="msa2-g msa2-g-jit">
    <line x1="796" y1="346" x2="796" y2="164" stroke="#34D399" stroke-width="2.8" stroke-dasharray="6 4" class="msa2-dash" marker-end="url(#arrGreen)"/>
    <rect x="734" y="236" width="124" height="24" rx="12" fill="#064E3B" stroke="#6EE7B7" stroke-width="1.6"/>
    <text x="796" y="252" text-anchor="middle" class="msa2-m" font-size="11.5" font-weight="800" fill="#ECFDF5">{esc(t['jit_lbl'])}</text>
  </g>
  <g class="msa2-jit-dot">
    <circle cx="{jit_cx}" cy="{jit_cy}" r="14" fill="rgba(52,211,153,0.32)"/>
    <circle cx="{jit_cx}" cy="{jit_cy}" r="7.5" fill="#34D399" stroke="#ECFDF5" stroke-width="1.5"/>
  </g>

  <!-- Bottom Contrast Cards: Heuristic Guess vs Trained Native Index -->
  <rect x="28" y="492" width="422" height="164" rx="13" fill="rgba(127,29,29,0.20)" stroke="rgba(248,113,113,0.48)" stroke-width="1.6"/>
  <text x="48" y="518" class="msa2-m" font-size="11.5" font-weight="800" fill="#FCA5A5">{esc(t['cmp_l_tag'])}</text>
  <text x="48" y="544" class="msa2-t" font-size="16" font-weight="800" fill="#F8FAFC">{esc(t['cmp_l_t'])}</text>
  <text x="48" y="576" class="msa2-t" font-size="13.5" fill="#E2E8F0">{esc(t['cmp_l_1'])}</text>
  <text x="48" y="604" class="msa2-t" font-size="13.5" fill="#E2E8F0">{esc(t['cmp_l_2'])}</text>
  <text x="48" y="632" class="msa2-t" font-size="13.5" fill="#FCA5A5">{esc(t['cmp_l_3'])}</text>

  <rect x="470" y="492" width="422" height="164" rx="13" fill="rgba(6,78,59,0.28)" stroke="#34D399" stroke-width="1.8"/>
  <text x="490" y="518" class="msa2-m" font-size="11.5" font-weight="800" fill="#6EE7B7">{esc(t['cmp_r_tag'])}</text>
  <text x="490" y="544" class="msa2-t" font-size="16" font-weight="800" fill="#F8FAFC">{esc(t['cmp_r_t'])}</text>
  <text x="490" y="576" class="msa2-t" font-size="13.5" fill="#E2E8F0">{esc(t['cmp_r_1'])}</text>
  <text x="490" y="604" class="msa2-t" font-size="13.5" fill="#E2E8F0">{esc(t['cmp_r_2'])}</text>
  <text x="490" y="632" class="msa2-t" font-size="13.5" font-weight="700" fill="#6EE7B7">{esc(t['cmp_r_3'])}</text>

  <!-- Final state: the two complete routes in bold, distinct colours, converging on the exact hit -->
  <g class="msa2-final" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path class="msa2-route-a" pathLength="1" stroke-dasharray="1" stroke="#38BDF8" stroke-width="6.5"
      d="M39,100 L197,100 Q208,100 208,111 L208,151 Q208,162 197,162 L39,162 Q28,162 28,151 L28,111 Q28,100 39,100 Z
         M208,131 L252,131
         M263,100 L421,100 Q432,100 432,111 L432,151 Q432,162 421,162 L263,162 Q252,162 252,151 L252,111 Q252,100 263,100 Z
         M432,131 L476,131
         M487,100 L645,100 Q656,100 656,111 L656,151 Q656,162 645,162 L487,162 Q476,162 476,151 L476,111 Q476,100 487,100 Z
         M656,131 L700,131"/>
    <path class="msa2-route-b" pathLength="1" stroke-dasharray="1" stroke="#FB923C" stroke-width="6.5"
      d="M228,131 L228,234 L254,234
         M266,202 L628,202 Q640,202 640,214 L640,254 Q640,266 628,266 L266,266 Q254,266 254,254 L254,214 Q254,202 266,202 Z
         M296,266 L296,300 L150,300 L150,346
         M40,346 L256,346 Q268,346 268,358 L268,450 Q268,462 256,462 L40,462 Q28,462 28,450 L28,358 Q28,346 40,346 Z
         M268,404 L320,404
         M332,346 L586,346 Q598,346 598,358 L598,450 Q598,462 586,462 L332,462 Q320,462 320,450 L320,358 Q320,346 332,346 Z
         M598,404 L650,404
         M662,346 L880,346 Q892,346 892,358 L892,450 Q892,462 880,462 L662,462 Q650,462 650,450 L650,358 Q650,346 662,346 Z
         M796,346 L796,262 M796,234 L796,162"/>
    <g class="msa2-route-tag-a">
      <rect x="28" y="168" width="116" height="24" rx="12" fill="#0C4A6E" stroke="#38BDF8" stroke-width="2"/>
      <text x="86" y="185" text-anchor="middle" class="msa2-t" font-size="13" font-weight="900" fill="#E0F2FE">{esc(t['route_a'])}</text>
    </g>
    <g class="msa2-route-tag-b">
      <rect x="640" y="284" width="116" height="24" rx="12" fill="#7C2D12" stroke="#FB923C" stroke-width="2"/>
      <text x="698" y="301" text-anchor="middle" class="msa2-t" font-size="13" font-weight="900" fill="#FFEDD5">{esc(t['route_b'])}</text>
    </g>
    <g class="msa2-hit">
      <rect x="696" y="96" width="200" height="70" rx="13" stroke="#4ADE80" stroke-width="7"/>
      <rect x="722" y="76" width="148" height="24" rx="12" fill="#14532D" stroke="#4ADE80" stroke-width="2"/>
      <text x="796" y="93" text-anchor="middle" class="msa2-t" font-size="13.5" font-weight="900" fill="#DCFCE7">{esc(t['hit'])}</text>
    </g>
  </g>
</svg>"""
    return svg


def render_visual(
    visual: dict,
    lang: str,
    embed: bool = True,
    rel_map: dict[str, str] | None = None,
    audio_embedded: dict[str, str] | None = None,
    audio_rel_map: dict[str, str] | None = None,
) -> str:
    kind = visual.get("kind", "grid")
    rel_map = rel_map or {}
    audio_embedded = audio_embedded or {}
    audio_rel_map = audio_rel_map or {}

    if kind == "flow":
        steps = visual.get("steps", [])
        cols = max(1, min(len(steps), 6))
        items_html: list[str] = []
        for idx, st in enumerate(steps):
            fg, bg, bd = accent_tokens(st.get("accent") or ("cyan" if st.get("highlight") else "cobalt"))
            hl_cls = " flow-node-hl" if st.get("highlight") else ""
            num = esc(st.get("num", f"{idx + 1:02d}"))
            lbl = esc(pick(st, "label", lang))
            desc = esc(pick(st, "desc", lang))
            st_img = st.get("image")
            if st_img:
                img_el = f'<div class="flow-img-wrap">{img_tag(st_img, lbl, "flow-img", embed, rel_map)}</div>'
                items_html.append(
                    f'<div class="flow-node frag flow-node-with-img{hl_cls}" style="border-color:{bd};background:{bg};">'
                    f"{img_el}"
                    f'<div class="flow-head"><span class="flow-num" style="color:{fg};">{num}</span><div class="flow-lbl">{lbl}</div></div>'
                    f'<div class="flow-desc">{desc}</div>'
                    f"</div>"
                )
            else:
                items_html.append(
                    f'<div class="flow-node frag{hl_cls}" style="border-color:{bd};background:{bg};">'
                    f'<div class="flow-num" style="color:{fg};">{num}</div>'
                    f'<div class="flow-lbl">{lbl}</div>'
                    f'<div class="flow-desc">{desc}</div>'
                    f"</div>"
                )
            if idx < len(steps) - 1:
                items_html.append('<div class="flow-arrow frag" aria-hidden="true">&#10142;</div>')
        return f'<div class="vis-flow" data-cols="{cols}">{"".join(items_html)}</div>'

    if kind == "compare":
        columns = visual.get("columns", [])
        cols_html: list[str] = []
        for col in columns[:2]:
            fg, bg, bd = accent_tokens(col.get("accent", "cyan"))
            tag = esc(pick(col, "tag", lang))
            title = esc(pick(col, "title", lang))
            pts = pick(col, "points", lang, []) or []
            pts_li = "".join(f'<li><span class="dot" style="background:{fg};"></span><span>{esc(p)}</span></li>' for p in pts)
            cols_html.append(
                f'<div class="cmp-card frag" style="border-color:{bd};background:linear-gradient(180deg, {bg}, rgba(15,23,42,0.92));">'
                f'<div class="cmp-tag" style="color:{fg};border-color:{bd};">{tag}</div>'
                f'<h3 class="cmp-title">{title}</h3>'
                f'<ul class="cmp-list">{pts_li}</ul>'
                f"</div>"
            )
        footer = pick(visual, "footer", lang)
        footer_html = f'<div class="vis-footer frag">{esc(footer)}</div>' if footer else ""
        return f'<div class="vis-compare-wrap"><div class="vis-compare">{"".join(cols_html)}</div>{footer_html}</div>'

    if kind == "grid":
        cards = visual.get("cards", [])
        cols = 2 if len(cards) <= 4 else 3
        cards_html: list[str] = []
        play_lbl = "原音播放" if lang == "zh" else "Play Audio"
        stop_lbl = "停止播放" if lang == "zh" else "Stop Audio"
        for card in cards:
            fg, bg, bd = accent_tokens(card.get("accent", "cyan"))
            tag = esc(pick(card, "tag", lang))
            title = esc(pick(card, "title", lang))
            desc = esc(pick(card, "desc", lang))
            aud = card.get("audio")
            hl_cls = " grid-card-hl" if card.get("highlight") else ""
            aud_attrs = ""
            aud_btn = ""
            if aud:
                if embed and aud in audio_embedded:
                    aud_attrs = f' data-audio-asset="{esc(aud)}"'
                elif aud in audio_rel_map:
                    aud_attrs = f' data-audio-src="{esc(audio_rel_map[aud])}"'
                aud_btn = (
                    f'<button type="button" class="frag-audio-btn" '
                    f'data-label-play="&#9654; {esc(play_lbl)}" '
                    f'data-label-stop="&#9632; {esc(stop_lbl)}">'
                    f"&#9654; {esc(play_lbl)}</button>"
                )
            tag_el = f'<div class="grid-tag" style="color:{fg};">{tag}</div>' if tag else "<div></div>"
            head_el = f'<div class="grid-head">{tag_el}{aud_btn}</div>' if (tag or aud_btn) else ""
            cards_html.append(
                f'<div class="grid-card frag{hl_cls}"{aud_attrs} style="border-color:{bd};background:linear-gradient(160deg, {bg}, rgba(15,23,42,0.92));">'
                f"{head_el}"
                f'<div class="grid-title">{title}</div>'
                f'<div class="grid-desc">{desc}</div>'
                f"</div>"
            )
        return f'<div class="vis-grid cols-{cols}">{"".join(cards_html)}</div>'

    if kind == "metrics":
        stats = visual.get("stats", [])
        stat_html: list[str] = []
        for st in stats:
            fg, bg, bd = accent_tokens(st.get("accent", "cyan"))
            val = esc(pick(st, "value", lang))
            lbl = esc(pick(st, "label", lang))
            stat_html.append(
                f'<div class="metric-card frag" style="border-color:{bd};background:linear-gradient(165deg, {bg}, rgba(15,23,42,0.92));">'
                f'<div class="metric-val" style="color:{fg};">{val}</div>'
                f'<div class="metric-lbl">{lbl}</div>'
                f"</div>"
            )
        note = pick(visual, "note", lang)
        note_html = f'<div class="vis-footer frag">{esc(note)}</div>' if note else ""
        return f'<div class="vis-metrics-wrap"><div class="vis-metrics count-{min(len(stats),4)}">{"".join(stat_html)}</div>{note_html}</div>'

    if kind == "architecture":
        hub = visual.get("hub", {})
        h_fg, h_bg, h_bd = accent_tokens(hub.get("accent", "cyan"))
        h_title = esc(pick(hub, "title", lang))
        h_sub = esc(pick(hub, "sub", lang))
        nodes = visual.get("nodes", [])
        nodes_html: list[str] = []
        for nd in nodes:
            fg, bg, bd = accent_tokens(nd.get("accent", "cobalt"))
            nodes_html.append(
                f'<div class="arch-node frag" style="border-color:{bd};background:linear-gradient(160deg, {bg}, rgba(15,23,42,0.92));">'
                f'<div class="arch-node-title" style="color:{fg};">{esc(pick(nd, "title", lang))}</div>'
                f'<div class="arch-node-desc">{esc(pick(nd, "desc", lang))}</div>'
                f"</div>"
            )
        return (
            '<div class="vis-arch">'
            f'<div class="arch-hub frag" style="border-color:{h_bd};background:linear-gradient(160deg, {h_bg}, rgba(15,23,42,0.95));">'
            f'<div class="arch-hub-eyebrow" style="color:{h_fg};">SSOT HUB</div>'
            f'<div class="arch-hub-title">{h_title}</div>'
            f'<div class="arch-hub-sub">{h_sub}</div>'
            "</div>"
            '<div class="arch-spokes-line frag" aria-hidden="true"></div>'
            f'<div class="arch-nodes">{"".join(nodes_html)}</div>'
            "</div>"
        )

    if kind == "msa2_prefetch_anim":
        return f'<div class="msa2-anim-frame">{render_msa2_prefetch_svg(lang, animated=True)}</div>'

    if kind == "quote_card":
        aud = visual.get("audio")
        aud_attrs = ""
        aud_btn = ""
        if aud:
            if embed and aud in audio_embedded:
                aud_attrs = f' data-audio-asset="{esc(aud)}"'
            elif aud in audio_rel_map:
                aud_attrs = f' data-audio-src="{esc(audio_rel_map[aud])}"'
            play_lbl = "原音播放" if lang == "zh" else "Play Audio"
            stop_lbl = "停止播放" if lang == "zh" else "Stop Audio"
            aud_btn = (
                f'<button type="button" class="frag-audio-btn" '
                f'data-label-play="&#9654; {esc(play_lbl)}" '
                f'data-label-stop="&#9632; {esc(stop_lbl)}">'
                f"&#9654; {esc(play_lbl)}</button>"
            )
        svg = custom_visuals.render_quote_card_svg(lang, animated=True, audio_attrs=aud_attrs, audio_button=aud_btn)
        return f'<div class="cv-wide-frame">{svg}</div>'

    if kind in custom_visuals.RENDERERS:
        svg = custom_visuals.RENDERERS[kind](lang, animated=True)
        frame = "cv-wide-frame" if kind in custom_visuals.WIDE_KINDS else "cv-frame"
        return f'<div class="{frame}">{svg}</div>'

    return ""


def render_bullets(bullets: list[str], compact: bool = False) -> str:
    if not bullets:
        return ""
    cls = "bullet-list compact" if compact else "bullet-list"
    items = "".join(f'<li class="frag"><span class="b-bar"></span><span>{esc(b)}</span></li>' for b in bullets)
    return f'<ul class="{cls}">{items}</ul>'


def render_slide_body(
    sl: dict,
    idx: int,
    total: int,
    deck: dict,
    lang: str,
    embed: bool,
    rel_map: dict[str, str],
    video_embedded: dict[str, str],
    video_rel_map: dict[str, str],
    audio_embedded: dict[str, str],
    audio_rel_map: dict[str, str],
    chapter_first_slide: dict[int, int],
) -> str:
    meta = deck.get("meta", {})
    layout = sl.get("layout", "hybrid")
    kicker = esc(pick(sl, "kicker", lang))
    title = esc(pick(sl, "title", lang))
    subtitle = esc(pick(sl, "subtitle", lang))
    bullets = pick(sl, "bullets", lang, []) or []
    badge = esc(pick(sl, "badge", lang))
    img_rel = sl.get("image")
    img_cap = esc(pick(sl, "image_caption", lang))
    visual = sl.get("visual")
    logo_rel = meta.get("logo_path")

    # Header chrome for normal slides
    show_chrome = layout not in {"cover", "closing"}
    chrome_top = ""
    if show_chrome:
        pill = f'<div class="eyebrow-pill">{kicker}</div>' if kicker else "<div></div>"
        logo_el = (
            img_tag(logo_rel, "Arvinsa", "corner-logo", embed, rel_map)
            if logo_rel
            else ""
        )
        chrome_top = f'<div class="slide-topbar">{pill}{logo_el}</div>'

    footer_bar = (
        f'<div class="slide-counter">{idx + 1:02d} / {total:02d}</div>'
        if layout != "cover"
        else ""
    )

    inner = ""
    if layout == "cover":
        bg_el = ""
        vid_rel = sl.get("intro_video")
        has_vid = bool(vid_rel and (vid_rel in video_embedded or vid_rel in video_rel_map))
        vid_tag = ""
        if has_vid:
            if vid_rel in video_embedded:
                vid_tag = f'<video class="cover-video" autoplay muted playsinline preload="auto" data-video-asset="{esc(vid_rel)}"></video>'
            else:
                vid_tag = f'<video class="cover-video" autoplay muted playsinline preload="auto" src="{esc(video_rel_map[vid_rel])}"></video>'
        if img_rel or vid_tag:
            img_el = img_tag(img_rel, title, "cover-img", embed, rel_map) if img_rel else ""
            bg_el = f'<div class="cover-bg">{img_el}{vid_tag}<div class="cover-scrim"></div></div>'
        logo_el = img_tag(logo_rel, "Arvinsa", "cover-logo", embed, rel_map) if logo_rel else ""
        author = esc(pick(meta, "author", lang))
        date_str = esc(meta.get("date", ""))
        badge_el = f'<div class="cover-pill">{badge}</div>' if badge else ""
        replay_lbl = "重播西子灣空拍 (R)" if lang == "zh" else "Replay Aerial Intro (R)"
        replay_btn = f'<button type="button" class="btn-replay-intro" id="btn-replay-intro">{esc(replay_lbl)}</button>' if has_vid else ""
        inner = (
            f"{bg_el}"
            '<div class="cover-content">'
            f'<div class="cover-top">{f"<div class=eyebrow-pill>{kicker}</div>" if kicker else ""}{logo_el}</div>'
            '<div class="cover-main">'
            f'<h1 class="cover-title">{title}</h1>'
            f'{f"<p class=cover-sub>{subtitle}</p>" if subtitle else ""}'
            f"{badge_el}"
            "</div>"
            f'<div class="cover-bottom"><div class="cover-meta"><span>{author}</span><span class="sep">·</span><span>{date_str}</span></div>{replay_btn}</div>'
            "</div>"
        )

    elif layout == "agenda":
        chapters = deck.get("chapters", [])
        cards = []
        for ch in chapters:
            cnum = ch["chapter_num"]
            ctitle = esc(pick(ch, "title", lang))
            target_idx = chapter_first_slide.get(cnum, idx + 1)
            cards.append(
                f'<button type="button" class="agenda-item frag" data-jump="{target_idx}">'
                f'<span class="agenda-num">{cnum:02d}</span>'
                f'<span class="agenda-name">{ctitle}</span>'
                '<span class="agenda-go">&#8594;</span>'
                "</button>"
            )
        inner = (
            '<div class="agenda-layout">'
            '<div class="agenda-left">'
            f'<h2 class="slide-title">{title}</h2>'
            f'{f"<p class=slide-sub>{subtitle}</p>" if subtitle else ""}'
            f"{render_bullets(bullets)}"
            "</div>"
            f'<div class="agenda-right">{"".join(cards)}</div>'
            "</div>"
        )

    elif layout == "section":
        cnum = sl.get("chapter_num")
        num_str = f"{int(cnum):02d}" if cnum is not None else "—"
        sub_alt = esc(sl.get("title_en", "")) if lang == "zh" else ""
        inner = (
            '<div class="section-layout">'
            f'<div class="section-bignum">{num_str}</div>'
            f'<h2 class="section-title">{title}</h2>'
            f'{f"<p class=section-alt>{sub_alt}</p>" if sub_alt and sub_alt != title else ""}'
            f'{f"<p class=section-sub>{subtitle}</p>" if subtitle else ""}'
            "</div>"
        )

    elif layout == "closing":
        logo_el = img_tag(logo_rel, "Arvinsa", "closing-logo", embed, rel_map) if logo_rel else ""
        web = esc(meta.get("website", ""))
        contact = esc(meta.get("contact", ""))
        contact_lbl = "Contact" if lang == "en" else "聯絡信箱"
        web_lbl = "Website" if lang == "en" else "官方網站"
        badge_el = f'<div class="closing-badge">{badge}</div>' if badge else ""
        inner = (
            '<div class="closing-layout">'
            f"{logo_el}"
            f'<h2 class="closing-title">{title}</h2>'
            f'{f"<p class=closing-sub>{subtitle}</p>" if subtitle else ""}'
            f"{badge_el}"
            '<div class="closing-cards">'
            f'{f"<div class=closing-chip><span class=c-lbl>{web_lbl}</span><span class=c-val>{web}</span></div>" if web else ""}'
            f'{f"<div class=closing-chip><span class=c-lbl>{contact_lbl}</span><span class=c-val>{contact}</span></div>" if contact else ""}'
            "</div>"
            "</div>"
        )

    elif layout in {"hybrid", "ai_illustration"}:
        badge_el = f'<div class="accent-badge frag" data-frag-order="999">{badge}</div>' if badge else ""
        left_col = (
            '<div class="split-left">'
            f'<h2 class="slide-title">{title}</h2>'
            f'{f"<p class=slide-sub>{subtitle}</p>" if subtitle else ""}'
            f"{render_bullets(bullets)}"
            f"{badge_el}"
            "</div>"
        )
        if visual and img_rel:
            right_col = (
                '<div class="split-right split-stack">'
                f'<div class="mini-ill-frame">{img_tag(img_rel, title, "ill-img", embed, rel_map)}</div>'
                f'<div class="mini-vis">{render_visual(visual, lang, embed, rel_map, audio_embedded, audio_rel_map)}</div>'
                "</div>"
            )
        elif img_rel:
            cap_el = f'<div class="ill-caption">{img_cap}</div>' if img_cap else ""
            right_col = (
                '<div class="split-right">'
                f'<div class="ill-frame">{img_tag(img_rel, title, "ill-img", embed, rel_map)}{cap_el}</div>'
                "</div>"
            )
        elif visual:
            right_col = f'<div class="split-right">{render_visual(visual, lang, embed, rel_map, audio_embedded, audio_rel_map)}</div>'
        else:
            right_col = ""
        inner = f'<div class="split-layout">{left_col}{right_col}</div>'

    else:  # diagram
        badge_el = f'<div class="accent-badge frag" data-frag-order="999">{badge}</div>' if badge else ""
        if visual and bullets:
            inner = (
                '<div class="diagram-with-side">'
                '<div class="diag-top">'
                f'<h2 class="slide-title">{title}</h2>'
                f'{f"<p class=slide-sub>{subtitle}</p>" if subtitle else ""}'
                "</div>"
                '<div class="diag-split">'
                f'<div class="diag-side">{render_bullets(bullets, compact=True)}{badge_el}</div>'
                f'<div class="diag-main">{render_visual(visual, lang, embed, rel_map, audio_embedded, audio_rel_map)}</div>'
                "</div>"
                "</div>"
            )
        elif visual:
            inner = (
                '<div class="diagram-full">'
                '<div class="diag-top">'
                f'<h2 class="slide-title">{title}</h2>'
                f'{f"<p class=slide-sub>{subtitle}</p>" if subtitle else ""}'
                "</div>"
                f'<div class="diag-canvas">{render_visual(visual, lang, embed, rel_map, audio_embedded, audio_rel_map)}</div>'
                f"{badge_el}"
                "</div>"
            )
        else:
            inner = (
                '<div class="diagram-full">'
                '<div class="diag-top">'
                f'<h2 class="slide-title">{title}</h2>'
                f'{f"<p class=slide-sub>{subtitle}</p>" if subtitle else ""}'
                "</div>"
                f"{render_bullets(bullets)}"
                f"{badge_el}"
                "</div>"
            )

    backdrop_rel = sl.get("backdrop_image")
    backdrop_html = ""
    if backdrop_rel and layout != "cover":
        backdrop_html = (
            f'<div class="slide-backdrop" aria-hidden="true">'
            f'{img_tag(backdrop_rel, "", "slide-backdrop-img", embed, rel_map)}'
            '<div class="slide-backdrop-scrim"></div></div>'
        )

    active_cls = " active" if idx == 0 else ""
    return (
        f'<section class="slide layout-{esc(layout)}{active_cls}" id="slide-{idx + 1}" '
        f'data-idx="{idx}" data-id="{esc(sl.get("id", f"s{idx + 1}"))}">'
        f"{backdrop_html}"
        '<div class="grid-bg" aria-hidden="true"></div>'
        '<div class="ambient-glow" aria-hidden="true"></div>'
        f"{chrome_top}"
        f'<div class="slide-body">{inner}</div>'
        f"{footer_bar}"
        "</section>"
    )


UI_STRINGS = {
    "zh": {
        "prev": "上一頁",
        "next": "下一頁",
        "overview": "全覽 (G)",
        "notes": "備忘稿 (N)",
        "anim_on": "動畫: 開 (A)",
        "anim_off": "動畫: 關 (A)",
        "switch_lang": "切換英文 (L)",
        "print_pdf": "匯出 PDF (P)",
        "fullscreen": "全螢幕 (F)",
        "help": "快捷鍵 (?)",
        "notes_title": "演講者備忘稿 (Speaker Notes)",
        "timer_reset": "重設計時",
        "no_notes": "本頁無額外備忘稿。",
        "overview_title": "投影片全覽（點擊立即跳轉）",
        "close": "關閉 (Esc)",
        "help_title": "簡報操作快捷鍵",
        "shortcuts": [
            ("→ / Space / PageDown", "下一步動畫或下一頁（Shift+→ 直接換頁）"),
            ("← / PageUp", "上一步動畫或上一頁（Shift+← 直接換頁）"),
            ("Home / End", "跳至第一頁 / 最後一頁"),
            ("G / Esc", "開啟或關閉全覽格線"),
            ("N / S", "開啟或關閉演講者備忘稿與計時器"),
            ("L", "切換繁中 / 英文簡報（保留目前頁碼）"),
            ("A", "切換逐步進入動畫"),
            ("F", "切換全螢幕簡報"),
            ("P", "列印 / 另存 16:9 深色 PDF"),
        ],
    },
    "en": {
        "prev": "Prev",
        "next": "Next",
        "overview": "Grid (G)",
        "notes": "Notes (N)",
        "anim_on": "Anim: ON (A)",
        "anim_off": "Anim: OFF (A)",
        "switch_lang": "Switch: ZH (L)",
        "print_pdf": "PDF (P)",
        "fullscreen": "Full (F)",
        "help": "Keys (?)",
        "notes_title": "Speaker Notes",
        "timer_reset": "Reset Timer",
        "no_notes": "No speaker notes for this slide.",
        "overview_title": "Slide Overview (Click to Jump)",
        "close": "Close (Esc)",
        "help_title": "Keyboard Shortcuts",
        "shortcuts": [
            ("Right / Space / PgDn", "Next build or slide (Shift+Right skips builds)"),
            ("Left / PgUp", "Previous build or slide (Shift+Left skips builds)"),
            ("Home / End", "Jump to first / last slide"),
            ("G / Esc", "Toggle slide overview grid"),
            ("N / S", "Toggle speaker notes & presenter timer"),
            ("L", "Switch between EN and ZH decks (keeps slide #)"),
            ("A", "Toggle step-by-step build animations"),
            ("F", "Toggle fullscreen presentation mode"),
            ("P", "Print / Save as 16:9 dark-theme PDF"),
        ],
    },
}


CSS = """
:root {
  --bg-deep: #0B1020;
  --bg-card: rgba(15, 23, 42, 0.86);
  --bg-card-solid: #0F172A;
  --border-subtle: rgba(56, 189, 248, 0.22);
  --text-primary: #F8FAFC;
  --text-secondary: #CBD5E1;
  --text-muted: #94A3B8;
  --cyan: #22D3EE;
  --cobalt: #3B82F6;
  --emerald: #10B981;
  --font-sans: "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", "Segoe UI", system-ui, -apple-system, sans-serif;
  --font-mono: "Cascadia Code", "SF Mono", "Consolas", monospace;
}
* { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  background: #050811;
  color: var(--text-primary);
  font-family: var(--font-sans);
  overflow: hidden;
  -webkit-font-smoothing: antialiased;
}
#viewport {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at center, #0d1528 0%, #050811 100%);
  transition: bottom 0.22s ease;
}
body.notes-open #viewport { bottom: 210px; }
#stage {
  position: relative;
  width: 1920px;
  height: 1080px;
  flex-shrink: 0;
  transform-origin: center center;
  box-shadow: 0 28px 90px rgba(0, 0, 0, 0.65);
  border-radius: 6px;
  overflow: hidden;
  background: var(--bg-deep);
}
#top-progress-hit {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 10px;
  z-index: 60;
  cursor: pointer;
}
#top-progress-bar {
  height: 4px;
  width: 0%;
  background: linear-gradient(90deg, var(--cobalt), var(--cyan));
  box-shadow: 0 0 12px var(--cyan);
  transition: width 0.25s ease;
}
.slide {
  position: absolute;
  inset: 0;
  width: 1920px;
  height: 1080px;
  background: var(--bg-deep);
  display: none;
  overflow: hidden;
}
.slide.active { display: block; }
.slide-backdrop {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}
.slide-backdrop-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.28;
}
.slide-backdrop-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(11,16,32,0.82) 0%, rgba(11,16,32,0.74) 55%, rgba(11,16,32,0.88) 100%);
}
.closing-badge {
  margin-bottom: 26px;
  padding: 10px 24px;
  border-radius: 999px;
  background: rgba(8, 51, 68, 0.72);
  border: 1.5px solid rgba(34, 211, 238, 0.48);
  color: var(--cyan);
  font-family: var(--font-mono);
  font-size: 20px;
  font-weight: 700;
}
.grid-bg {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(56, 189, 248, 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(56, 189, 248, 0.045) 1px, transparent 1px);
  background-size: 48px 48px;
  pointer-events: none;
}
.ambient-glow {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 16% 20%, rgba(59, 130, 246, 0.16), transparent 44%),
    radial-gradient(circle at 84% 76%, rgba(34, 211, 238, 0.12), transparent 42%);
  pointer-events: none;
}
.slide-topbar {
  position: absolute;
  top: 38px;
  left: 72px;
  right: 72px;
  height: 54px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: 10;
}
.eyebrow-pill {
  display: inline-flex;
  align-items: center;
  padding: 8px 20px;
  border-radius: 999px;
  background: rgba(8, 51, 68, 0.72);
  border: 1.5px solid rgba(34, 211, 238, 0.42);
  color: var(--cyan);
  font-family: var(--font-mono);
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 0.06em;
  max-width: 1320px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.corner-logo {
  height: 44px;
  width: auto;
  opacity: 0.85;
}
.slide-counter {
  position: absolute;
  bottom: 30px;
  right: 72px;
  font-family: var(--font-mono);
  font-size: 20px;
  font-weight: 700;
  color: var(--text-muted);
  letter-spacing: 0.08em;
  z-index: 10;
}
.slide-body {
  position: absolute;
  top: 112px;
  left: 72px;
  right: 72px;
  bottom: 68px;
  z-index: 5;
}
.layout-cover .slide-body,
.layout-closing .slide-body {
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}
.frag {
  opacity: 0;
  transform: translateY(14px);
  transition: opacity 0.28s ease, transform 0.28s ease;
}
.frag.visible,
body.anim-off .frag {
  opacity: 1;
  transform: none;
}
/* Cover */
.cover-bg { position: absolute; inset: 0; z-index: 1; }
.cover-img { width: 100%; height: 100%; object-fit: cover; opacity: 0.48; }
.cover-video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.62; }
.cover-bottom { display: flex; align-items: center; justify-content: space-between; gap: 20px; }
.btn-replay-intro {
  padding: 9px 20px;
  border-radius: 999px;
  border: 1.5px solid rgba(34, 211, 238, 0.5);
  background: rgba(15, 23, 42, 0.86);
  color: var(--cyan);
  font-family: var(--font-mono);
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
}
.btn-replay-intro:hover { border-color: #ffffff; color: #ffffff; }
.cover-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(95deg, rgba(11,16,32,0.96) 0%, rgba(11,16,32,0.82) 52%, rgba(11,16,32,0.42) 100%);
}
.cover-content {
  position: relative;
  z-index: 4;
  height: 100%;
  padding: 64px 96px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.cover-top { display: flex; justify-content: space-between; align-items: center; }
.cover-logo { height: 54px; width: auto; }
.cover-main { max-width: 1220px; }
.cover-title {
  margin: 0 0 28px;
  font-size: 64px;
  line-height: 1.18;
  font-weight: 800;
  letter-spacing: -0.015em;
  color: var(--text-primary);
}
.cover-sub {
  margin: 0 0 34px;
  font-size: 30px;
  line-height: 1.45;
  color: var(--text-secondary);
  max-width: 1080px;
}
.cover-pill {
  display: inline-block;
  padding: 12px 26px;
  border-radius: 12px;
  background: rgba(59, 130, 246, 0.2);
  border: 1.5px solid rgba(34, 211, 238, 0.55);
  color: var(--cyan);
  font-family: var(--font-mono);
  font-size: 22px;
  font-weight: 700;
}
.cover-meta {
  display: flex;
  gap: 18px;
  font-size: 22px;
  color: var(--text-muted);
  font-family: var(--font-mono);
}
/* Typography */
.slide-title {
  margin: 0 0 16px;
  font-size: 46px;
  line-height: 1.2;
  font-weight: 800;
  color: var(--text-primary);
}
.slide-sub {
  margin: 0 0 26px;
  font-size: 24px;
  line-height: 1.45;
  color: var(--text-secondary);
}
.bullet-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.bullet-list li {
  display: flex;
  align-items: flex-start;
  gap: 18px;
  padding: 18px 22px;
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.85);
  border: 1.5px solid rgba(56, 189, 248, 0.22);
  font-size: 25px;
  line-height: 1.42;
  color: var(--text-primary);
}
.bullet-list.compact li {
  padding: 14px 18px;
  font-size: 22px;
}
.b-bar {
  width: 6px;
  min-width: 6px;
  height: 28px;
  margin-top: 3px;
  border-radius: 3px;
  background: linear-gradient(180deg, var(--cyan), var(--cobalt));
}
.accent-badge {
  margin-top: 22px;
  display: inline-block;
  padding: 12px 22px;
  border-radius: 12px;
  background: rgba(8, 51, 68, 0.65);
  border: 1.5px solid rgba(34, 211, 238, 0.5);
  color: var(--cyan);
  font-size: 21px;
  font-weight: 700;
}
/* Agenda */
.agenda-layout {
  height: 100%;
  display: grid;
  grid-template-columns: 0.92fr 1.08fr;
  gap: 48px;
  align-items: center;
}
.agenda-right {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.agenda-item {
  display: flex;
  align-items: center;
  gap: 20px;
  width: 100%;
  text-align: left;
  padding: 18px 24px;
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.9);
  border: 1.5px solid rgba(56, 189, 248, 0.25);
  color: var(--text-primary);
  cursor: pointer;
  font-family: inherit;
  transition: border-color 0.15s ease, transform 0.15s ease;
}
.agenda-item:hover {
  border-color: var(--cyan);
  transform: translateX(4px);
}
.agenda-num {
  font-family: var(--font-mono);
  font-size: 24px;
  font-weight: 800;
  color: var(--cyan);
  min-width: 44px;
}
.agenda-name { flex: 1; font-size: 23px; font-weight: 700; line-height: 1.3; }
.agenda-go { font-size: 24px; color: var(--text-muted); }
/* Section Divider */
.section-layout {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 0 80px;
}
.section-bignum {
  font-family: var(--font-mono);
  font-size: 132px;
  font-weight: 800;
  line-height: 1;
  color: rgba(34, 211, 238, 0.28);
  margin-bottom: 18px;
}
.section-title {
  margin: 0 0 18px;
  font-size: 62px;
  line-height: 1.2;
  font-weight: 800;
  max-width: 1480px;
}
.section-alt {
  margin: 0 0 16px;
  font-size: 32px;
  color: var(--cyan);
  font-weight: 600;
}
.section-sub { margin: 0; font-size: 26px; color: var(--text-secondary); max-width: 1200px; }
/* Split / Hybrid */
.split-layout {
  height: 100%;
  display: grid;
  grid-template-columns: 0.95fr 1.05fr;
  gap: 44px;
  align-items: center;
}
.split-left { display: flex; flex-direction: column; justify-content: center; }
.split-right { height: 100%; display: flex; flex-direction: column; justify-content: center; }
.split-stack { gap: 20px; }
.ill-frame {
  position: relative;
  width: 100%;
  border-radius: 18px;
  overflow: hidden;
  border: 1.5px solid rgba(56, 189, 248, 0.32);
  background: #070b17;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.45);
}
.mini-ill-frame {
  width: 100%;
  max-height: 360px;
  border-radius: 16px;
  overflow: hidden;
  border: 1.5px solid rgba(56, 189, 248, 0.32);
  background: #070b17;
}
.ill-img { width: 100%; height: 100%; display: block; object-fit: contain; max-height: 760px; }
.mini-ill-frame .ill-img { max-height: 356px; object-fit: cover; }
.ill-caption {
  padding: 12px 18px;
  font-size: 18px;
  color: var(--text-secondary);
  background: rgba(11, 16, 32, 0.92);
  border-top: 1px solid rgba(56, 189, 248, 0.2);
}
.msa2-anim-frame {
  width: 100%;
  border-radius: 18px;
  background: #070b17;
  border: 1.5px solid rgba(56, 189, 248, 0.42);
  padding: 10px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
}
.msa2-svg { display: block; width: 100%; height: auto; border-radius: 10px; }
body.anim-off .msa2-svg * { animation: none !important; }
body.anim-off .msa2-svg .msa2-g { opacity: 1 !important; filter: none !important; }
body.anim-off .msa2-svg .msa2-phase-pill { display: none !important; }
body.anim-off .msa2-svg .msa2-static-pill { display: block !important; }
body.anim-off .msa2-svg .msa2-static-pill, body.anim-off .msa2-svg .msa2-final * { opacity: 1 !important; stroke-dashoffset: 0 !important; }
.cv-frame {
  width: 100%;
  border-radius: 18px;
  background: #070b17;
  border: 1.5px solid rgba(56, 189, 248, 0.42);
  padding: 10px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
}
.cv-svg { display: block; width: 100%; height: auto; border-radius: 10px; }
.cv-wide-frame { width: 100%; }
.cv-wide { display: block; width: 100%; height: auto; overflow: visible; }
.cv-wide .frag-audio-btn { font-size: 22px; padding: 8px 22px; }
body.anim-off .cv-svg *, body.anim-off .cv-wide * { animation: none !important; }
body.anim-off .cv-anim { display: none !important; }
body.anim-off .cv-static { display: inline !important; }
/* Diagram layouts */
.diagram-full, .diagram-with-side {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.diag-top { margin-bottom: 18px; }
.diag-top .slide-sub { margin-bottom: 8px; }
.diag-canvas { flex: 1; display: flex; flex-direction: column; justify-content: center; min-height: 0; }
.diag-split {
  flex: 1;
  display: grid;
  grid-template-columns: 0.62fr 1.38fr;
  gap: 32px;
  align-items: center;
  min-height: 0;
}
.diag-main { height: 100%; display: flex; flex-direction: column; justify-content: center; }
/* Visual: Flow */
.vis-flow {
  display: flex;
  align-items: stretch;
  gap: 14px;
  width: 100%;
}
.flow-node {
  flex: 1;
  min-width: 0;
  padding: 24px 20px;
  border-radius: 16px;
  border: 2px solid;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.flow-node-hl { box-shadow: 0 0 28px rgba(34, 211, 238, 0.28); }
.flow-num { font-family: var(--font-mono); font-size: 28px; font-weight: 800; }
.flow-lbl { font-size: 24px; font-weight: 800; line-height: 1.25; color: var(--text-primary); }
.flow-desc { font-size: 19px; line-height: 1.45; color: var(--text-secondary); }
.flow-arrow { align-self: center; font-size: 30px; color: var(--cyan); flex: 0 0 auto; }
.flow-node-with-img { padding: 18px 20px 22px; gap: 14px; }
.flow-img-wrap {
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid rgba(148, 163, 184, 0.25);
  background: #070b14;
  flex-shrink: 0;
}
.flow-img { width: 100%; height: 100%; object-fit: cover; display: block; }
.flow-head { display: flex; align-items: baseline; gap: 12px; }
.flow-node-with-img .flow-num { font-size: 22px; line-height: 1.2; flex-shrink: 0; }
.flow-node-with-img .flow-lbl { font-size: 23px; line-height: 1.25; }
.flow-node-with-img .flow-desc { font-size: 18.5px; line-height: 1.48; }
/* Visual: Compare */
.vis-compare-wrap, .vis-metrics-wrap { display: flex; flex-direction: column; gap: 22px; width: 100%; }
.vis-compare { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
.cmp-card { padding: 30px 32px; border-radius: 18px; border: 2px solid; }
.cmp-tag {
  display: inline-block;
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid;
  font-family: var(--font-mono);
  font-size: 16px;
  font-weight: 800;
  margin-bottom: 14px;
}
.cmp-title { margin: 0 0 18px; font-size: 30px; font-weight: 800; }
.cmp-list { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 14px; }
.cmp-list li { display: flex; align-items: flex-start; gap: 14px; font-size: 22px; line-height: 1.42; color: var(--text-secondary); }
.cmp-list .dot { width: 10px; height: 10px; min-width: 10px; border-radius: 50%; margin-top: 10px; }
.vis-footer {
  padding: 16px 24px;
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.9);
  border: 1.5px solid rgba(56, 189, 248, 0.28);
  font-size: 21px;
  font-weight: 600;
  color: var(--cyan);
  text-align: center;
}
/* Visual: Grid */
.vis-grid { display: grid; gap: 22px; width: 100%; }
.vis-grid.cols-2 { grid-template-columns: repeat(2, 1fr); }
.vis-grid.cols-3 { grid-template-columns: repeat(3, 1fr); }
.grid-card { padding: 26px 28px; border-radius: 16px; border: 2px solid; display: flex; flex-direction: column; gap: 10px; }
.grid-card-hl { box-shadow: 0 0 28px rgba(245, 158, 11, 0.25); }
.grid-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.grid-tag { font-family: var(--font-mono); font-size: 16px; font-weight: 800; letter-spacing: 0.04em; }
.frag-audio-btn {
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid rgba(251, 191, 36, 0.55);
  background: rgba(120, 53, 15, 0.45);
  color: #fde68a;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: transform 0.15s ease, background 0.15s ease, border-color 0.15s ease;
}
.frag-audio-btn:hover { background: rgba(217, 119, 6, 0.45); border-color: #fbbf24; }
.frag-audio-btn.playing { background: rgba(16, 185, 129, 0.32); border-color: #34d399; color: #a7f3d0; }
.grid-title { font-size: 27px; font-weight: 800; line-height: 1.25; color: var(--text-primary); }
.grid-desc { font-size: 20px; line-height: 1.45; color: var(--text-secondary); }
/* Visual: Metrics */
.vis-metrics { display: grid; gap: 24px; }
.vis-metrics.count-2 { grid-template-columns: repeat(2, 1fr); }
.vis-metrics.count-3 { grid-template-columns: repeat(3, 1fr); }
.vis-metrics.count-4 { grid-template-columns: repeat(4, 1fr); }
.metric-card { padding: 34px 28px; border-radius: 18px; border: 2px solid; text-align: center; }
.metric-val { font-size: 52px; font-weight: 800; line-height: 1.15; margin-bottom: 12px; }
.metric-lbl { font-size: 22px; line-height: 1.4; color: var(--text-secondary); }
/* Visual: Architecture */
.vis-arch { display: flex; flex-direction: column; align-items: center; gap: 18px; width: 100%; }
.arch-hub {
  width: 68%;
  padding: 24px 32px;
  border-radius: 18px;
  border: 2px solid;
  text-align: center;
}
.arch-hub-eyebrow { font-family: var(--font-mono); font-size: 15px; font-weight: 800; letter-spacing: 0.1em; margin-bottom: 6px; }
.arch-hub-title { font-size: 32px; font-weight: 800; margin-bottom: 6px; }
.arch-hub-sub { font-size: 20px; color: var(--text-secondary); }
.arch-spokes-line { width: 72%; height: 22px; border-top: 2px solid rgba(34, 211, 238, 0.5); border-left: 2px solid rgba(34, 211, 238, 0.5); border-right: 2px solid rgba(34, 211, 238, 0.5); }
.arch-nodes { width: 100%; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 18px; }
.arch-node { padding: 22px 20px; border-radius: 16px; border: 2px solid; }
.arch-node-title { font-size: 23px; font-weight: 800; margin-bottom: 8px; }
.arch-node-desc { font-size: 19px; line-height: 1.42; color: var(--text-secondary); }
/* Closing */
.closing-layout {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 60px 140px;
}
.closing-logo { height: 84px; width: auto; margin-bottom: 38px; }
.closing-title { margin: 0 0 22px; font-size: 56px; font-weight: 800; line-height: 1.22; max-width: 1400px; }
.closing-sub { margin: 0 0 42px; font-size: 28px; color: var(--text-secondary); max-width: 1200px; line-height: 1.45; }
.closing-cards { display: flex; gap: 28px; flex-wrap: wrap; justify-content: center; }
.closing-chip {
  padding: 18px 28px;
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.92);
  border: 1.5px solid rgba(34, 211, 238, 0.42);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.c-lbl { font-family: var(--font-mono); font-size: 14px; color: var(--cyan); font-weight: 700; letter-spacing: 0.08em; }
.c-val { font-family: var(--font-mono); font-size: 22px; color: var(--text-primary); }
/* HUD Controls */
#hud {
  position: fixed;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 70;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 999px;
  background: rgba(11, 16, 32, 0.88);
  border: 1px solid rgba(56, 189, 248, 0.35);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
  opacity: 0.32;
  transition: opacity 0.2s ease;
}
#hud:hover, #hud:focus-within { opacity: 1; }
.hud-btn {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(30, 41, 59, 0.85);
  color: var(--text-primary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
.hud-btn:hover { border-color: var(--cyan); color: var(--cyan); }
.hud-count { font-family: var(--font-mono); font-size: 13px; padding: 0 8px; color: var(--cyan); font-weight: 700; }
/* Notes Drawer */
#notes-drawer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  height: 210px;
  z-index: 65;
  background: #080d1a;
  border-top: 2px solid rgba(34, 211, 238, 0.45);
  padding: 14px 28px;
  display: none;
  flex-direction: column;
  gap: 10px;
}
body.notes-open #notes-drawer { display: flex; }
body.notes-open #hud { bottom: 222px; opacity: 0.92; }
.notes-head { display: flex; align-items: center; justify-content: space-between; font-size: 14px; color: var(--cyan); font-weight: 700; }
.notes-tools { display: flex; align-items: center; gap: 12px; font-family: var(--font-mono); }
#notes-body {
  flex: 1;
  overflow-y: auto;
  font-size: 16px;
  line-height: 1.6;
  color: var(--text-secondary);
  white-space: pre-wrap;
}
/* Modals */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(5, 8, 17, 0.92);
  display: none;
  flex-direction: column;
  padding: 28px 40px;
}
.modal-overlay.open { display: flex; }
.modal-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.modal-head h2 { margin: 0; font-size: 22px; color: var(--cyan); }
#overview-grid {
  flex: 1;
  overflow-y: auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 16px;
  align-content: start;
}
.ov-card {
  text-align: left;
  padding: 16px;
  border-radius: 12px;
  background: #0f172a;
  border: 1.5px solid rgba(56, 189, 248, 0.25);
  color: var(--text-primary);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ov-card.current, .ov-card:hover { border-color: var(--cyan); }
.ov-num { font-family: var(--font-mono); font-size: 12px; color: var(--cyan); font-weight: 700; }
.ov-title { font-size: 15px; font-weight: 700; line-height: 1.35; }
.help-list { max-width: 680px; margin: 24px auto; width: 100%; display: flex; flex-direction: column; gap: 10px; }
.help-row { display: flex; justify-content: space-between; padding: 12px 16px; border-radius: 10px; background: #0f172a; border: 1px solid rgba(56, 189, 248, 0.2); gap: 20px; }
.help-key { font-family: var(--font-mono); color: var(--cyan); font-weight: 700; }
@media print {
  @page { size: 1920px 1080px; margin: 0; }
  html, body, * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  html, body { width: 1920px; height: auto; overflow: visible !important; background: #0B1020 !important; }
  #viewport { position: static !important; display: block !important; background: none !important; }
  #stage { width: 1920px !important; height: auto !important; transform: none !important; box-shadow: none !important; overflow: visible !important; }
  .slide { position: relative !important; display: block !important; page-break-after: always; break-after: page; }
  .slide:last-child { page-break-after: auto; break-after: auto; }
  .frag { opacity: 1 !important; transform: none !important; }
  .msa2-svg * { animation: none !important; }
  .msa2-svg .msa2-g { opacity: 1 !important; filter: none !important; }
  .msa2-svg .msa2-phase-pill, .msa2-svg .msa2-req-dot, .msa2-svg .msa2-kv-1, .msa2-svg .msa2-kv-2, .msa2-svg .msa2-jit-dot { display: none !important; }
  .msa2-svg .msa2-static-pill { display: block !important; }
  .msa2-svg .msa2-static-pill, .msa2-svg .msa2-final * { opacity: 1 !important; stroke-dashoffset: 0 !important; }
  .cv-svg *, .cv-wide * { animation: none !important; }
  .cv-anim { display: none !important; }
  .cv-static { display: inline !important; }
  #hud, #notes-drawer, #top-progress-hit, .modal-overlay, .cover-video, .btn-replay-intro, .frag-audio-btn { display: none !important; }
}
"""


JS_TEMPLATE = """
(function () {
  const ASSETS = __ASSETS_JSON__;
  const VIDEOS = __VIDEOS_JSON__;
  const AUDIOS = __AUDIOS_JSON__;
  const NOTES = __NOTES_JSON__;
  const PEER_FILE = __PEER_JSON__;
  const UI = __UI_JSON__;

  let activeAudio = null;
  let activeAudioEl = null;

  function setAudioBtnState(el, playing) {
    const btn = el?.querySelector?.(".frag-audio-btn");
    if (!btn) return;
    btn.classList.toggle("playing", playing);
    btn.innerHTML = playing ? (btn.dataset.labelStop || "Stop") : (btn.dataset.labelPlay || "Play");
  }

  function stopAllAudio() {
    if (activeAudio) {
      try {
        activeAudio.pause();
        activeAudio.currentTime = 0;
      } catch (_) {}
      activeAudio = null;
    }
    if (activeAudioEl) {
      setAudioBtnState(activeAudioEl, false);
      activeAudioEl = null;
    }
  }

  function playAudioFor(el) {
    const key = el?.dataset?.audioAsset;
    const src = (key && AUDIOS[key]) || el?.dataset?.audioSrc;
    if (!src) return;
    stopAllAudio();
    const audio = new Audio(src);
    activeAudio = audio;
    activeAudioEl = el;
    setAudioBtnState(el, true);
    audio.addEventListener("ended", () => {
      if (activeAudio === audio) stopAllAudio();
    });
    audio.play?.().catch(() => {
      if (activeAudio === audio) stopAllAudio();
    });
  }

  document.querySelectorAll("img[data-asset]").forEach((img) => {
    const k = img.getAttribute("data-asset");
    if (k && ASSETS[k]) img.src = ASSETS[k];
  });
  document.querySelectorAll("video[data-video-asset]").forEach((vid) => {
    const k = vid.getAttribute("data-video-asset");
    if (k && VIDEOS[k]) vid.src = VIDEOS[k];
  });

  const slides = Array.from(document.querySelectorAll(".slide"));
  const total = slides.length;
  let current = 0;
  let animOn = true;
  let notesOpen = false;
  let overviewOpen = false;
  let helpOpen = false;
  let timerSec = 0;

  const stage = document.getElementById("stage");
  const counterEl = document.getElementById("hud-counter");
  const progressBar = document.getElementById("top-progress-bar");
  const progressHit = document.getElementById("top-progress-hit");
  const notesBody = document.getElementById("notes-body");
  const animBtn = document.getElementById("btn-anim");
  const overviewModal = document.getElementById("overview-modal");
  const helpModal = document.getElementById("help-modal");
  const timerEl = document.getElementById("presenter-timer");

  function fitStage() {
    const topPad = 0;
    const availW = window.innerWidth;
    const availH = Math.max(240, window.innerHeight - (notesOpen ? 210 : 0) - topPad);
    const scale = Math.min(availW / 1920, availH / 1080);
    stage.style.transform = `scale(${scale.toFixed(4)})`;
  }

  function fragsOf(idx) {
    return Array.from(slides[idx].querySelectorAll(".frag"))
      .map((el, domIdx) => ({ el, order: Number(el.dataset.fragOrder || 0), domIdx }))
      .sort((a, b) => a.order - b.order || a.domIdx - b.domIdx)
      .map((item) => item.el);
  }

  function replayCoverVideo() {
    const v = slides[0]?.querySelector("video.cover-video");
    if (!v) return;
    try { v.currentTime = 0; } catch (_) {}
    v.play?.().catch(() => {});
  }

  function showSlide(idx, revealAll = false) {
    stopAllAudio();
    current = Math.max(0, Math.min(total - 1, idx));
    slides.forEach((s, i) => s.classList.toggle("active", i === current));
    fragsOf(current).forEach((el, i) => {
      el.classList.toggle("visible", !animOn || revealAll || i === 0);
    });
    if (current === 0) replayCoverVideo();
    if (!animOn && !revealAll) {
      const autoAud = slides[current].querySelector("[data-audio-asset], [data-audio-src]");
      if (autoAud) playAudioFor(autoAud);
    }
    counterEl.textContent = `${String(current + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    progressBar.style.width = `${(((current + 1) / Math.max(1, total)) * 100).toFixed(2)}%`;
    notesBody.textContent = NOTES[current] || UI.no_notes;
    history.replaceState(null, "", `#slide-${current + 1}`);
    document.querySelectorAll(".ov-card").forEach((c, i) => c.classList.toggle("current", i === current));
  }

  function nextStep(skipBuilds = false) {
    if (!skipBuilds && animOn) {
      const hidden = fragsOf(current).find((el) => !el.classList.contains("visible"));
      if (hidden) {
        hidden.classList.add("visible");
        if (hidden.dataset.audioAsset || hidden.dataset.audioSrc) playAudioFor(hidden);
        return;
      }
    }
    if (current < total - 1) showSlide(current + 1, false);
  }

  function prevStep(skipBuilds = false) {
    if (!skipBuilds && animOn) {
      const shown = fragsOf(current).filter((el) => el.classList.contains("visible"));
      if (shown.length > 1) {
        const lastEl = shown[shown.length - 1];
        lastEl.classList.remove("visible");
        if (lastEl === activeAudioEl) stopAllAudio();
        return;
      }
    }
    if (current > 0) showSlide(current - 1, true);
  }

  function toggleOverview(force) {
    overviewOpen = typeof force === "boolean" ? force : !overviewOpen;
    overviewModal.classList.toggle("open", overviewOpen);
    if (overviewOpen) toggleHelp(false);
  }

  function toggleNotes(force) {
    notesOpen = typeof force === "boolean" ? force : !notesOpen;
    document.body.classList.toggle("notes-open", notesOpen);
    fitStage();
  }

  function toggleHelp(force) {
    helpOpen = typeof force === "boolean" ? force : !helpOpen;
    helpModal.classList.toggle("open", helpOpen);
    if (helpOpen) toggleOverview(false);
  }

  function toggleAnim() {
    animOn = !animOn;
    document.body.classList.toggle("anim-off", !animOn);
    animBtn.textContent = animOn ? UI.anim_on : UI.anim_off;
    showSlide(current, !animOn);
  }

  function switchLang() {
    if (!PEER_FILE) return;
    window.location.href = `${PEER_FILE}#slide-${current + 1}`;
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }

  window.toggleOverview = toggleOverview;
  window.toggleNotes = toggleNotes;

  document.getElementById("btn-replay-intro")?.addEventListener("click", replayCoverVideo);
  document.querySelectorAll(".frag-audio-btn").forEach((btn) => {
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const card = btn.closest("[data-audio-asset], [data-audio-src]");
      if (!card) return;
      if (activeAudioEl === card && activeAudio) stopAllAudio();
      else playAudioFor(card);
    });
  });
  document.getElementById("btn-prev").addEventListener("click", () => prevStep(true));
  document.getElementById("btn-next").addEventListener("click", () => nextStep(false));
  document.getElementById("btn-overview").addEventListener("click", () => toggleOverview());
  document.getElementById("btn-notes").addEventListener("click", () => toggleNotes());
  animBtn.addEventListener("click", toggleAnim);
  document.getElementById("btn-lang").addEventListener("click", switchLang);
  document.getElementById("btn-print").addEventListener("click", () => window.print());
  document.getElementById("btn-fs").addEventListener("click", toggleFullscreen);
  document.getElementById("btn-help").addEventListener("click", () => toggleHelp());
  document.getElementById("btn-close-ov").addEventListener("click", () => toggleOverview(false));
  document.getElementById("btn-close-help").addEventListener("click", () => toggleHelp(false));
  document.getElementById("btn-timer-reset").addEventListener("click", () => { timerSec = 0; });

  document.querySelectorAll(".ov-card, .agenda-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-jump") || "0", 10);
      toggleOverview(false);
      showSlide(idx, false);
    });
  });

  progressHit.addEventListener("click", (ev) => {
    const ratio = ev.clientX / Math.max(1, window.innerWidth);
    showSlide(Math.floor(ratio * total), false);
  });

  document.addEventListener("keydown", (ev) => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    const k = ev.key;
    if (k === "Escape") {
      if (overviewOpen) toggleOverview(false);
      else if (helpOpen) toggleHelp(false);
      else toggleOverview(true);
      return;
    }
    if (k === "?" || (k === "/" && ev.shiftKey)) { toggleHelp(); return; }
    if (overviewOpen || helpOpen) return;
    if (k === "ArrowRight" || k === " " || k === "PageDown") { ev.preventDefault(); nextStep(ev.shiftKey); }
    else if (k === "ArrowLeft" || k === "PageUp") { ev.preventDefault(); prevStep(ev.shiftKey); }
    else if (k === "Home") { ev.preventDefault(); showSlide(0, false); }
    else if (k === "End") { ev.preventDefault(); showSlide(total - 1, false); }
    else if (k === "g" || k === "G") { toggleOverview(); }
    else if (k === "n" || k === "N" || k === "s" || k === "S") { toggleNotes(); }
    else if (k === "a" || k === "A") { toggleAnim(); }
    else if (k === "l" || k === "L") { switchLang(); }
    else if (k === "f" || k === "F") { toggleFullscreen(); }
    else if (k === "p" || k === "P") { window.print(); }
    else if ((k === "r" || k === "R") && current === 0) { replayCoverVideo(); }
  });

  let touchX = null;
  window.addEventListener("touchstart", (e) => { touchX = e.changedTouches[0]?.clientX ?? null; }, { passive: true });
  window.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? touchX) - touchX;
    touchX = null;
    if (dx < -50) nextStep(true);
    else if (dx > 50) prevStep(true);
  }, { passive: true });

  setInterval(() => {
    timerSec += 1;
    const m = String(Math.floor(timerSec / 60)).padStart(2, "0");
    const s = String(timerSec % 60).padStart(2, "0");
    timerEl.textContent = `${m}:${s}`;
  }, 1000);

  window.addEventListener("resize", fitStage);
  fitStage();

  const match = /^#slide-(\\d+)$/.exec(window.location.hash);
  const startIdx = match ? Math.max(0, Math.min(total - 1, parseInt(match[1], 10) - 1)) : 0;
  showSlide(startIdx, false);
})();
"""


def build_html(deck: dict, lang: str, out_path: Path, peer_file: str | None, embed: bool, root: Path) -> None:
    embedded, rel_map = collect_assets(deck, root, out_path, embed)
    video_embedded, video_rel_map = collect_videos(deck, root, out_path, embed)
    audio_embedded, audio_rel_map = collect_audios(deck, root, out_path, embed)
    slides = deck.get("slides", [])
    total = len(slides)
    meta = deck.get("meta", {})
    doc_title = esc(pick(meta, "title", lang, "Presentation"))
    ui = UI_STRINGS[lang]

    # Map chapter_num -> first non-cover slide index for clickable Agenda jump
    chapter_first_slide: dict[int, int] = {}
    for i, sl in enumerate(slides):
        cnum = sl.get("chapter_num")
        if cnum is not None and cnum not in chapter_first_slide:
            chapter_first_slide[int(cnum)] = i

    slides_html = "".join(
        render_slide_body(
            sl,
            i,
            total,
            deck,
            lang,
            embed,
            rel_map,
            video_embedded,
            video_rel_map,
            audio_embedded,
            audio_rel_map,
            chapter_first_slide,
        )
        for i, sl in enumerate(slides)
    )
    notes_list = [str(pick(sl, "notes", lang, "")) for sl in slides]

    ov_cards = "".join(
        f'<button type="button" class="ov-card" data-jump="{i}">'
        f'<div class="ov-num">{i + 1:02d} · {esc(pick(sl, "kicker", lang) or sl.get("layout", "").upper())}</div>'
        f'<div class="ov-title">{esc(pick(sl, "title", lang))}</div>'
        "</button>"
        for i, sl in enumerate(slides)
    )

    help_rows = "".join(
        f'<div class="help-row"><span class="help-key">{esc(k)}</span><span>{esc(v)}</span></div>'
        for k, v in ui["shortcuts"]
    )

    lang_btn = (
        f'<button type="button" class="hud-btn" id="btn-lang">{esc(ui["switch_lang"])}</button>'
        if peer_file
        else '<button type="button" class="hud-btn" id="btn-lang" style="display:none;"></button>'
    )

    js = (
        JS_TEMPLATE.replace("__ASSETS_JSON__", json.dumps(embedded, ensure_ascii=True))
        .replace("__VIDEOS_JSON__", json.dumps(video_embedded, ensure_ascii=True))
        .replace("__AUDIOS_JSON__", json.dumps(audio_embedded, ensure_ascii=True))
        .replace("__NOTES_JSON__", json.dumps(notes_list, ensure_ascii=False))
        .replace("__PEER_JSON__", json.dumps(peer_file or "", ensure_ascii=True))
        .replace("__UI_JSON__", json.dumps(ui, ensure_ascii=False))
    )

    page = f"""<!DOCTYPE html>
<html lang="{"zh-Hant-TW" if lang == "zh" else "en-US"}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>{doc_title}</title>
<style>{CSS}</style>
</head>
<body>
<div id="top-progress-hit" title="Jump"><div id="top-progress-bar"></div></div>
<main id="viewport">
  <div id="stage">{slides_html}</div>
</main>
<nav id="hud" aria-label="Presentation Controls">
  <button type="button" class="hud-btn" id="btn-prev">{esc(ui["prev"])}</button>
  <span class="hud-count" id="hud-counter">01 / {total:02d}</span>
  <button type="button" class="hud-btn" id="btn-next">{esc(ui["next"])}</button>
  <button type="button" class="hud-btn" id="btn-overview">{esc(ui["overview"])}</button>
  <button type="button" class="hud-btn" id="btn-notes">{esc(ui["notes"])}</button>
  <button type="button" class="hud-btn" id="btn-anim">{esc(ui["anim_on"])}</button>
  {lang_btn}
  <button type="button" class="hud-btn" id="btn-print">{esc(ui["print_pdf"])}</button>
  <button type="button" class="hud-btn" id="btn-fs">{esc(ui["fullscreen"])}</button>
  <button type="button" class="hud-btn" id="btn-help">{esc(ui["help"])}</button>
</nav>
<aside id="notes-drawer">
  <div class="notes-head">
    <span>{esc(ui["notes_title"])}</span>
    <div class="notes-tools">
      <span id="presenter-timer">00:00</span>
      <button type="button" class="hud-btn" id="btn-timer-reset">{esc(ui["timer_reset"])}</button>
    </div>
  </div>
  <div id="notes-body"></div>
</aside>
<div id="overview-modal" class="modal-overlay">
  <div class="modal-head">
    <h2>{esc(ui["overview_title"])}</h2>
    <button type="button" class="hud-btn" id="btn-close-ov">{esc(ui["close"])}</button>
  </div>
  <div id="overview-grid">{ov_cards}</div>
</div>
<div id="help-modal" class="modal-overlay">
  <div class="modal-head">
    <h2>{esc(ui["help_title"])}</h2>
    <button type="button" class="hud-btn" id="btn-close-help">{esc(ui["close"])}</button>
  </div>
  <div class="help-list">{help_rows}</div>
</div>
<script>{js}</script>
</body>
</html>
"""
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(page, encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description="Build Plan C interactive HTML5 presentation deck")
    parser.add_argument("--deck", required=True, help="Input slides.json path")
    parser.add_argument("--lang", choices=["zh", "en"], required=True, help="Target deck language")
    parser.add_argument("--output", required=True, help="Output HTML file path")
    parser.add_argument("--peer-file", default=None, help="Filename of paired language HTML for L shortcut")
    parser.add_argument("--embed-assets", dest="embed_assets", action="store_true", default=True)
    parser.add_argument("--no-embed-assets", dest="embed_assets", action="store_false")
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
    build_html(deck, args.lang, out_path, args.peer_file, args.embed_assets, root)
    size_kb = out_path.stat().st_size / 1024
    print(f"Built HTML ({args.lang}): {out_path} ({size_kb:.1f} KB, {len(deck.get('slides', []))} slides)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
