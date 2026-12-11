#!/usr/bin/env python3
"""Scan bilingual scripts (script.json) or .zh.srt/.en.srt files for Taiwan/US semiconductor wording issues."""

from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import asdict, dataclass
from pathlib import Path

SRT_TIME_RE = re.compile(
    r"^(\d{2}:\d{2}:\d{2},\d{3})\s+-->\s+(\d{2}:\d{2}:\d{2},\d{3})$"
)
CJK_CHAR_RE = re.compile(r"[\u4e00-\u9fff]")
EXTRA_SIMPLIFIED_CHARS = frozenset("机网与体优万价构确赶适并没")


def find_simplified_chars(text: str) -> list[str]:
    """Detect Simplified Chinese characters using Big5 (cp950) vs GB2312 plus common overlaps."""
    hits: list[str] = []
    for ch in dict.fromkeys(CJK_CHAR_RE.findall(text)):
        if ch in EXTRA_SIMPLIFIED_CHARS:
            hits.append(ch)
            continue
        try:
            ch.encode("cp950")
        except UnicodeEncodeError:
            try:
                ch.encode("gb2312")
                hits.append(ch)
            except UnicodeEncodeError:
                pass
    return hits


@dataclass(frozen=True)
class WordingRule:
    """Single regex rule checking zh-TW or en-US semiconductor terminology."""

    rule_id: str
    lang: str  # "zh" or "en"
    severity: str  # "ERROR" or "WARN"
    pattern: re.Pattern[str]
    suggestion: str
    reason: str


@dataclass(frozen=True)
class Finding:
    """Single detected wording issue with location and snippet."""

    rule_id: str
    lang: str
    severity: str
    location: str
    matched: str
    suggestion: str
    reason: str
    context: str


