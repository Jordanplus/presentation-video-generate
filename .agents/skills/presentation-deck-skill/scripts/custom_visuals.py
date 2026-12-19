#!/usr/bin/env python3
"""Hand-drawn animated SVG visuals for presentation decks (bilingual zh / en).

Each renderer returns one inline <svg>. Conventions shared with build_web_deck.py:
- The base (non-animated) style of every element is its final, fully revealed state,
  so print / PDF and the "animation off" mode show the complete diagram.
- `.cv-anim` elements exist only while animating (moving tokens, cycling pills);
  `.cv-static` elements replace them in print / animation-off / fallback images.
- Wide diagram visuals use `.frag` groups so the presenter reveals them step by step.
  A `.frag` group must not carry a `transform` attribute (the CSS transform of the
  build-in animation would override it); nest an inner <g> when an offset is needed.
"""

from __future__ import annotations

import html

FONT_CSS = (
    '.cv-t { font-family: "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif; }'
    ' .cv-m { font-family: "JetBrains Mono", "SF Mono", Consolas, monospace; }'
)


def esc(text: object) -> str:
    return html.escape("" if text is None else str(text), quote=True)


def kf(name: str, stops: list[tuple[float, str]]) -> str:
    """Build an @keyframes rule from (percent, declarations) stops."""
    body = " ".join(f"{p:.2f}% {{ {css} }}" for p, css in stops)
    return f"@keyframes {name} {{ {body} }}"


def mode_css(animated: bool) -> str:
    return ".cv-static { display: none; }" if animated else ".cv-anim { display: none; }"


def frag_cls(animated: bool) -> str:
    return "frag" if animated else ""


# ---------------------------------------------------------------------------
# 1. From software to the whole system (wide diagram, step-by-step builds)
# ---------------------------------------------------------------------------
def render_sw_system_leap_svg(lang: str, animated: bool = True) -> str:
    zh = lang == "zh"
    fr = frag_cls(animated)
    layers = [
        ("使用情境與需求", "自駕車、機器人、氣象預報、雲端服務", "Use Cases & Requirements", "AVs, robots, weather forecasts, cloud"),
        ("AI 模型與應用軟體", "C++／Python、演算法、資料流", "AI Models & Applications", "C++ / Python, algorithms, dataflow"),
        ("框架、Runtime、編譯器", "PyTorch、LLVM、排程與平行化", "Frameworks, Runtimes, Compilers", "PyTorch, LLVM, scheduling, parallelism"),
        ("作業系統、驅動程式、虛擬平台", "記憶體管理、中斷、DMA、軟硬體介面", "OS, Drivers & Virtual Platforms", "Memory mgmt, interrupts, DMA, HW/SW interface"),
        ("計算機架構", "ISA、CPU／GPU／NPU、快取與 HBM", "Computer Architecture", "ISA, CPU / GPU / NPU, caches & HBM"),
        ("晶片與 SoC", "RTL、驗證、實體實作、PPA", "Silicon & SoC", "RTL, verification, implementation, PPA"),
        ("物理世界", "感測器、功耗散熱、功能安全", "The Physical World", "Sensors, power & thermal, functional safety"),
    ]
    zone = ["sw", "sw", "sw", "mid", "hw", "hw", "hw"]
    zone_stroke = {"sw": "rgba(34,211,238,0.55)", "mid": "rgba(129,140,248,0.75)", "hw": "rgba(16,185,129,0.55)"}
    zone_title = {"sw": "#A5F3FC", "mid": "#C7D2FE", "hw": "#A7F3D0"}
    t = {
        "past_h": "過去：單點實作" if zh else "Before: Writing One Snippet",
        "past_cap": "把需求翻成語法 · 只對自己那段負責" if zh else "Specs → syntax · own one snippet",
        "you": "你寫的那段程式" if zh else "your snippet",
        "ai_pill": "AI 已能快速寫出這一段 → 價值往兩端移動" if zh else "AI writes this now → value moves outward",
        "up_t": "上承軟體" if zh else "Up into Software",
        "up_s": "需求、AI 模型、應用負載" if zh else "Needs, AI models, workloads",
        "cs_t": "資工人的主場" if zh else "CS Home Turf",
        "cs_s": "軟硬體交界" if zh else "the HW/SW boundary",
        "dn_t": "下接硬體" if zh else "Down into Hardware",
        "dn_s": "架構、晶片、物理限制" if zh else "Architecture, silicon, physics",
        "sa_h": "System Architect 的完整系統考量" if zh else "What a System Architect Weighs",
        "big1": "從「寫對一段程式」" if zh else "From writing one snippet right",
        "big2": "→「為整個系統做取捨」" if zh else "→ making whole-system trade-offs",
        "foot": (
            "接下來：從 AI 驅動晶片設計，看「上承軟體、下接硬體」在產業裡怎麼落實"
            if zh
            else "Next: how AI-driven chip design makes this leap real in industry"
        ),
    }
    chips = [
        ("效能與延遲", "吞吐量、尾端延遲、即時性", "Performance & Latency", "Throughput, tail latency"),
        ("記憶體與頻寬", "資料怎麼流、放在哪一層", "Memory & Bandwidth", "Data placement & flow"),
        ("功耗與散熱", "每瓦效能、電池、散熱上限", "Power & Thermal", "Perf/W, battery, heat"),
        ("資訊安全", "信任根、隔離、攻防驗證", "Security", "Root of trust, isolation"),
        ("功能安全", "故障偵測、安全降級", "Functional Safety", "Fault detection, safe state"),
        ("成本與時程", "面積、良率、上市時間", "Cost & Schedule", "Area, yield, time to market"),
    ]
    chip_acc = ["#22D3EE", "#60A5FA", "#F59E0B", "#F87171", "#34D399", "#A78BFA"]

    anim = ""
    if animated:
        anim = (
            kf("cvLeapPulse", [(0, "stroke-opacity: 1;"), (50, "stroke-opacity: 0.25;"), (100, "stroke-opacity: 1;")])
            + kf("cvLeapRide", [(0, "transform: translateY(0px);"), (50, "transform: translateY(576px);"), (100, "transform: translateY(0px);")])
            + " .cvl-pulse { animation: cvLeapPulse 1.6s infinite ease-in-out; }"
            + " .cvl-ride { animation: cvLeapRide 6s infinite ease-in-out; }"
        )

    sx, sw_, lh, gap = 640, 480, 72, 12
    parts: list[str] = []
    for i, (tz, sz, te, se) in enumerate(layers):
        y = 20 + i * (lh + gap)
        title, sub = (tz, sz) if zh else (te, se)
        z = zone[i]
        parts.append(
            f'<rect x="{sx}" y="{y}" width="{sw_}" height="{lh}" rx="12" fill="rgba(15,23,42,0.94)" '
            f'stroke="{zone_stroke[z]}" stroke-width="2"/>'
            f'<text x="{sx + 24}" y="{y + 31}" class="cv-t" font-size="23" font-weight="800" fill="{zone_title[z]}">{esc(title)}</text>'
            f'<text x="{sx + 24}" y="{y + 57}" class="cv-t" font-size="16.5" fill="#94A3B8">{esc(sub)}</text>'
        )
    stack = "".join(parts)

    code = ["def handle(req):", "    data = parse(req)", "    return compute(data)"]
    code_txt = "".join(
        f'<text x="40" y="{190 + k * 30}" class="cv-m" font-size="18" fill="#FDE68A" xml:space="preserve">{esc(c)}</text>'
        for k, c in enumerate(code)
    )
    y1 = 20 + (lh + gap)
    step0 = (
        f'<g class="{fr}">'
        '<rect x="0" y="110" width="400" height="220" rx="16" fill="rgba(120,53,15,0.30)" stroke="#F59E0B" stroke-width="2"/>'
        f'<text x="24" y="148" class="cv-t" font-size="22" font-weight="800" fill="#FCD34D">{esc(t["past_h"])}</text>'
        '<rect x="20" y="166" width="360" height="98" rx="10" fill="#0B1020" stroke="rgba(245,158,11,0.35)"/>'
        f"{code_txt}"
        f'<text x="24" y="304" class="cv-t" font-size="15.5" fill="#E2E8F0">{esc(t["past_cap"])}</text>'
        f'<path d="M400,146 L634,{y1 + 36}" stroke="#F59E0B" stroke-width="2.4" stroke-dasharray="7 5" fill="none"/>'
        f'<rect x="{sx - 4}" y="{y1 - 4}" width="{sw_ + 8}" height="{lh + 8}" rx="14" fill="none" stroke="#F59E0B" stroke-width="4" class="cvl-pulse"/>'
        f'<rect x="{sx + sw_ - 170}" y="{y1 + 8}" width="156" height="28" rx="14" fill="rgba(120,53,15,0.85)" stroke="#F59E0B"/>'
        f'<text x="{sx + sw_ - 92}" y="{y1 + 27}" text-anchor="middle" class="cv-t" font-size="14" font-weight="700" fill="#FDE68A">{esc(t["you"])}</text>'
        "</g>"
    )

    step1 = (
        f'<g class="{fr}">'
        '<path d="M624,26 L612,26 L612,326 L624,326" fill="none" stroke="#22D3EE" stroke-width="4"/>'
        '<path d="M602,40 L612,18 L622,40 Z" fill="#22D3EE"/>'
        f'<text x="596" y="58" text-anchor="end" class="cv-t" font-size="28" font-weight="800" fill="#22D3EE">{esc(t["up_t"])}</text>'
        f'<text x="596" y="88" text-anchor="end" class="cv-t" font-size="16.5" fill="#CBD5E1">{esc(t["up_s"])}</text>'
        '<rect x="424" y="280" width="172" height="58" rx="29" fill="rgba(49,46,129,0.85)" stroke="#818CF8" stroke-width="2"/>'
        f'<text x="510" y="305" text-anchor="middle" class="cv-t" font-size="18" font-weight="800" fill="#E0E7FF">{esc(t["cs_t"])}</text>'
        f'<text x="510" y="327" text-anchor="middle" class="cv-t" font-size="14.5" fill="#C7D2FE">{esc(t["cs_s"])}</text>'
        f'<line x1="596" y1="309" x2="{sx - 2}" y2="309" stroke="#818CF8" stroke-width="3"/>'
        '<rect x="0" y="350" width="400" height="44" rx="22" fill="rgba(127,29,29,0.55)" stroke="#F87171" stroke-width="1.6"/>'
        f'<text x="200" y="378" text-anchor="middle" class="cv-t" font-size="15.5" font-weight="700" fill="#FECACA">{esc(t["ai_pill"])}</text>'
        "</g>"
    )

    step2 = (
        f'<g class="{fr}">'
        '<path d="M624,362 L612,362 L612,590 L624,590" fill="none" stroke="#34D399" stroke-width="4"/>'
        '<path d="M602,576 L612,598 L622,576 Z" fill="#34D399"/>'
        f'<text x="596" y="540" text-anchor="end" class="cv-t" font-size="28" font-weight="800" fill="#34D399">{esc(t["dn_t"])}</text>'
        f'<text x="596" y="570" text-anchor="end" class="cv-t" font-size="16.5" fill="#CBD5E1">{esc(t["dn_s"])}</text>'
        "</g>"
    )

    chip_parts: list[str] = []
    for k, (tz, sz, te, se) in enumerate(chips):
        col, row = k % 2, k // 2
        cx, cy = 1190 + col * 300, 64 + row * 106
        ttl, sub = (tz, sz) if zh else (te, se)
        acc = chip_acc[k]
        chip_parts.append(
            f'<rect x="{cx}" y="{cy}" width="286" height="92" rx="14" fill="rgba(15,23,42,0.94)" stroke="{acc}" stroke-width="2"/>'
            f'<rect x="{cx}" y="{cy}" width="8" height="92" rx="4" fill="{acc}"/>'
            f'<text x="{cx + 24}" y="{cy + 38}" class="cv-t" font-size="20" font-weight="800" fill="#F8FAFC">{esc(ttl)}</text>'
            f'<text x="{cx + 24}" y="{cy + 68}" class="cv-t" font-size="15" fill="#CBD5E1">{esc(sub)}</text>'
        )
    step3 = (
        f'<g class="{fr}">'
        f'<rect x="{sx - 10}" y="10" width="{sw_ + 20}" height="596" rx="18" fill="none" stroke="#22D3EE" stroke-width="2.5" stroke-dasharray="10 6"/>'
        '<defs><linearGradient id="cvlSpan" x1="0" y1="0" x2="0" y2="1">'
        '<stop offset="0%" stop-color="#22D3EE"/><stop offset="50%" stop-color="#818CF8"/><stop offset="100%" stop-color="#34D399"/>'
        "</linearGradient></defs>"
        '<path d="M1128,20 L1144,20 L1144,596 L1128,596" fill="none" stroke="url(#cvlSpan)" stroke-width="5"/>'
        '<g class="cv-anim cvl-ride"><circle cx="1144" cy="20" r="9" fill="#F8FAFC" stroke="#22D3EE" stroke-width="3"/></g>'
        f'<text x="1190" y="44" class="cv-t" font-size="22" font-weight="800" fill="#F8FAFC">{esc(t["sa_h"])}</text>'
        f'{"".join(chip_parts)}'
        '<rect x="1190" y="396" width="586" height="200" rx="18" fill="rgba(8,51,68,0.70)" stroke="#22D3EE" stroke-width="2.4"/>'
        f'<text x="1483" y="482" text-anchor="middle" class="cv-t" font-size="28" font-weight="800" fill="#F8FAFC">{esc(t["big1"])}</text>'
        f'<text x="1483" y="532" text-anchor="middle" class="cv-t" font-size="28" font-weight="800" fill="#67E8F9">{esc(t["big2"])}</text>'
        '<rect x="0" y="626" width="1776" height="60" rx="16" fill="rgba(15,23,42,0.94)" stroke="rgba(56,189,248,0.45)" stroke-width="1.6"/>'
        f'<text x="888" y="665" text-anchor="middle" class="cv-t" font-size="23" font-weight="700" fill="#22D3EE">{esc(t["foot"])}</text>'
        "</g>"
    )

    css = FONT_CSS + " " + mode_css(animated) + " " + anim
    return (
        f'<svg class="cv-wide" viewBox="-4 -4 1784 708" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" '
        f'aria-label="{esc(t["big1"] + t["big2"])}"><defs><style>{css}</style></defs>'
        f"{stack}{step0}{step1}{step2}{step3}</svg>"
    )


