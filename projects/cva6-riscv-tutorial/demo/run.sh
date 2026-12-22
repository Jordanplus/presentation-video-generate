#!/usr/bin/env bash
# Run the tutorial's example on Spike and on the CVA6 RTL model, with the harness and the prebuilt models of the
# open-riscv-cva6 repo. Every output goes to this project's output/demo; the CVA6 repo is only read.
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
CVA6_ROOT=${CVA6_ROOT:-$HOME/claude_prjs/open-riscv-cva6}
OUT=$HERE/../output/demo
rm -rf "$OUT"; mkdir -p "$OUT/src"
cp -R "$CVA6_ROOT/sw/examples/bsp" "$HERE/01_array_sum" "$OUT/src/"
OUT=$(cd "$OUT" && pwd)
PYTHONDONTWRITEBYTECODE=1 EXAMPLES_DIR=$OUT/src OUT=$OUT/run STATUS_OUT=$OUT/status.json \
  PLATFORMS="${PLATFORMS:-spike cv64a60ax_nofd}" python3 "$CVA6_ROOT/sw/examples/run.py"
test -s "$OUT/run/run/cv64a60ax_nofd/01_array_sum/sim.log"  # the harness passes with 0 runs when a platform name is unknown

# build <elf> <extra flags>: the same sources and flags as the harness, plus the extra ones; prints the tohost address
build() {
  python3 - "$OUT" "$@" <<'PY'
import json, subprocess, sys
out, elf, *extra = sys.argv[1:]
flags = json.load(open(f"{out}/run/BUILD_INFO.json"))["flags"]
srcs = [f"{out}/src/bsp/{f}" for f in ("crt0.S", "trap.S", "mode.S", "bsp.c")] + [f"{out}/src/01_array_sum/main.c"]
subprocess.run(["riscv64-elf-gcc", *flags, "-Wl,--no-warn-rwx-segments", *extra, *srcs, "-lgcc", "-o", elf], check=True)
PY
  python3 -B "$CVA6_ROOT/rtl/tb/elf2hex.py" "$1" "${1%.elf}.hex" | sed 's/tohost=//'
}
RTC_HALF=$(python3 -c 'import json,sys; h=json.load(open(sys.argv[1]))["hart"]; print(h["clock_hz"]//h["timebase_hz"]//2)' "$CVA6_ROOT/soc/memory_map.json")
# rtl <directory> <elf> <tohost> <more plusargs>: run the RTL model there
rtl() {
  mkdir -p "$1"
  (cd "$1" && "$CVA6_ROOT/build/rtl_sim/cv64a60ax_nofd/Vcva6_soc_tb" "+dram=${2%.elf}.hex" "+tohost=$3" \
    "+rtc_half=$RTC_HALF" +max_cycles=2000000 "${@:4}" > sim.log 2>&1)
}

# Mispredicted branches: the same program with the other event number.
ELF=$OUT/run/elf/mispredict.elf
TOHOST=$(build "$ELF" -DEVENT=10)
rtl "$OUT/mispredict" "$ELF" "$TOHOST"
grep RESULT "$OUT/mispredict/sim.log"

# Without UART output (a loop that polls a device runs a different number of times on Spike and on the RTL), with every
# retired instruction logged on both sides, then compared one by one.
ELF=$OUT/run/elf/quiet.elf
TOHOST=$(build "$ELF" -DQUIET)
rtl "$OUT/compare/rtl" "$ELF" "$TOHOST" +rvfi_trace=rvfi.trace
mkdir -p "$OUT/compare/spike"
(cd "$CVA6_ROOT" && FW=$ELF OUT=$OUT/compare/spike BOOT_TIMEOUT=60 LOG_COMMITS=true bash vp/spike/run.sh > "$OUT/compare/spike/run.log" 2>&1)
python3 -B "$CVA6_ROOT/dv/trace_compare.py" "$OUT/compare/spike/console.log" "$OUT/compare/rtl/rvfi.trace" --bootrom 0x0:0x10000 \
  | tee "$OUT/compare/result.txt"
python3 -B "$HERE/loop_cycles.py" "$ELF" "$OUT/compare/rtl/trace_hart_0.dasm" > "$OUT/loop_cycles.txt"