ZH_RULES: tuple[WordingRule, ...] = (
    WordingRule(
        "ZH001",
        "zh",
        "ERROR",
        re.compile(r"流片"),
        "投片／下線／Tape-Out",
        "「流片」為中國大陸用語；台灣半導體業界慣用「投片」或「Tape-Out」。",
    ),
    WordingRule(
        "ZH002",
        "zh",
        "ERROR",
        re.compile(r"芯片"),
        "晶片",
        "台灣標準用詞為「晶片」。",
    ),
    WordingRule(
        "ZH003",
        "zh",
        "ERROR",
        re.compile(r"內存"),
        "記憶體",
        "台灣標準用詞為「記憶體」。",
    ),
    WordingRule(
        "ZH004",
        "zh",
        "ERROR",
        re.compile(r"寄存器"),
        "暫存器",
        "台灣數位設計標準用詞為「暫存器」。",
    ),
    WordingRule(
        "ZH005",
        "zh",
        "ERROR",
        re.compile(r"總線"),
        "匯流排",
        "台灣標準用詞為「匯流排」。",
    ),
    WordingRule(
        "ZH006",
        "zh",
        "ERROR",
        re.compile(r"固件"),
        "韌體",
        "台灣標準用詞為「韌體」。",
    ),
    WordingRule(
        "ZH007",
        "zh",
        "ERROR",
        re.compile(r"軟件"),
        "軟體",
        "台灣標準用詞為「軟體」。",
    ),
    WordingRule(
        "ZH008",
        "zh",
        "ERROR",
        re.compile(r"硬件"),
        "硬體",
        "台灣標準用詞為「硬體」。",
    ),
    WordingRule(
        "ZH009",
        "zh",
        "ERROR",
        re.compile(r"調試"),
        "除錯／Debug",
        "台灣業界固定用「除錯」或「Debug」。",
    ),
    WordingRule(
        "ZH010",
        "zh",
        "ERROR",
        re.compile(r"仿真"),
        "模擬",
        "台灣 IC 設計慣用「模擬」。",
    ),
    WordingRule(
        "ZH011",
        "zh",
        "ERROR",
        re.compile(r"串行"),
        "循序（流程）／串列（介面）",
        "「串行」為大陸用語；流程請改「循序」，通訊介面請改「串列」。",
    ),
    WordingRule(
        "ZH012",
        "zh",
        "ERROR",
        re.compile(r"並行"),
        "平行／並列",
        "「並行」在計算與測試脈絡台灣慣用「平行」（如高平行度測試）。",
    ),
    WordingRule(
        "ZH013",
        "zh",
        "ERROR",
        re.compile(r"死鎖"),
        "死結（Deadlock）",
        "台灣系統與硬體架構標準名詞為「死結」。",
    ),
    WordingRule(
        "ZH014",
        "zh",
        "ERROR",
        re.compile(r"映射"),
        "對應／Memory Map",
        "「映射」為大陸用語；台灣常用「記憶體對應表」或直接講「Memory Map」。",
    ),
    WordingRule(
        "ZH015",
        "zh",
        "ERROR",
        re.compile(r"不定態"),
        "未知態／X 態（X-state）",
        "台灣驗證工程師慣用「未知態」或「X-state」。",
    ),
    WordingRule(
        "ZH016",
        "zh",
        "ERROR",
        re.compile(r"握手"),
        "交握（Handshake）",
        "台灣匯流排與協定語境固定稱「交握」。",
    ),
    WordingRule(
        "ZH017",
        "zh",
        "ERROR",
        re.compile(r"數位孿生"),
        "數位分身（Digital Twin）",
        "「數位孿生」為大陸譯詞；台灣產學界標準譯名為「數位分身」。",
    ),
    WordingRule(
        "ZH018",
        "zh",
        "ERROR",
        re.compile(r"本地部署"),
        "地端部署（On-Premise）",
        "台灣企業部署相對於雲端慣稱「地端部署」。",
    ),
    WordingRule(
        "ZH019",
        "zh",
        "ERROR",
        re.compile(r"掩膜"),
        "光罩",
        "台灣半導體製程標準用詞為「光罩」。",
    ),
    WordingRule(
        "ZH020",
        "zh",
        "ERROR",
        re.compile(r"(?:管腳|引腳)"),
        "腳位／接腳（Pin）",
        "台灣標準用詞為「腳位」或「接腳」。",
    ),
    WordingRule(
        "ZH021",
        "zh",
        "ERROR",
        re.compile(r"字節"),
        "位元組（byte）",
        "台灣標準用詞為「位元組」或英文「byte」。",
    ),
    WordingRule(
        "ZH022",
        "zh",
        "ERROR",
        re.compile(r"比特"),
        "位元（bit）",
        "台灣標準用詞為「位元」或英文「bit」。",
    ),
    WordingRule(
        "ZH023",
        "zh",
        "ERROR",
        re.compile(r"哈希"),
        "雜湊（Hash）",
        "台灣標準用詞為「雜湊」。",
    ),
    WordingRule(
        "ZH024",
        "zh",
        "ERROR",
        re.compile(r"(?<![演])算法"),
        "演算法",
        "台灣標準用詞為「演算法」。",
    ),
    WordingRule(
        "ZH025",
        "zh",
        "ERROR",
        re.compile(r"可執行文件"),
        "執行檔（Binary）",
        "台灣稱「執行檔」，不用「文件」指檔案。",
    ),
    WordingRule(
        "ZH026",
        "zh",
        "ERROR",
        re.compile(r"引導程序"),
        "Bootloader／開機程式",
        "台灣韌體界慣用「Bootloader」或「開機程式」。",
    ),
    WordingRule(
        "ZH027",
        "zh",
        "ERROR",
        re.compile(r"時鐘"),
        "時脈（Clock）",
        "台灣數位電路脈絡固定稱「時脈」。",
    ),
    WordingRule(
        "ZH028",
        "zh",
        "ERROR",
        re.compile(r"帶寬"),
        "頻寬（Bandwidth）",
        "台灣標準用詞為「頻寬」。",
    ),
    WordingRule(
        "ZH029",
        "zh",
        "ERROR",
        re.compile(r"緩存"),
        "快取（Cache）",
        "台灣標準用詞為「快取」。",
    ),
    WordingRule(
        "ZH030",
        "zh",
        "ERROR",
        re.compile(r"複位"),
        "重置（Reset）",
        "台灣數位設計慣用「重置」或「Reset」。",
    ),
    WordingRule(
        "ZH031",
        "zh",
        "ERROR",
        re.compile(r"上電"),
        "通電／送電",
        "台灣硬體實驗室慣用「通電」。",
    ),
    WordingRule(
        "ZH032",
        "zh",
        "ERROR",
        re.compile(r"遮罩的?(?:中斷|IRQ)"),
        "遮蔽的中斷（Masked IRQ）",
        "動作語境應為「遮蔽」而非「遮罩」。",
    ),
    WordingRule(
        "ZH033",
        "zh",
        "ERROR",
        re.compile(r"平臺"),
        "平台",
        "全片需統一使用「平台」，避免與異體字「平臺」混用。",
    ),
    WordingRule(
        "ZH034",
        "zh",
        "ERROR",
        re.compile(r"(?:完成|邏輯|RTL)\s*綜合|綜合工具"),
        "合成／邏輯合成",
        "Synthesis 在台灣慣稱「合成」或「邏輯合成」。",
    ),
    WordingRule(
        "ZH035",
        "zh",
        "WARN",
        re.compile(r"運行"),
        "執行（程式）／運作（系統）",
        "台灣口語很少說「運行」，建議依語境改為「執行」或「運作」。",
    ),
    WordingRule(
        "ZH036",
        "zh",
        "WARN",
        re.compile(r"優化"),
        "最佳化／調校",
        "台灣正式技術用語多為「最佳化」；口語亦可改為「調校」或「改善」。",
    ),
    WordingRule(
        "ZH037",
        "zh",
        "WARN",
        re.compile(r"開機碼"),
        "Bootloader／開機程式",
        "「開機碼」略顯生硬，建議直稱「Bootloader」或「開機程式」。",
    ),
    WordingRule(
        "ZH038",
        "zh",
        "WARN",
        re.compile(r"公有雲端"),
        "公有雲",
        "台灣業界通常簡稱「公有雲」（對應「地端」）。",
    ),
    WordingRule(
        "ZH039",
        "zh",
        "WARN",
        re.compile(r"光罩重開"),
        "重開光罩／光罩改版（Mask Respin）",
        "台灣多說「重開光罩」或直接講「Mask Respin」。",
    ),
    WordingRule(
        "ZH040",
        "zh",
        "WARN",
        re.compile(r"形式等價"),
        "等價性檢查（Equivalence Check / LEC）",
        "台灣驗證工程師多稱「等價性檢查」或「LEC」。",
    ),
    WordingRule(
        "ZH041",
        "zh",
        "WARN",
        re.compile(r"測試電路板"),
        "評估板（EVB）／Bring-Up 測試板",
        "建議改為台灣工程師常講的「測試板」或「評估板（EVB）」。",
    ),
    WordingRule(
        "ZH042",
        "zh",
        "WARN",
        re.compile(r"Hybrid\s*混合平[台臺]|混合平[台臺]"),
        "Hybrid Emulation（混合模擬；若接 FPGA 則為 Hybrid Prototyping）",
        "VP 橋接 Emulator 跑 RTL IP 在業界固定稱 Hybrid Emulation，切勿籠統稱「混合平台」。",
    ),
    WordingRule(
        "ZH043",
        "zh",
        "ERROR",
        re.compile(r"回片"),
        "晶片從晶圓廠回來／Silicon Back",
        "「回片」為中國大陸半導體術語；台灣 IC 設計業界慣用「Silicon Back」或「晶片從晶圓廠回來」。",
    ),
)