# ---------------------------------------------------------------------------
# 2. Supercomputer architecture for weather workloads (Fugaku A64FX)
# ---------------------------------------------------------------------------
def render_hpc_weather_svg(lang: str, animated: bool = True) -> str:
    zh = lang == "zh"
    t = {
        "title": "為氣象資料設計的超級電腦：富岳 A64FX 的架構取捨" if zh else "A Supercomputer Built for Weather Data: Fugaku A64FX",
        "eyebrow": "WORKLOAD → ARCHITECTURE",
        "p1": "① 先看工作負載：氣象 3D 網格 stencil，每點只讀鄰居、算得少、搬得多 → 瓶頸是記憶體頻寬"
        if zh
        else "① Workload first: weather stencils read neighbors, compute little, move a lot → bandwidth-bound",
        "p2": "② 一個 cluster（CMG）＝12 核共用 8 MiB L2，每個 CMG 配一顆 HBM2：每組核心都有近端頻寬"
        if zh
        else "② Each cluster (CMG): 12 cores share an 8 MiB L2 and a local HBM2 stack",
        "p3": "③ 每核 L1 指令／資料各 64 KiB ＋ 512-bit SVE：在 L1 做 tile blocking，餵飽向量單元"
        if zh
        else "③ Per core: 64 KiB L1-I + 64 KiB L1-D + 512-bit SVE; tile blocking keeps vectors fed",
        "p4": "④ 不放 L3：資料量遠大於任何 L3，把面積與功耗換成 HBM2，頻寬約 1 TB/s"
        if zh
        else "④ No L3: fields dwarf any L3, so the budget goes to HBM2 at ~1 TB/s instead",
        "static": "氣象 stencil 吃頻寬 → 12 核一組共用 L2、每組配一顆 HBM2、不放 L3"
        if zh
        else "Bandwidth-bound stencils → 12-core clusters sharing L2, one HBM2 per cluster, no L3",
        "wx_t": "氣象模式 · 3D 網格" if zh else "Weather Model · 3D Grid",
        "wx_l": (["每個格點讀取", "上下左右前後鄰居", "運算少、搬資料多"] if zh else ["Each cell reads its", "6 neighbors: little", "math, lots of data"]),
        "wx_b": "→ 瓶頸在頻寬" if zh else "→ bandwidth-bound",
        "chip": "A64FX：4 個 CMG，經 Ring NoC 互連" if zh else "A64FX: 4 CMGs on a ring NoC",
        "l3": "L3：不放 ✕" if zh else "L3: none ✕",
        "cmg": "CMG {n} · 12 核" if zh else "CMG {n} · 12 cores",
        "l2": "L2 8 MiB · 12 核共用" if zh else "L2 8 MiB · shared by 12",
        "bw": "↔ HBM2 · 256 GB/s",
        "legend": "▣ 每核：L1 指令／資料快取各 64 KiB · 512-bit SVE × 2 組 FMA 單元"
        if zh
        else "▣ Per core: 64 KiB L1-I + 64 KiB L1-D · 512-bit SVE × 2 FMA pipes",
        "l_tag": "大 L3 路線（同期 64 核伺服器 CPU）" if zh else "BIG-L3 PATH (64-CORE SERVER CPU, SAME ERA)",
        "l_t": "256 MB L3 ＋ 8 通道 DDR4" if zh else "256 MB L3 + 8-channel DDR4",
        "l_bw": "≈ 205 GB/s",
        "l_1": "≈ 0.09 Byte/FLOP" if zh else "≈ 0.09 B/FLOP",
        "l_2": "適合反覆讀同一批資料的商用負載" if zh else "Suits reuse-heavy enterprise workloads",
        "r_tag": "HBM 路線（富岳 A64FX）" if zh else "HBM PATH (FUGAKU A64FX)",
        "r_t": "無 L3 · 32 MiB L2 ＋ 4 顆 HBM2" if zh else "No L3 · 32 MiB L2 + 4 × HBM2",
        "r_bw": "≈ 1,024 GB/s",
        "r_1": "≈ 0.3 Byte/FLOP（約 3 倍以上）" if zh else "≈ 0.3 B/FLOP (3×+)",
        "r_2": "代價：每節點 32 GiB → 靠 158,976 節點擴展" if zh else "Cost: 32 GiB/node → scale out to 158,976 nodes",
    }

    T = 20.0
    def P(s: float) -> float:
        return max(0.0, min(100.0, s / T * 100))

    def focus(name: str, i: int, glow: str) -> str:
        a, b = i * 5.0, i * 5.0 + 5.0
        stops = [(0, "opacity: 0.42; filter: none;")]
        if a > 0:
            stops.append((P(a - 0.01), "opacity: 0.42; filter: none;"))
        stops += [
            (P(a + 0.4), f"opacity: 1; filter: drop-shadow(0 0 10px {glow});"),
            (P(b - 0.4), f"opacity: 1; filter: drop-shadow(0 0 10px {glow});"),
            (P(b), "opacity: 0.42; filter: none;"),
            (100, "opacity: 0.42; filter: none;"),
        ]
        return kf(name, stops)

    def pill(name: str, i: int) -> str:
        a, b = i * 5.0, i * 5.0 + 5.0
        stops = [(0, "opacity: %d;" % (1 if i == 0 else 0))]
        if a > 0:
            stops += [(P(a - 0.01), "opacity: 0;"), (P(a + 0.25), "opacity: 1;")]
        stops += [(P(b - 0.25), "opacity: 1;"), (P(b), "opacity: 0;"), (100, "opacity: 0;")]
        return kf(name, stops)

    anim = ""
    if animated:
        anim = (
            focus("hpcF1", 0, "rgba(251,191,36,0.85)")
            + focus("hpcF2", 1, "rgba(34,211,238,0.85)")
            + focus("hpcF3", 2, "rgba(129,140,248,0.95)")
            + focus("hpcF4", 3, "rgba(52,211,153,0.85)")
            + "".join(pill(f"hpcP{i + 1}", i) for i in range(4))
            + kf("hpcPkL", [(0, "opacity: 0; transform: translate(0px, 0px);"), (8, "opacity: 1;"), (62, "opacity: 1; transform: translate(166px, 0px);"), (92, "opacity: 1; transform: translate(166px, -32px);"), (100, "opacity: 0; transform: translate(166px, -32px);")])
            + kf("hpcPkR", [(0, "opacity: 0; transform: translate(0px, 0px);"), (8, "opacity: 1;"), (62, "opacity: 1; transform: translate(-168px, 0px);"), (92, "opacity: 1; transform: translate(-168px, -32px);"), (100, "opacity: 0; transform: translate(-168px, -32px);")])
            + " .hpc-f1 { animation: hpcF1 20s infinite ease-in-out; }"
            " .hpc-f2 { animation: hpcF2 20s infinite ease-in-out; }"
            " .hpc-f3 { animation: hpcF3 20s infinite ease-in-out; }"
            " .hpc-f4 { animation: hpcF4 20s infinite ease-in-out; }"
            " .hpc-p1 { animation: hpcP1 20s infinite linear; }"
            " .hpc-p2 { animation: hpcP2 20s infinite linear; }"
            " .hpc-p3 { animation: hpcP3 20s infinite linear; }"
            " .hpc-p4 { animation: hpcP4 20s infinite linear; }"
            " .hpc-pk-l { animation: hpcPkL 2.4s infinite linear; }"
            " .hpc-pk-r { animation: hpcPkR 2.4s infinite linear; }"
        )

    # Weather grid (isometric 3 layers of 4x4 points) + a 7-point stencil
    def pt(layer: int, i: int, j: int) -> tuple[float, float]:
        ox, oy = 128, 150 + layer * 56
        return ox + i * 18 - j * 18, oy + i * 9 + j * 9

    grid: list[str] = []
    for L in range(3):
        c = [pt(L, 0, 0), pt(L, 3, 0), pt(L, 3, 3), pt(L, 0, 3)]
        grid.append(
            '<path d="M{:.1f},{:.1f} L{:.1f},{:.1f} L{:.1f},{:.1f} L{:.1f},{:.1f} Z" fill="rgba(56,189,248,0.07)" stroke="rgba(56,189,248,0.45)" stroke-width="1.2"/>'.format(
                *c[0], *c[1], *c[2], *c[3]
            )
        )
        for i in range(4):
            for j in range(4):
                x, y = pt(L, i, j)
                grid.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.4" fill="#64748B"/>')
    cx_, cy_ = pt(1, 1, 2)
    neigh = [pt(1, 0, 2), pt(1, 2, 2), pt(1, 1, 1), pt(1, 1, 3), pt(0, 1, 2), pt(2, 1, 2)]
    for x, y in neigh:
        grid.append(f'<line x1="{cx_:.1f}" y1="{cy_:.1f}" x2="{x:.1f}" y2="{y:.1f}" stroke="#FBBF24" stroke-width="2"/>')
        grid.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="4" fill="#FBBF24"/>')
    grid.append(f'<circle cx="{cx_:.1f}" cy="{cy_:.1f}" r="6" fill="#F59E0B" stroke="#FEF3C7" stroke-width="1.5"/>')
    wx_lines = "".join(
        f'<text x="128" y="{352 + k * 22}" text-anchor="middle" class="cv-t" font-size="13" fill="#E2E8F0">{esc(s)}</text>'
        for k, s in enumerate(t["wx_l"])
    )
    weather = (
        '<g class="hpc-f1">'
        '<rect x="28" y="88" width="200" height="382" rx="14" fill="rgba(120,53,15,0.22)" stroke="#F59E0B" stroke-width="2"/>'
        f'<text x="128" y="114" text-anchor="middle" class="cv-t" font-size="14.5" font-weight="800" fill="#FDE68A">{esc(t["wx_t"])}</text>'
        f'{"".join(grid)}{wx_lines}'
        f'<text x="128" y="436" text-anchor="middle" class="cv-t" font-size="14" font-weight="800" fill="#FBBF24">{esc(t["wx_b"])}</text>'
        "</g>"
        '<line x1="228" y1="190" x2="246" y2="190" stroke="#F59E0B" stroke-width="2.4" marker-end="url(#hpcArr)"/>'
    )

    # Chip with 4 CMGs
    cmg_xy = [(316, 114), (578, 114), (316, 280), (578, 280)]
    outlines: list[str] = []
    cores: list[str] = []
    hbm: list[str] = []
    packets: list[str] = []
    for n, (X, Y) in enumerate(cmg_xy):
        right = X > 500
        outlines.append(
            f'<rect x="{X}" y="{Y}" width="246" height="152" rx="12" fill="rgba(30,58,138,0.30)" stroke="#60A5FA" stroke-width="2"/>'
            f'<text x="{X + 12}" y="{Y + 19}" class="cv-t" font-size="13" font-weight="800" fill="#BFDBFE">{esc(t["cmg"].format(n=n))}</text>'
            f'<rect x="{X + 15}" y="{Y + 90}" width="215" height="24" rx="6" fill="rgba(8,51,68,0.85)" stroke="#22D3EE" stroke-width="1.6"/>'
            f'<text x="{X + 122}" y="{Y + 107}" text-anchor="middle" class="cv-t" font-size="12.5" font-weight="700" fill="#A5F3FC">{esc(t["l2"])}</text>'
            f'<text x="{X + 122}" y="{Y + 138}" text-anchor="middle" class="cv-m" font-size="11.5" font-weight="700" fill="#93C5FD">{esc(t["bw"])}</text>'
        )
        for r in range(2):
            for c in range(6):
                qx, qy = X + 15 + c * 37, Y + 28 + r * 30
                cores.append(
                    f'<rect x="{qx}" y="{qy}" width="30" height="24" rx="4" fill="rgba(49,46,129,0.75)" stroke="#818CF8" stroke-width="1.2"/>'
                    f'<rect x="{qx + 3}" y="{qy + 3}" width="24" height="5" rx="2" fill="#A5B4FC"/>'
                )
        sx = 846 if right else 250
        hbm.append(
            f'<rect x="{sx}" y="{Y + 16}" width="44" height="120" rx="6" fill="rgba(6,78,59,0.70)" stroke="#34D399" stroke-width="1.8"/>'
            + "".join(f'<line x1="{sx + 5}" y1="{Y + 16 + k * 24}" x2="{sx + 39}" y2="{Y + 16 + k * 24}" stroke="rgba(110,231,183,0.45)"/>' for k in (1, 4))
            + f'<text x="{sx + 22}" y="{Y + 70}" text-anchor="middle" class="cv-m" font-size="11" font-weight="800" fill="#ECFDF5">HBM2</text>'
            f'<text x="{sx + 22}" y="{Y + 86}" text-anchor="middle" class="cv-m" font-size="10.5" fill="#A7F3D0">8 GiB</text>'
            + (
                f'<line x1="824" y1="{Y + 102}" x2="846" y2="{Y + 102}" stroke="#34D399" stroke-width="3"/>'
                if right
                else f'<line x1="294" y1="{Y + 102}" x2="316" y2="{Y + 102}" stroke="#34D399" stroke-width="3"/>'
            )
        )
        px0 = (868 if right else 272) - 6
        cls = "hpc-pk-r" if right else "hpc-pk-l"
        for d in (0.0, 0.8, 1.6):
            packets.append(
                f'<g class="cv-anim {cls}" style="animation-delay:{d:.1f}s">'
                f'<rect x="{px0}" y="{Y + 98}" width="12" height="8" rx="2" fill="#6EE7B7" stroke="#ECFDF5" stroke-width="0.8"/></g>'
            )
    chip = (
        '<rect x="304" y="88" width="532" height="382" rx="16" fill="rgba(15,23,42,0.92)" stroke="rgba(148,163,184,0.55)" stroke-width="2"/>'
        f'<text x="320" y="106" class="cv-t" font-size="13.5" font-weight="800" fill="#F8FAFC">{esc(t["chip"])}</text>'
        '<line x1="316" y1="273" x2="824" y2="273" stroke="rgba(148,163,184,0.55)" stroke-width="2" stroke-dasharray="5 4"/>'
        '<line x1="570" y1="114" x2="570" y2="432" stroke="rgba(148,163,184,0.55)" stroke-width="2" stroke-dasharray="5 4"/>'
        f'<g class="hpc-f2">{"".join(outlines)}{"".join(hbm)}</g>'
        f'<g class="hpc-f3">{"".join(cores)}</g>'
        f'{"".join(packets)}'
        f'<text x="320" y="456" class="cv-t" font-size="12" font-weight="700" fill="#C7D2FE">{esc(t["legend"])}</text>'
    )

    def card(x: int, tag: str, title: str, bw_lbl: str, bw_w: int, l1: str, l2: str, good: bool) -> str:
        st = "#34D399" if good else "#F87171"
        fill = "rgba(6,78,59,0.28)" if good else "rgba(127,29,29,0.22)"
        bar = "#10B981" if good else "#F87171"
        lbl_x = x + 22 + bw_w + 10 if not good else x + 22 + bw_w - 10
        anchor = "start" if not good else "end"
        lbl_fill = "#FECACA" if not good else "#ECFDF5"
        return (
            f'<rect x="{x}" y="486" width="426" height="182" rx="14" fill="{fill}" stroke="{st}" stroke-width="1.8"/>'
            f'<text x="{x + 22}" y="510" class="cv-m" font-size="11.5" font-weight="800" fill="{st}">{esc(tag)}</text>'
            f'<text x="{x + 22}" y="538" class="cv-t" font-size="16" font-weight="800" fill="#F8FAFC">{esc(title)}</text>'
            f'<rect x="{x + 22}" y="552" width="380" height="26" rx="6" fill="rgba(30,41,59,0.9)"/>'
            f'<rect x="{x + 22}" y="552" width="{bw_w}" height="26" rx="6" fill="{bar}"/>'
            f'<text x="{lbl_x}" y="570" text-anchor="{anchor}" class="cv-m" font-size="13" font-weight="800" fill="{lbl_fill}">{esc(bw_lbl)}</text>'
            f'<text x="{x + 22}" y="608" class="cv-t" font-size="15" font-weight="800" fill="{st}">{esc(l1)}</text>'
            f'<text x="{x + 22}" y="636" class="cv-t" font-size="13.5" fill="#E2E8F0">{esc(l2)}</text>'
        )

    compare = (
        '<g class="hpc-f4">'
        + card(28, t["l_tag"], t["l_t"], t["l_bw"], 76, t["l_1"], t["l_2"], False)
        + card(466, t["r_tag"], t["r_t"], t["r_bw"], 380, t["r_1"], t["r_2"], True)
        + '<rect x="700" y="92" width="124" height="20" rx="10" fill="rgba(127,29,29,0.45)" stroke="#F87171" stroke-width="1.4" stroke-dasharray="4 3"/>'
        + f'<text x="762" y="106.5" text-anchor="middle" class="cv-t" font-size="12" font-weight="800" fill="#FCA5A5">{esc(t["l3"])}</text>'
        + "</g>"
    )

    pills = "".join(
        f'<g class="cv-anim hpc-p{i + 1}"><rect x="28" y="46" width="864" height="26" rx="13" fill="rgba(15,23,42,0.92)" stroke="{c}" stroke-width="1.5"/>'
        f'<text x="460" y="63.5" text-anchor="middle" class="cv-t" font-size="12.5" font-weight="800" fill="{tc}">{esc(t[k])}</text></g>'
        for i, (k, c, tc) in enumerate(
            [("p1", "#FBBF24", "#FDE68A"), ("p2", "#22D3EE", "#A5F3FC"), ("p3", "#818CF8", "#C7D2FE"), ("p4", "#34D399", "#A7F3D0")]
        )
    )
    static_pill = (
        '<g class="cv-static"><rect x="28" y="46" width="864" height="26" rx="13" fill="rgba(15,23,42,0.92)" stroke="rgba(56,189,248,0.5)" stroke-width="1.2"/>'
        f'<text x="460" y="63.5" text-anchor="middle" class="cv-t" font-size="12.5" font-weight="700" fill="#BAE6FD">{esc(t["static"])}</text></g>'
    )

    css = FONT_CSS + " " + mode_css(animated) + " " + anim
    return (
        f'<svg class="cv-svg" viewBox="0 0 920 680" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{esc(t["title"])}">'
        '<defs><marker id="hpcArr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="#F59E0B"/></marker>'
        f"<style>{css}</style></defs>"
        '<rect x="0" y="0" width="920" height="680" rx="16" fill="#0A0F1E"/>'
        f'<text x="28" y="34" class="cv-t" font-size="18" font-weight="800" fill="#F8FAFC">{esc(t["title"])}</text>'
        '<rect x="688" y="14" width="204" height="25" rx="12.5" fill="rgba(8,51,68,0.85)" stroke="#22D3EE" stroke-width="1.2"/>'
        f'<text x="790" y="31" text-anchor="middle" class="cv-m" font-size="11.5" font-weight="800" fill="#22D3EE">{esc(t["eyebrow"])}</text>'
        f"{pills}{static_pill}{weather}{chip}{compare}</svg>"
    )


