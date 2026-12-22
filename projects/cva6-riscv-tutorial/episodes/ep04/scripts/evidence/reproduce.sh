#!/usr/bin/env bash
# Evidence for ep04 chapter 2: compare the PRINTING array-sum program (output/demo/run/elf/01_array_sum.elf) with Spike.
#   result_print.txt  the raw comparison: stops at event 545, where the Spike log line starts with the UART character 'R'
#   result_clean.txt  the same comparison after the UART characters are taken off the front of the log lines: event 551
#   polls.txt         how often each side polled the UART status register per printed character (printf_ only)
#   insn_kinds.txt    how many of the 192 instructions the quiet program retired (insn_kinds.py)
# The CVA6 repo is only read; the simulator logs go to output/scratch/ep04_evidence. Run demo/run.sh first.
set -euo pipefail
S=$(cd "$(dirname "$0")" && pwd); T=$(cd "$S/../../../.." && pwd); W=$T/output/scratch/ep04_evidence; R=${CVA6_ROOT:-$HOME/claude_prjs/open-riscv-cva6}
ELF=$T/output/demo/run/elf/01_array_sum.elf
TOHOST=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["examples"]["01_array_sum"]["tohost"])' "$T/output/demo/run/BUILD_INFO.json")
HALF=$(python3 -c 'import json,sys; h=json.load(open(sys.argv[1]))["hart"]; print(h["clock_hz"]//h["timebase_hz"]//2)' "$R/soc/memory_map.json")
mkdir -p "$W/rtl" "$W/spike"
(cd "$W/rtl" && "$R/build/rtl_sim/cv64a60ax_nofd/Vcva6_soc_tb" "+dram=${ELF%.elf}.hex" "+tohost=$TOHOST" "+rtc_half=$HALF" +max_cycles=2000000 +rvfi_trace=rvfi.trace > sim.log 2>&1)
(cd "$R" && PYTHONDONTWRITEBYTECODE=1 FW=$ELF OUT=$W/spike BOOT_TIMEOUT=60 LOG_COMMITS=true bash vp/spike/run.sh > "$W/spike/run.log" 2>&1)
LC_ALL=C sed -E 's/^.+(core   0: )/\1/' "$W/spike/console.log" > "$W/spike/console_clean.log"
for v in print:console clean:console_clean; do
  python3 -B "$R/dv/trace_compare.py" "$W/spike/${v#*:}.log" "$W/rtl/rvfi.trace" --bootrom 0x0:0x10000 > "$S/result_${v%%:*}.txt" || true
done
{ grep -an '0x0000000100000424 (0x00eb2023)' "$W/spike/console.log" | sed -n 1,4p; } > "$S/spike_glued_lines.txt"
python3 -B - "$W" > "$S/polls.txt" <<'PY'
import re, sys
S = sys.argv[1]
POLL, SEND = "000000010000041c", "0000000100000424"   # printf_: lw a5,0(s1) of the status register; sw a4,0(s6) of the character
def count(pcs):
    n, out = 0, []
    for pc in pcs:
        if pc == POLL: n += 1
        elif pc == SEND: out.append(n); n = 0
    return out
rtl = count(f[2] for f in map(str.split, open(f"{S}/rtl/rvfi.trace")) if f[0] == "R")
spk = count(m.group(1) for m in (re.match(r"core   0: 3 0x([0-9a-f]{16})", l) for l in open(f"{S}/spike/console_clean.log", errors="replace")) if m)
print(f"RTL:   {len(rtl)} characters, {sum(rtl)} polls, first ten per character {rtl[:10]}")
print(f"Spike: {len(spk)} characters, {sum(spk)} polls, first ten per character {spk[:10]}")
PY
python3 -B "$S/insn_kinds.py" > "$S/insn_kinds.txt"