EN_RULES: tuple[WordingRule, ...] = (
    WordingRule(
        "EN001",
        "en",
        "ERROR",
        re.compile(r"\bmount(?:s|ed|ing)?\s+(?:a\s+)?(?:full\s+)?(?:Linux\s+)?kernel\b", re.I),
        "boot a full Linux kernel (mount applies to rootfs/filesystems)",
        "Technical verb misuse: kernels are booted, filesystems are mounted.",
    ),
    WordingRule(
        "EN002",
        "en",
        "ERROR",
        re.compile(r"\bmounts\s+onto\s+a\s+test\s+board\b", re.I),
        "is mounted onto a bring-up board (or EVB)",
        "A chip is passively mounted onto a board; US engineers call it a bring-up board or EVB.",
    ),
    WordingRule(
        "EN003",
        "en",
        "ERROR",
        re.compile(r"\bfor\s+over\s+ten-x\s+speedups\b", re.I),
        "delivering 10x+ speedups",
        "Awkward phrasing and non-standard numeric notation in written subtitles.",
    ),
    WordingRule(
        "EN004",
        "en",
        "WARN",
        re.compile(r"\bhardware\s+code\b", re.I),
        "RTL code / synthesizable RTL",
        "US chip designers refer to RTL or SystemVerilog/Verilog, rarely 'hardware code'.",
    ),
    WordingRule(
        "EN005",
        "en",
        "WARN",
        re.compile(r"\bhundreds\s+of\s+thousands\s+of\s+minutes\b", re.I),
        "weeks or months of wall-clock time",
        "Unidiomatic time scale in US engineering speech; use weeks or months.",
    ),
    WordingRule(
        "EN006",
        "en",
        "WARN",
        re.compile(r"\bsilicon\s+back\b", re.I),
        "first silicon / post-silicon bring-up",
        "'Silicon back' is informal shorthand; prefer 'first silicon' or 'silicon returns from the fab' on-screen.",
    ),
    WordingRule(
        "EN007",
        "en",
        "WARN",
        re.compile(r"\bchip\s+doubles?\b", re.I),
        "pre-silicon platforms / virtual prototypes / stand-ins",
        "'Chip double' is a pedagogical metaphor rather than standard US industry terminology; keep strictly framed as a metaphor or prefer standard terms.",
    ),
    WordingRule(
        "EN008",
        "en",
        "WARN",
        re.compile(r"\bgolden\s+netlist\b", re.I),
        "sign-off netlist / gate-level netlist",
        "Post-synthesis handoff is usually called a 'sign-off netlist' or 'gate-level netlist'.",
    ),
    WordingRule(
        "EN009",
        "en",
        "WARN",
        re.compile(r"\bten-x\b", re.I),
        "10x",
        "Use numeric '10x' in script/subtitle display text (TTS pronunciation belongs in en_pronunciation.json).",
    ),
    WordingRule(
        "EN010",
        "en",
        "WARN",
        re.compile(r"\bhybrid\s+platforms?\b", re.I),
        "hybrid emulation (VP + Emulator) / hybrid prototyping (VP + FPGA)",
        "Standard EDA term for virtual CPUs bridged to RTL IP in an emulator is 'hybrid emulation'.",
    ),
)