# ---------------------------------------------------------------------------
# 3. Secure boot attack / defense testing on a virtual platform (dual-track lockstep)
# ---------------------------------------------------------------------------
def render_secboot_vp_svg(lang: str, animated: bool = True) -> str:
    zh = lang == "zh"
    t = {
        "title": "Virtual Platform × RTL Lockstep 比對：資安攻防怎麼測、怎麼判" if zh else "VP–RTL Lockstep: How We Test Secure-Boot Attacks",
        "eyebrow": "PRE-SILICON SECURE BOOT",
        "otp_l": "OTP 內容" if zh else "OTP contents",
        "img_l": "開機映像" if zh else "Boot image",
        "otp_static": "空白，或已燒錄公鑰雜湊" if zh else "Blank, or key hash burned",
        "img_static": "5 種映像（含 3 種攻擊）" if zh else "5 images (3 are attacks)",
        "vp1": "Golden Virtual Platform",
        "vp2": "Spike ISS ＋ OTP 裝置模型" if zh else "Spike ISS + OTP device model",
        "vp3": "參考模型 · 記錄每條指令" if zh else "Reference model · logs every instr.",
        "rtl1": "demo SoC RTL（Verilator）" if zh else "Demo SoC RTL (Verilator)",
        "rtl2": "CVA6 RISC-V core complex",
        "rtl3": "＋ secure boot ROM ＋ OTP 控制器" if zh else "+ secure boot ROM + OTP controller",
        "ls1": "Lockstep",
        "ls2": "逐條比對" if zh else "compare",
        "chain": "boot ROM 開機檢查（兩個平台執行同一份 ROM，逐條指令比對）" if zh else "Boot-ROM checks (same ROM on both platforms, compared instruction by instruction)",
        "bypass": "SB_EN = 0（空白晶片）：不檢查、不上鎖，直接執行燒錄程式" if zh else "SB_EN = 0 (blank chip): no checks, no lock, run the provisioner",
        "nomatch": "不符" if zh else "fail",
        "rej1": "拒絕：錯誤碼寫進 tohost，停在 ROM" if zh else "Reject: error code to tohost, halt in ROM",
        "rej2": "payload 一條指令都不執行" if zh else "not one payload instruction runs",
        "chk": "Checker：預期結果由輸入推導（獨立的 RFC 8032 實作），不採信程式自己印的訊息"
        if zh
        else "Checker: expected outcome derived from the inputs (independent RFC 8032 model), not program output",
        "h": (["情境", "攻擊／操作", "預期（由輸入推導）", "Golden VP", "RTL", "判定"] if zh else ["Scenario", "Attack / action", "Expected (derived)", "Golden VP", "RTL", "Verdict"]),
        "f1": "make secure-boot · 42/42 PASS",
        "f2": "negative test 10/10：拿掉驗章、PMP 不設 L 等植入錯誤，checker 全抓到"
        if zh
        else "Negative tests 10/10: injected bugs (no sig check, no PMP L-bit) all caught",
        "final": "5 個情境 × 2 個平台：checker 全數 PASS（42 項檢查）" if zh else "5 scenarios × 2 platforms: all 42 checks PASS",
    }
    # gate: (title, what it compares); the three checks branch down to their reject codes
    gates = (
        [("SB_EN = 1？", "讀 OTP word 0"), ("header 合法？", "magic、大小、進入點"), ("公鑰雜湊＝OTP？", "SHA-512 前 32 B"),
         ("Ed25519 驗章", "簽 header＋payload"), ("鎖定 OTP＋PMP", "L 位元：M 也得遵守"), ("跳到 payload", "M 模式，開機放行")]
        if zh
        else [("SB_EN = 1?", "read OTP word 0"), ("Header valid?", "magic, size, entry"), ("Key hash = OTP?", "SHA-512, first 32 B"),
              ("Ed25519 verify", "header + payload"), ("Lock OTP + PMP", "L-bit binds M-mode"), ("Jump to payload", "M-mode, boot OK")]
    )
    rejects = {1: "0x10", 2: "0x11", 3: "0x12"}
    # scenario: (id, pill, otp text, image text, attack text, expected, vp/rtl value, stop gate, accept?)
    sc = [
        ("provision",
         "情境 1/5 · provision：空白晶片燒錄公鑰雜湊與啟用位元 → 預期放行，OTP 鎖定後不能再燒" if zh else "Scenario 1/5 · provision: blank OTP gets key hash + enable bit → expect boot, OTP then locked",
         "空白（全 0）" if zh else "Blank (all zeros)", "燒錄程式（未簽章）" if zh else "Provisioning program",
         "空白晶片燒錄公鑰雜湊" if zh else "Blank OTP: burn key hash", "放行 · OTP 已鎖" if zh else "Boot · OTP locked",
         "放行" if zh else "Boot", 5, True),
        ("good",
         "情境 2/5 · good：用原廠金鑰正確簽章 → 預期放行，PMP 鎖住 ROM 與 OTP" if zh else "Scenario 2/5 · good: signed with the vendor key → expect boot; PMP locks ROM & OTP",
         "已燒錄：SB_EN＋公鑰雜湊" if zh else "SB_EN + key hash burned", "原廠金鑰簽章" if zh else "Signed with vendor key",
         "原廠金鑰正確簽章" if zh else "Correctly signed image", "放行 · 6 個預期例外全對" if zh else "Boot · 6 expected traps",
         "放行" if zh else "Boot", 5, True),
        ("tampered",
         "情境 3/5 · tampered：簽章後偷改 1 byte → 預期拒絕（0x12），payload 一條指令都不執行" if zh else "Scenario 3/5 · tampered: 1 byte flipped after signing → expect reject (0x12), 0 payload instrs retired",
         "已燒錄：SB_EN＋公鑰雜湊" if zh else "SB_EN + key hash burned", "簽章後竄改 1 byte" if zh else "1 byte flipped post-sign",
         "簽章後竄改 1 byte" if zh else "Flip 1 byte after signing", "拒絕 0x12" if zh else "Reject 0x12", "0x12", 3, False),
        ("wrong_key",
         "情境 4/5 · wrong_key：用另一把金鑰簽章 → 預期拒絕（0x11）" if zh else "Scenario 4/5 · wrong_key: signed with another key → expect reject (0x11)",
         "已燒錄：SB_EN＋公鑰雜湊" if zh else "SB_EN + key hash burned", "另一把金鑰簽章" if zh else "Signed with another key",
         "另一把金鑰簽章" if zh else "Sign with an attacker key", "拒絕 0x11" if zh else "Reject 0x11", "0x11", 2, False),
        ("unsigned",
         "情境 5/5 · unsigned：沒有 header 的映像 → 預期拒絕（0x10）" if zh else "Scenario 5/5 · unsigned: image without a header → expect reject (0x10)",
         "已燒錄：SB_EN＋公鑰雜湊" if zh else "SB_EN + key hash burned", "沒有 header" if zh else "No image header",
         "拿掉 header 直接開機" if zh else "Boot with no header", "拒絕 0x10" if zh else "Reject 0x10", "0x10", 1, False),
    ]

    gx = [28 + i * 147.6 for i in range(6)]
    gc = [x + 63 for x in gx]
    GY, GH = 262, 58
    BYPASS_Y = 249          # blank-chip bypass runs above the gates
    FY, FH = 340, 26        # reject boxes below the three checks
    FCY = FY + FH / 2
    SLOT, T = 5.0, 29.0

    def P(s: float) -> float:
        return max(0.0, min(100.0, s / T * 100))

    def window(name: str, a: float, b: float, on: str = "opacity: 1;", off: str = "opacity: 0;") -> str:
        stops = [(0, off)]
        if a > 0:
            stops.append((P(a), off))
        stops += [(P(a + 0.25), on), (P(b - 0.25), on), (P(b), off), (100, off)]
        return kf(name, stops)

    anim_rules: list[str] = []
    tokens: list[str] = []
    markers: list[str] = []
    stop_times: list[float] = []
    for i, (sid, _p, _o, _im, _a, _e, _v, stop, ok) in enumerate(sc):
        s = i * SLOT
        dx = gc[stop] - gc[0]
        travel = 0.6 + 0.48 * stop
        if sid == "provision":
            path = [(s + 0.4, 0, 0), (s + 0.8, 0, BYPASS_Y - GY), (s + 2.2, dx, BYPASS_Y - GY), (s + 2.6, dx, 0)]
            t_stop = s + 2.6
        elif ok:
            t_stop = s + 0.4 + travel
            path = [(s + 0.4, 0, 0), (t_stop, dx, 0)]
        else:
            t_gate = s + 0.4 + travel
            t_stop = t_gate + 0.5
            path = [(s + 0.4, 0, 0), (t_gate, dx, 0), (t_stop, dx - 36, FCY - GY)]  # left end of the reject box
        stop_times.append(t_stop)
        stops = [(0, "opacity: 0; transform: translate(0px, 0px);")]
        if s > 0:
            stops.append((P(s), "opacity: 0; transform: translate(0px, 0px);"))
        stops.append((P(s + 0.25), "opacity: 1; transform: translate(0px, 0px);"))
        for tt, x, y in path:
            stops.append((P(tt), f"opacity: 1; transform: translate({x:.1f}px, {y:.1f}px);"))
        fx, fy = path[-1][1], path[-1][2]
        stops += [
            (P(s + 4.7), f"opacity: 1; transform: translate({fx:.1f}px, {fy:.1f}px);"),
            (P(s + 4.95), f"opacity: 0; transform: translate({fx:.1f}px, {fy:.1f}px);"),
            (100, f"opacity: 0; transform: translate({fx:.1f}px, {fy:.1f}px);"),
        ]
        anim_rules.append(kf(f"sbvTok{i}", stops) + f" .sbv-tok{i} {{ animation: sbvTok{i} {T:.0f}s infinite linear; }}")
        tok_col = "#34D399" if ok else "#F87171"
        tokens.append(
            f'<g class="cv-anim sbv-tok{i}"><circle cx="{gc[0]:.1f}" cy="{GY:.1f}" r="12" fill="{tok_col}" fill-opacity="0.25"/>'
            f'<circle cx="{gc[0]:.1f}" cy="{GY:.1f}" r="7" fill="{tok_col}" stroke="#F8FAFC" stroke-width="1.6"/></g>'
        )
        anim_rules.append(window(f"sbvMk{i}", t_stop + 0.1, s + 4.95) + f" .sbv-mk{i} {{ animation: sbvMk{i} {T:.0f}s infinite linear; }}")
        mx = gx[stop]
        col = "#34D399" if ok else "#F87171"
        sym = "✓" if ok else "✕"
        rej_box = (
            f'<rect x="{mx + 9:.1f}" y="{FY - 3}" width="108" height="{FH + 6}" rx="10" fill="rgba(248,113,113,0.18)" stroke="{col}" stroke-width="3"/>'
            if not ok else ""
        )
        my = FY + FH / 2 if not ok else GY - 2
        mcx = mx + 130 if not ok else mx + 122
        markers.append(
            f'<g class="cv-anim sbv-mk{i}">'
            f'<rect x="{mx - 3:.1f}" y="{GY - 3}" width="132" height="{GH + 6}" rx="11" fill="none" stroke="{col}" stroke-width="3.5"/>'
            f"{rej_box}"
            f'<circle cx="{mcx:.1f}" cy="{my:.1f}" r="13" fill="{col}"/>'
            f'<text x="{mcx:.1f}" y="{my + 5.5:.1f}" text-anchor="middle" class="cv-t" font-size="15" font-weight="900" fill="#0B1020">{sym}</text></g>'
        )
        anim_rules.append(window(f"sbvSl{i}", s, s + SLOT) + f" .sbv-sl{i} {{ animation: sbvSl{i} {T:.0f}s infinite linear; }}")
        rv = t_stop + 0.3
        anim_rules.append(
            kf(f"sbvRv{i}", [(0, "opacity: 0;"), (P(rv), "opacity: 0;"), (P(rv + 0.3), "opacity: 1;"), (99.5, "opacity: 1;"), (100, "opacity: 0;")])
            + f" .sbv-rv{i} {{ animation: sbvRv{i} {T:.0f}s infinite linear; }}"
        )
    anim_rules.append(window("sbvFin", 25.0, 29.0) + f" .sbv-fin {{ animation: sbvFin {T:.0f}s infinite linear; }}")
    anim_rules.append(
        kf("sbvLs", [(0, "transform: translateX(0px);"), (50, "transform: translateX(46px);"), (100, "transform: translateX(0px);")])
        + " .sbv-ls { animation: sbvLs 1.1s infinite ease-in-out; }"
        + kf("sbvDash", [(0, "stroke-dashoffset: 24;"), (100, "stroke-dashoffset: 0;")])
        + " .sbv-dash { animation: sbvDash 1.6s infinite linear; }"
    )
    anim = " ".join(anim_rules) if animated else ""

    # Pills
    pills = "".join(
        f'<g class="cv-anim sbv-sl{i}"><rect x="28" y="46" width="864" height="26" rx="13" fill="{"rgba(6,78,59,0.82)" if s[8] else "rgba(127,29,29,0.70)"}" stroke="{"#34D399" if s[8] else "#F87171"}" stroke-width="1.5"/>'
        f'<text x="460" y="63.5" text-anchor="middle" class="cv-t" font-size="12.5" font-weight="800" fill="{"#A7F3D0" if s[8] else "#FECACA"}">{esc(s[1])}</text></g>'
        for i, s in enumerate(sc)
    )
    pills += (
        '<g class="cv-anim sbv-fin"><rect x="28" y="46" width="864" height="26" rx="13" fill="rgba(8,51,68,0.88)" stroke="#22D3EE" stroke-width="1.6"/>'
        f'<text x="460" y="63.5" text-anchor="middle" class="cv-t" font-size="13" font-weight="800" fill="#A5F3FC">{esc(t["final"])}</text></g>'
        '<g class="cv-static"><rect x="28" y="46" width="864" height="26" rx="13" fill="rgba(8,51,68,0.88)" stroke="#22D3EE" stroke-width="1.4"/>'
        f'<text x="460" y="63.5" text-anchor="middle" class="cv-t" font-size="13" font-weight="800" fill="#A5F3FC">{esc(t["final"])}</text></g>'
    )

    # Inputs
    def in_card(y: int, label: str, static_val: str, key: int) -> str:
        vals = "".join(
            f'<g class="cv-anim sbv-sl{i}"><text x="40" y="{y + 38}" class="cv-t" font-size="13" font-weight="800" fill="{"#A7F3D0" if s[8] else "#FECACA"}">{esc(s[key])}</text></g>'
            for i, s in enumerate(sc)
        )
        return (
            f'<rect x="28" y="{y}" width="222" height="50" rx="10" fill="rgba(6,78,59,0.30)" stroke="#34D399" stroke-width="1.6"/>'
            f'<text x="40" y="{y + 18}" class="cv-t" font-size="11.5" font-weight="700" fill="#6EE7B7">{esc(label)}</text>'
            f'<g class="cv-static"><text x="40" y="{y + 38}" class="cv-t" font-size="13" font-weight="800" fill="#ECFDF5">{esc(static_val)}</text></g>'
            f"{vals}"
        )

    inputs = in_card(90, t["otp_l"], t["otp_static"], 2) + in_card(150, t["img_l"], t["img_static"], 3)

    platforms = (
        '<line x1="250" y1="145" x2="282" y2="145" stroke="#34D399" stroke-width="2.4" marker-end="url(#sbvArrG)"/>'
        '<path d="M139,200 L139,214 L758,214 L758,204" fill="none" stroke="#34D399" stroke-width="2.4" stroke-dasharray="6 4" class="sbv-dash" marker-end="url(#sbvArrG)"/>'
        '<rect x="286" y="88" width="268" height="112" rx="12" fill="rgba(8,51,68,0.70)" stroke="#22D3EE" stroke-width="2.4"/>'
        f'<text x="420" y="116" text-anchor="middle" class="cv-m" font-size="14.5" font-weight="800" fill="#67E8F9">{esc(t["vp1"])}</text>'
        f'<text x="420" y="142" text-anchor="middle" class="cv-t" font-size="13" font-weight="700" fill="#E2E8F0">{esc(t["vp2"])}</text>'
        f'<text x="420" y="166" text-anchor="middle" class="cv-t" font-size="12" fill="#94A3B8">{esc(t["vp3"])}</text>'
        '<rect x="624" y="88" width="268" height="112" rx="12" fill="rgba(120,53,15,0.42)" stroke="#F59E0B" stroke-width="2.4"/>'
        f'<text x="758" y="116" text-anchor="middle" class="cv-t" font-size="14" font-weight="800" fill="#FDE68A">{esc(t["rtl1"])}</text>'
        f'<text x="758" y="142" text-anchor="middle" class="cv-m" font-size="12.5" font-weight="700" fill="#E2E8F0">{esc(t["rtl2"])}</text>'
        f'<text x="758" y="166" text-anchor="middle" class="cv-t" font-size="12" fill="#FCD34D">{esc(t["rtl3"])}</text>'
        '<line x1="556" y1="132" x2="620" y2="132" stroke="#A78BFA" stroke-width="2" marker-end="url(#sbvArrV)"/>'
        '<line x1="622" y1="156" x2="558" y2="156" stroke="#A78BFA" stroke-width="2" marker-end="url(#sbvArrV)"/>'
        f'<text x="589" y="118" text-anchor="middle" class="cv-m" font-size="11" font-weight="800" fill="#C4B5FD">{esc(t["ls1"])}</text>'
        f'<text x="589" y="176" text-anchor="middle" class="cv-t" font-size="11" font-weight="700" fill="#C4B5FD">{esc(t["ls2"])}</text>'
        '<g class="cv-anim sbv-ls"><path d="M561,144 L567,138 L573,144 L567,150 Z" fill="#DDD6FE"/></g>'
    )

    gate_parts = [
        f'<text x="28" y="234" class="cv-t" font-size="12.5" font-weight="700" fill="#BAE6FD">{esc(t["chain"])}</text>'
        f'<path d="M{gc[0]:.1f},{GY} L{gc[0]:.1f},{BYPASS_Y} L{gc[5]:.1f},{BYPASS_Y} L{gc[5]:.1f},{GY - 2}" fill="none" stroke="#34D399" stroke-width="1.8" stroke-dasharray="5 4" marker-end="url(#sbvArrG)"/>'
        f'<rect x="240" y="{BYPASS_Y - 9}" width="440" height="18" rx="9" fill="#0A0F1E" stroke="rgba(52,211,153,0.6)"/>'
        f'<text x="460" y="{BYPASS_Y + 4.5}" text-anchor="middle" class="cv-t" font-size="11.5" font-weight="700" fill="#A7F3D0">{esc(t["bypass"])}</text>'
        f'<text x="{gx[4] + 6:.1f}" y="{FY + 10}" class="cv-t" font-size="11.5" font-weight="700" fill="#FECACA">{esc(t["rej1"])}</text>'
        f'<text x="{gx[4] + 6:.1f}" y="{FY + 26}" class="cv-t" font-size="11.5" fill="#FCA5A5">{esc(t["rej2"])}</text>'
    ]
    for i, (l1, l2) in enumerate(gates):
        x = gx[i]
        stroke = "#60A5FA" if i <= 3 else ("#A78BFA" if i == 4 else "#34D399")
        gate_parts.append(
            f'<rect x="{x:.1f}" y="{GY}" width="126" height="{GH}" rx="9" fill="rgba(15,23,42,0.95)" stroke="{stroke}" stroke-width="1.8"/>'
            f'<text x="{x + 63:.1f}" y="{GY + 25}" text-anchor="middle" class="cv-t" font-size="12.5" font-weight="800" fill="#F8FAFC">{esc(l1)}</text>'
            f'<text x="{x + 63:.1f}" y="{GY + 45}" text-anchor="middle" class="cv-t" font-size="11" fill="#CBD5E1">{esc(l2)}</text>'
        )
        if i in rejects:
            gate_parts.append(
                f'<line x1="{x + 63:.1f}" y1="{GY + GH}" x2="{x + 63:.1f}" y2="{FY - 2}" stroke="#F87171" stroke-width="2" marker-end="url(#sbvArrR)"/>'
                f'<text x="{x + 69:.1f}" y="{GY + GH + 14}" class="cv-t" font-size="10.5" font-weight="700" fill="#FCA5A5">{esc(t["nomatch"])}</text>'
                f'<rect x="{x + 13:.1f}" y="{FY}" width="100" height="{FH}" rx="8" fill="rgba(127,29,29,0.70)" stroke="#F87171" stroke-width="1.6"/>'
                f'<text x="{x + 73:.1f}" y="{FY + 17.5}" text-anchor="middle" class="cv-t" font-size="12.5" font-weight="800" fill="#FECACA">{esc(("拒絕 " if zh else "Reject ") + rejects[i])}</text>'
            )
        if i < 5:
            gate_parts.append(
                f'<line x1="{x + 126:.1f}" y1="{GY + GH / 2}" x2="{x + 145:.1f}" y2="{GY + GH / 2}" stroke="#64748B" stroke-width="2" marker-end="url(#sbvArrS)"/>'
            )
    chain = "".join(gate_parts)

    cols = [28, 170, 420, 610, 710, 800, 892]
    centers = [(cols[k] + cols[k + 1]) / 2 for k in range(6)]
    rows: list[str] = [
        f'<text x="28" y="394" class="cv-t" font-size="12.5" font-weight="700" fill="#DDD6FE">{esc(t["chk"])}</text>',
        '<rect x="28" y="402" width="864" height="24" rx="6" fill="rgba(76,29,149,0.45)"/>',
    ]
    for k, h in enumerate(t["h"]):
        rows.append(
            f'<text x="{(cols[k] + 10) if k < 3 else centers[k]:.1f}" y="419" text-anchor="{"start" if k < 3 else "middle"}" class="cv-t" font-size="12" font-weight="800" fill="#EDE9FE">{esc(h)}</text>'
        )
    for i, s in enumerate(sc):
        y = 430 + i * 38
        col = "#34D399" if s[8] else "#F87171"
        rows.append(
            f'<rect x="28" y="{y}" width="864" height="34" rx="8" fill="rgba(15,23,42,0.9)" stroke="rgba(148,163,184,0.25)"/>'
            f'<g class="cv-anim sbv-sl{i}"><rect x="28" y="{y}" width="864" height="34" rx="8" fill="rgba(56,189,248,0.10)" stroke="#22D3EE" stroke-width="2"/></g>'
            f'<text x="38" y="{y + 22}" class="cv-m" font-size="13" font-weight="800" fill="{col}">{esc(s[0])}</text>'
            f'<text x="180" y="{y + 22}" class="cv-t" font-size="13" fill="#E2E8F0">{esc(s[4])}</text>'
            f'<text x="430" y="{y + 22}" class="cv-t" font-size="13" font-weight="700" fill="{col}">{esc(s[5])}</text>'
            f'<g class="sbv-rv{i}">'
            f'<text x="{centers[3]:.1f}" y="{y + 22}" text-anchor="middle" class="cv-m" font-size="13" font-weight="800" fill="#67E8F9">{esc(s[6])}</text>'
            f'<text x="{centers[4]:.1f}" y="{y + 22}" text-anchor="middle" class="cv-m" font-size="13" font-weight="800" fill="#FCD34D">{esc(s[6])}</text>'
            f'<rect x="{centers[5] - 30:.1f}" y="{y + 6}" width="60" height="22" rx="11" fill="#065F46" stroke="#34D399"/>'
            f'<text x="{centers[5]:.1f}" y="{y + 21.5}" text-anchor="middle" class="cv-m" font-size="12.5" font-weight="900" fill="#ECFDF5">PASS</text>'
            "</g>"
        )
    table = "".join(rows)

    footer = (
        '<rect x="28" y="628" width="300" height="32" rx="16" fill="rgba(6,78,59,0.75)" stroke="#34D399" stroke-width="1.6"/>'
        f'<text x="178" y="649" text-anchor="middle" class="cv-m" font-size="13" font-weight="800" fill="#ECFDF5">{esc(t["f1"])}</text>'
        '<rect x="342" y="628" width="550" height="32" rx="16" fill="rgba(76,29,149,0.45)" stroke="#A78BFA" stroke-width="1.6"/>'
        f'<text x="617" y="649" text-anchor="middle" class="cv-t" font-size="12" font-weight="700" fill="#EDE9FE">{esc(t["f2"])}</text>'
    )

    css = FONT_CSS + " " + mode_css(animated) + " " + anim
    defs = (
        '<marker id="sbvArrG" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="#34D399"/></marker>'
        '<marker id="sbvArrV" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="#A78BFA"/></marker>'
        '<marker id="sbvArrS" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="#64748B"/></marker>'
        '<marker id="sbvArrR" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="#F87171"/></marker>'
    )
    return (
        f'<svg class="cv-svg" viewBox="0 0 920 680" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{esc(t["title"])}">'
        f"<defs>{defs}<style>{css}</style></defs>"
        '<rect x="0" y="0" width="920" height="680" rx="16" fill="#0A0F1E"/>'
        f'<text x="28" y="34" class="cv-t" font-size="18" font-weight="800" fill="#F8FAFC">{esc(t["title"])}</text>'
        '<rect x="688" y="14" width="204" height="25" rx="12.5" fill="rgba(76,29,149,0.6)" stroke="#A78BFA" stroke-width="1.2"/>'
        f'<text x="790" y="31" text-anchor="middle" class="cv-m" font-size="11.5" font-weight="800" fill="#DDD6FE">{esc(t["eyebrow"])}</text>'
        f"{pills}{inputs}{platforms}{chain}{''.join(tokens)}{''.join(markers)}{table}{footer}</svg>"
    )