def extract_context(text: str, start: int, end: int, radius: int = 18) -> str:
    """Return compact single-line context window around a regex match."""
    lo = max(0, start - radius)
    hi = min(len(text), end + radius)
    snippet = text[lo:hi].replace("\n", " ").strip()
    prefix = "..." if lo > 0 else ""
    suffix = "..." if hi < len(text) else ""
    return f"{prefix}{snippet}{suffix}"


def scan_text(text: str, location: str, rules: tuple[WordingRule, ...]) -> list[Finding]:
    """Run wording rules against a single text field."""
    findings: list[Finding] = []
    if rules is ZH_RULES:
        simp = find_simplified_chars(text)
        if simp:
            pos = text.find(simp[0])
            findings.append(
                Finding(
                    rule_id="ZH099",
                    lang="zh",
                    severity="ERROR",
                    location=location,
                    matched="".join(simp),
                    suggestion="改用台灣繁體中文標準用字",
                    reason="偵測到簡體中文字元，台灣繁體中文文稿與簡報嚴禁混入簡體字。",
                    context=extract_context(text, pos, pos + 1),
                )
            )
    for rule in rules:
        for match in rule.pattern.finditer(text):
            findings.append(
                Finding(
                    rule_id=rule.rule_id,
                    lang=rule.lang,
                    severity=rule.severity,
                    location=location,
                    matched=match.group(0),
                    suggestion=rule.suggestion,
                    reason=rule.reason,
                    context=extract_context(text, match.start(), match.end()),
                )
            )
    return findings


def _iter_deck_strings(obj: object, prefix: str = "") -> list[tuple[str, str]]:
    out: list[tuple[str, str]] = []
    if isinstance(obj, str):
        out.append((prefix, obj))
    elif isinstance(obj, list):
        for i, item in enumerate(obj):
            out.extend(_iter_deck_strings(item, f"{prefix}[{i}]"))
    elif isinstance(obj, dict):
        for k, v in obj.items():
            out.extend(_iter_deck_strings(v, f"{prefix}.{k}" if prefix else k))
    return out


def scan_slides_json(path: Path) -> list[Finding]:
    """Scan all *_zh and *_en fields in a presentation slides.json deck."""
    data = json.loads(path.read_text(encoding="utf-8"))
    findings: list[Finding] = []
    for loc, txt in _iter_deck_strings(data):
        if loc.endswith("_zh") or "_zh[" in loc:
            findings.extend(scan_text(txt, loc, ZH_RULES))
        elif loc.endswith("_en") or "_en[" in loc:
            findings.extend(scan_text(txt, loc, EN_RULES))
    return findings


def scan_script_json(path: Path) -> list[Finding]:
    """Scan all Chinese and English text fields in scripts/script.json."""
    data = json.loads(path.read_text(encoding="utf-8"))
    findings: list[Finding] = []

    meta = data.get("meta", {})
    if meta.get("title_zh"):
        findings.extend(scan_text(meta["title_zh"], "meta.title_zh", ZH_RULES))
    if meta.get("title_en"):
        findings.extend(scan_text(meta["title_en"], "meta.title_en", EN_RULES))

    for ch in data.get("chapters", []):
        ch_num = ch.get("chapter_num", "?")
        if ch.get("title_zh"):
            findings.extend(scan_text(ch["title_zh"], f"ch{ch_num}.title_zh", ZH_RULES))
        if ch.get("title_en"):
            findings.extend(scan_text(ch["title_en"], f"ch{ch_num}.title_en", EN_RULES))

        for sc in ch.get("scenes", []):
            sid = sc.get("id", "unknown")
            if sc.get("narration_zh"):
                findings.extend(scan_text(sc["narration_zh"], f"{sid}.narration_zh", ZH_RULES))
            if sc.get("narration_en"):
                findings.extend(scan_text(sc["narration_en"], f"{sid}.narration_en", EN_RULES))
            if sc.get("on_screen_title"):
                findings.extend(
                    scan_text(sc["on_screen_title"], f"{sid}.on_screen_title", EN_RULES)
                )
            for idx, bullet in enumerate(sc.get("on_screen_bullets", [])):
                findings.extend(
                    scan_text(bullet, f"{sid}.on_screen_bullets[{idx}]", EN_RULES)
                )
    return findings