# ---------------------------------------------------------------------------
# 4. AI carries the coding; stand on AI's shoulders (wide diagram, step builds)
# ---------------------------------------------------------------------------
def render_ai_shoulders_svg(lang: str, animated: bool = True) -> str:
    """AI writes the code; what is left for engineers.

    Consensus points follow the video by Semi AI Radar, "寫程式交給 AI 之後，工程師還剩什麼？
    五位重量級人物的共識與分歧" (2026-12-14, https://www.youtube.com/watch?v=soLgqhirjt4),
    chapters 01:44–06:52. The quotes are the video description's own wording.
    Build order (frags, DOM order): code cards -> the debate -> four consensus cards -> banner.
    """
    zh = lang == "zh"
    fr = frag_cls(animated)
    t = {
        "banner": "寫程式交給 AI 之後，你還剩什麼？定義、驗證、理解與判斷——站在 AI 的肩膀上"
        if zh
        else "Once AI takes over the coding, what's left? Define, verify, understand, decide—stand on AI's shoulders",
        "stamp": "AI 產出 ✓" if zh else "AI-written ✓",
        "deb_a_who": "Boris Cherny（Claude Code 負責人）" if zh else "Boris Cherny (head of Claude Code)",
        "deb_a": "「寫程式基本上已經解決了」" if zh else "says coding is basically solved",
        "deb_b_who": "Kent Beck（XP 與 TDD 提出者）" if zh else "Kent Beck (XP & TDD pioneer)",
        "deb_b": "「『AI 寫程式比人強』是胡扯」" if zh else "calls \u201cAI codes better than humans\u201d nonsense",
        "deb_sub": "2026 年五位重量級人物（Simon Willison、Boris Cherny、Andrej Karpathy、Satya Nadella、Kent Beck）吵得很兇，但有四件事都同意"
        if zh
        else "Five heavyweights in 2026—Simon Willison, Boris Cherny, Andrej Karpathy, Satya Nadella, Kent Beck—disagree sharply, yet agree on four things",
        "src": "資料來源：Semi AI Radar〈寫程式交給 AI 之後，工程師還剩什麼？〉" if zh else "Adapted from a Semi AI Radar video (in Chinese); views paraphrased",
    }
    newg = "剛畢業" if zh else "New grads"
    vet = "老資歷" if zh else "Veterans"
    # (tag, title, [(prefix, prefix colour, text)], accent)
    consensus = [
        (
            "共識 1" if zh else "CONSENSUS 1",
            "被解決的只是寫程式那一段" if zh else "Only the Coding Step Is Solved",
            [("", "", "C++、Python、Verilog 交給 AI 寫" if zh else "AI writes C++, Python, Verilog"),
             ("", "", "需求、架構、取捨與簽核仍在人身上" if zh else "Specs, architecture, sign-off: still on you")],
            "#A78BFA",
        ),
        (
            "共識 2" if zh else "CONSENSUS 2",
            "瓶頸移到定義和驗證" if zh else "Bottleneck: Define & Verify",
            [(newg, "#22D3EE", "先寫 Spec 與測試，再叫 AI 實作" if zh else "spec & tests first, then AI"),
             (vet, "#F59E0B", "把踩過的坑寫成 Spec 與 checker" if zh else "turn lessons into specs & checkers")],
            "#22D3EE",
        ),
        (
            "共識 3" if zh else "CONSENSUS 3",
            "理解不能外包" if zh else "Understanding Can't Be Outsourced",
            [(newg, "#22D3EE", "計組、OS、演算法要真懂" if zh else "master comp arch, OS, algorithms"),
             (vet, "#F59E0B", "AI 寫的每一行，驗過才安心" if zh else "trust only what you've verified")],
            "#34D399",
        ),
        (
            "共識 4" if zh else "CONSENSUS 4",
            "從執行者變成指揮者" if zh else "From Executor to Conductor",
            [("", "", "你負責定義問題、設定標準" if zh else "You define the problem, set the bar"),
             ("", "", "做最後判斷；AI 負責執行" if zh else "and make the final call; AI executes")],
            "#F59E0B",
        ),
    ]
    langs = [
        ("C++", "系統軟體與效能" if zh else "Systems & performance", ["for (auto& t : tiles)", "  t.update(halo);", "pool.submit(job);"], "#60A5FA"),
        ("Python", "AI 與資料分析" if zh else "AI & data analysis", ["model = load('llm')", "df = pd.read_csv(log)", "plot(df.latency)"], "#FBBF24"),
        ("Verilog", "晶片 RTL" if zh else "Chip RTL", ["always_ff @(posedge clk)", "  if (en) q <= d;", "assign ready = ~full;"], "#34D399"),
    ]

    anim = ""
    if animated:
        rules = []
        for k in range(3):
            a = 6 + k * 18
            rules.append(
                kf(f"aisType{k}", [(0, "opacity: 0;"), (a, "opacity: 0;"), (a + 4, "opacity: 1;"), (88, "opacity: 1;"), (96, "opacity: 0;"), (100, "opacity: 0;")])
                + f" .ais-ln{k} {{ animation: aisType{k} 6s infinite linear; }}"
            )
        rules.append(kf("aisBlink", [(0, "opacity: 1;"), (50, "opacity: 0;"), (100, "opacity: 1;")]) + " .ais-caret { animation: aisBlink 0.9s infinite steps(1); }")
        anim = " ".join(rules)

    ban_fs = 29 if zh else 25
    banner = (
        f'<g class="{fr}"><defs><linearGradient id="aisBan" x1="0" y1="0" x2="1" y2="0">'
        '<stop offset="0%" stop-color="rgba(8,51,68,0.95)"/><stop offset="100%" stop-color="rgba(6,78,59,0.95)"/></linearGradient></defs>'
        '<rect x="0" y="0" width="1776" height="72" rx="36" fill="url(#aisBan)" stroke="#22D3EE" stroke-width="2.4"/>'
        f'<text x="888" y="46" text-anchor="middle" class="cv-t" font-size="{ban_fs}" font-weight="800" fill="#F8FAFC">{esc(t["banner"])}</text></g>'
    )

    # Four consensus cards: y 92..372
    cw, gap, cy, ch = 426, 24, 92, 280
    title_fs = 27 if zh else 22
    line_fs = 19 if zh else 17
    ccs: list[str] = []
    for k, (tag, title, lines, acc) in enumerate(consensus):
        x = k * (cw + gap)
        rows = []
        for j, (pre, pcol, txt) in enumerate(lines):
            ly = cy + 172 + j * 52
            if pre:
                body = (f'<tspan fill="{pcol}" font-weight="800">{esc(pre)}{"：" if zh else ": "}</tspan>'
                        f'<tspan fill="#E2E8F0">{esc(txt)}</tspan>')
            else:
                body = f'<tspan fill="#E2E8F0">{esc(txt)}</tspan>'
            rows.append(
                f'<circle cx="{x + 30}" cy="{ly - 7}" r="4.5" fill="{acc}"/>'
                f'<text x="{x + 46}" y="{ly}" class="cv-t" font-size="{line_fs}">{body}</text>'
            )
        ccs.append(
            f'<rect x="{x}" y="{cy}" width="{cw}" height="{ch}" rx="18" fill="rgba(15,23,42,0.92)" stroke="{acc}" stroke-width="2.4"/>'
            f'<rect x="{x}" y="{cy}" width="{cw}" height="8" rx="4" fill="{acc}"/>'
            f'<text x="{x + 24}" y="{cy + 46}" class="cv-m" font-size="17" font-weight="800" fill="{acc}">{esc(tag)}</text>'
            f'<text x="{x + 24}" y="{cy + 92}" class="cv-t" font-size="{title_fs}" font-weight="800" fill="#F8FAFC">{esc(title)}</text>'
            f'<line x1="{x + 24}" y1="{cy + 118}" x2="{x + cw - 24}" y2="{cy + 118}" stroke="rgba(148,163,184,0.28)" stroke-width="1.5"/>'
            + "".join(rows)
        )
    cons_g = f'<g class="{fr}">{"".join(ccs)}</g>'

    # The debate: y 392..488
    deb_fs = 23 if zh else 21
    debate = (
        f'<g class="{fr}"><defs><linearGradient id="aisBar" x1="0" y1="0" x2="1" y2="0">'
        '<stop offset="0%" stop-color="rgba(49,46,129,0.95)"/><stop offset="100%" stop-color="rgba(76,29,149,0.95)"/></linearGradient></defs>'
        '<rect x="0" y="392" width="1776" height="96" rx="18" fill="url(#aisBar)" stroke="#A78BFA" stroke-width="2.4"/>'
        '<circle cx="48" cy="440" r="24" fill="#A78BFA"/>'
        '<text x="48" y="448" text-anchor="middle" class="cv-m" font-size="20" font-weight="900" fill="#1E1B4B">AI</text>'
        f'<text x="920" y="432" text-anchor="middle" class="cv-t" font-size="{deb_fs}" font-weight="800" fill="#EDE9FE">'
        f'<tspan fill="#C4B5FD">{esc(t["deb_a_who"])}</tspan> {esc(t["deb_a"])}'
        f'<tspan fill="#A78BFA" font-weight="900">{"　⟷　"}</tspan>'
        f'<tspan fill="#C4B5FD">{esc(t["deb_b_who"])}</tspan> {esc(t["deb_b"])}</text>'
        f'<text x="920" y="470" text-anchor="middle" class="cv-t" font-size="17" fill="#CBD5E1">{esc(t["deb_sub"])}</text>'
        + "".join(
            f'<path d="M{288 + k * 600},508 L{288 + k * 600},494" stroke="#A78BFA" stroke-width="4" marker-end="url(#aisArr)"/>'
            for k in range(3)
        )
        + "</g>"
    )

    # Code cards: y 510..696
    cards: list[str] = []
    for k, (name, sub, lines, acc) in enumerate(langs):
        x, y = k * 600, 510
        code = "".join(
            f'<g class="ais-ln{j}"><text x="{x + 40}" y="{y + 108 + j * 26}" class="cv-m" font-size="18" fill="#E2E8F0" xml:space="preserve">{esc(ln)}</text></g>'
            for j, ln in enumerate(lines)
        )
        cards.append(
            f'<rect x="{x}" y="{y}" width="576" height="186" rx="16" fill="rgba(15,23,42,0.95)" stroke="{acc}" stroke-width="2.2"/>'
            f'<text x="{x + 28}" y="{y + 38}" class="cv-m" font-size="26" font-weight="900" fill="{acc}">{esc(name)}</text>'
            f'<text x="{x + 28}" y="{y + 64}" class="cv-t" font-size="16" fill="#94A3B8">{esc(sub)}</text>'
            f'<rect x="{x + 410}" y="{y + 16}" width="142" height="32" rx="16" fill="rgba(76,29,149,0.55)" stroke="#A78BFA"/>'
            f'<text x="{x + 481}" y="{y + 38}" text-anchor="middle" class="cv-t" font-size="16" font-weight="800" fill="#EDE9FE">{esc(t["stamp"])}</text>'
            f'<rect x="{x + 22}" y="{y + 78}" width="532" height="92" rx="10" fill="#070B17" stroke="rgba(148,163,184,0.25)"/>'
            f"{code}"
            f'<g class="cv-anim ais-caret"><rect x="{x + 520}" y="{y + 146}" width="11" height="20" fill="{acc}"/></g>'
        )
    code_g = f'<g class="{fr}">{"".join(cards)}</g>'

    src = f'<text x="1776" y="718" text-anchor="end" class="cv-t" font-size="14" fill="#64748B">{esc(t["src"])}</text>'

    css = FONT_CSS + " " + mode_css(animated) + " " + anim
    return (
        f'<svg class="cv-wide" viewBox="-4 -4 1784 728" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{esc(t["banner"])}">'
        '<defs><marker id="aisArr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="#A78BFA"/></marker>'
        f"<style>{css}</style></defs>"
        f"{code_g}{debate}{cons_g}{banner}{src}</svg>"
    )


# ---------------------------------------------------------------------------
# 6. One last thought: a favourite quote, with the original audio clip
# ---------------------------------------------------------------------------
def render_quote_card_svg(lang: str, animated: bool = True, audio_attrs: str = "", audio_button: str = "") -> str:
    """Two builds: the attitude line (shown on entry), then the quote itself.

    The quote group carries `audio_attrs` (data-audio-asset / data-audio-src) so the deck
    plays the clip when it is revealed; `audio_button` is an HTML button placed in a
    foreignObject inside that group (web only, never in print or fallback images).
    """
    zh = lang == "zh"
    fr = frag_cls(animated)
    t = {
        "eyebrow": "我一直很喜歡的一句話" if zh else "A LINE I'VE ALWAYS LOVED",
        "lead": "永遠保持好奇與抽絲剝繭的態度" if zh else "Always stay curious and get to the root cause",
        "lead2": "不把系統或 AI 當黑盒子，遇到任何異常都追問到底" if zh else "Never treat a system—or AI—as a black box; get to the bottom of every anomaly",
        "quote": "Stay Hungry. Stay Foolish.",
        "zh_q": "求知若飢，虛心若愚" if zh else "",
        "who": "—— Steve Jobs，2005 年史丹佛大學畢業典禮演講" if zh else "— Steve Jobs, quoting the Whole Earth Catalog, Stanford commencement, 2005",
    }
    lead_g = (
        f'<g class="{fr}">'
        f'<text x="888" y="40" text-anchor="middle" class="cv-m" font-size="20" font-weight="800" fill="#F59E0B" letter-spacing="3">{esc(t["eyebrow"])}</text>'
        f'<text x="888" y="112" text-anchor="middle" class="cv-t" font-size="{46 if zh else 40}" font-weight="800" fill="#F8FAFC">{esc(t["lead"])}</text>'
        f'<text x="888" y="166" text-anchor="middle" class="cv-t" font-size="{26 if zh else 24}" fill="#CBD5E1">{esc(t["lead2"])}</text>'
        "</g>"
    )
    btn = ""
    if animated and audio_button:
        btn = f'<foreignObject x="738" y="{(578 if zh else 528)}" width="300" height="56"><div xmlns="http://www.w3.org/1999/xhtml" style="display:flex;justify-content:center;">{audio_button}</div></foreignObject>'
    zh_q = (f'<text x="888" y="452" text-anchor="middle" class="cv-t" font-size="34" font-weight="700" fill="#FDE68A" letter-spacing="8">{esc(t["zh_q"])}</text>'
            if t["zh_q"] else "")
    quote_g = (
        f'<g class="{fr}"{audio_attrs}>'
        f'<rect x="128" y="210" width="1520" height="{(350 if zh else 300)}" rx="28" fill="rgba(120,53,15,0.30)" stroke="#F59E0B" stroke-width="2.6"/>'
        f'<text x="170" y="340" class="cv-t" font-size="120" font-weight="900" fill="rgba(245,158,11,0.35)">“</text>'
        f'<text x="888" y="{(370 if zh else 380)}" text-anchor="middle" class="cv-t" font-size="96" font-weight="900" fill="#FBBF24">{esc(t["quote"])}</text>'
        f"{zh_q}"
        f'<text x="888" y="{510 if zh else 460}" text-anchor="middle" class="cv-t" font-size="24" fill="#E2E8F0">{esc(t["who"])}</text>'
        f"{btn}</g>"
    )
    css = FONT_CSS + " " + mode_css(animated)
    return (
        f'<svg class="cv-wide" viewBox="-4 -4 1784 664" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{esc(t["quote"])}">'
        f"<defs><style>{css}</style></defs>"
        f"{lead_g}{quote_g}</svg>"
    )


RENDERERS = {
    "sw_system_leap": render_sw_system_leap_svg,
    "hpc_weather_anim": render_hpc_weather_svg,
    "secboot_vp_anim": render_secboot_vp_svg,
    "ai_shoulders": render_ai_shoulders_svg,
    "quote_card": render_quote_card_svg,
}

WIDE_KINDS = {"sw_system_leap", "ai_shoulders", "quote_card"}