def parse_srt_blocks(path: Path) -> list[tuple[str, str, str]]:
    """Parse an SRT file into (index, timestamp, text) tuples."""
    content = path.read_text(encoding="utf-8-sig").strip()
    if not content:
        return []
    blocks: list[tuple[str, str, str]] = []
    for raw_block in re.split(r"\r?\n\s*\r?\n", content):
        lines = [ln.strip() for ln in raw_block.splitlines() if ln.strip()]
        if len(lines) < 2:
            continue
        cue_idx = lines[0]
        ts_match = SRT_TIME_RE.match(lines[1])
        timestamp = lines[1] if ts_match else "unknown_time"
        text = " ".join(lines[2:] if ts_match else lines[1:])
        blocks.append((cue_idx, timestamp, text))
    return blocks


def scan_srt_file(path: Path, lang: str) -> list[Finding]:
    """Scan a .zh.srt or .en.srt file cue by cue."""
    rules = ZH_RULES if lang == "zh" else EN_RULES
    findings: list[Finding] = []
    for cue_idx, timestamp, text in parse_srt_blocks(path):
        loc = f"{path.name}#cue{cue_idx}[{timestamp}]"
        findings.extend(scan_text(text, loc, rules))
    return findings


def main(argv: list[str] | None = None) -> int:
    """CLI entrypoint for automated semiconductor wording QA."""
    parser = argparse.ArgumentParser(
        description="Check script.json or .zh.srt/.en.srt for Taiwan/US semiconductor wording."
    )
    parser.add_argument("--script", type=Path, help="Path to scripts/script.json")
    parser.add_argument("--slides", type=Path, help="Path to presentation slides.json")
    parser.add_argument("--zh-srt", type=Path, help="Path to Traditional Chinese .zh.srt")
    parser.add_argument("--en-srt", type=Path, help="Path to English .en.srt")
    parser.add_argument(
        "--strict",
        action="store_true",
        help="Treat WARN findings as errors (exit code 1).",
    )
    parser.add_argument(
        "--json-out",
        type=Path,
        default=None,
        help="Optional path to write structured JSON findings.",
    )
    args = parser.parse_args(argv)

    if not any([args.script, args.slides, args.zh_srt, args.en_srt]):
        parser.error("Provide at least one of --script, --slides, --zh-srt, or --en-srt.")

    findings: list[Finding] = []
    for label, path in [
        ("--script", args.script),
        ("--slides", args.slides),
        ("--zh-srt", args.zh_srt),
        ("--en-srt", args.en_srt),
    ]:
        if path is not None and not path.is_file():
            print(f"[ERROR] Missing input file for {label}: {path}", file=sys.stderr)
            return 2

    if args.script:
        findings.extend(scan_script_json(args.script))
    if args.slides:
        findings.extend(scan_slides_json(args.slides))
    if args.zh_srt:
        findings.extend(scan_srt_file(args.zh_srt, "zh"))
    if args.en_srt:
        findings.extend(scan_srt_file(args.en_srt, "en"))

    if args.json_out:
        args.json_out.parent.mkdir(parents=True, exist_ok=True)
        args.json_out.write_text(
            json.dumps([asdict(f) for f in findings], ensure_ascii=False, indent=2),
            encoding="utf-8",
        )

    errors = [f for f in findings if f.severity == "ERROR"]
    warns = [f for f in findings if f.severity == "WARN"]

    for f in findings:
        print(
            f"[{f.severity}] {f.rule_id} ({f.lang}) @ {f.location}: "
            f"'{f.matched}' -> {f.suggestion} | {f.context}"
        )

    print(
        f"\nSummary: {len(errors)} ERROR(s), {len(warns)} WARN(s), "
        f"{len(findings)} total finding(s)."
    )

    if errors or (args.strict and warns):
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
