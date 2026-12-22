#!/usr/bin/env bash
# The measurements of episode 2 that demo/run.sh does not make; writes measurements.txt here. Needs demo/run.sh to have run.
# The CVA6 repo is only read: the printing model is built from a copy in output/scratch/ep02_measure (about one minute).
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
P=$(cd "$HERE/../../../.." && pwd)
export CVA6_ROOT=${CVA6_ROOT:-$HOME/claude_prjs/open-riscv-cva6}
OUT=$P/output/scratch/ep02_measure; T=$OUT/tree
STD=$CVA6_ROOT/build/rtl_sim/cv64a60ax_nofd/Vcva6_soc_tb   # the prebuilt model
rm -rf "$OUT"; mkdir -p "$T/build"
cp -R "$CVA6_ROOT/rtl" "$CVA6_ROOT/soc" "$T/"
rsync -a --exclude docs --exclude verif "$CVA6_ROOT/build/cva6" "$T/build/"
python3 -B "$HERE/add_prints.py" "$T"
OUT=build/mon bash "$T/rtl/tb/verilate.sh" cv64a60ax_nofd
MON=$T/build/mon/Vcva6_soc_tb

build() {  # <name> <source>
  mkdir -p "$OUT/$1"
  python3 - "$P/output/demo" "$OUT/$1/prog.elf" "$2" <<'PY'
import json, subprocess, sys
demo, elf, src = sys.argv[1:]
flags = json.load(open(f"{demo}/run/BUILD_INFO.json"))["flags"]
srcs = [f"{demo}/src/bsp/{f}" for f in ("crt0.S", "trap.S", "mode.S", "bsp.c")] + [src]
subprocess.run(["riscv64-elf-gcc", *flags, "-Wl,--no-warn-rwx-segments", *srcs, "-lgcc", "-o", elf], check=True)
PY
  python3 -B "$CVA6_ROOT/rtl/tb/elf2hex.py" "$OUT/$1/prog.elf" "$OUT/$1/prog.hex" > /dev/null
}
run() {  # <model> <directory> <elf without .elf> <plusargs>
  local model=$1 dir=$2 prog=$3; shift 3
  mkdir -p "$dir"
  (cd "$dir" && "$model" "+dram=$prog.hex" "+tohost=$(riscv64-elf-nm "$prog.elf" | awk '$3 == "tohost" {print $1}')" \
    +rtc_half=762 +max_cycles=3000000 "$@" > sim.log 2>&1)
  grep -q '^TOHOST 1$' "$dir/sim.log" || { echo "FAIL: $dir/sim.log"; exit 1; }
}
Q=$P/output/demo/run/elf/quiet
run "$MON" "$OUT/loop/mon" "$Q"
for n in 0 1 5 10 20; do
  run "$STD" "$OUT/loop/delay$n" "$Q" "+dram_r_delay=$n"
  python3 -B "$P/demo/loop_cycles.py" "$Q.elf" "$OUT/loop/delay$n/trace_hart_0.dasm" > "$OUT/loop/delay$n/loop.txt"
done
build overlap "$HERE/overlap.c"; build sv39_loop "$HERE/sv39_loop.c"; build ex06 "$CVA6_ROOT/sw/examples/06_sv39/main.c"
for p in overlap sv39_loop ex06; do run "$MON" "$OUT/$p/mon" "$OUT/$p/prog"; run "$STD" "$OUT/$p/std" "$OUT/$p/prog"; done
for p in overlap sv39_loop ex06; do cmp "$OUT/$p/mon/trace_hart_0.dasm" "$OUT/$p/std/trace_hart_0.dasm"; done
cmp "$OUT/loop/mon/trace_hart_0.dasm" "$OUT/loop/delay0/trace_hart_0.dasm"
python3 -B "$HERE/excerpt.py" "$OUT" "$Q.elf" > "$HERE/measurements.txt"
echo "wrote $HERE/measurements.txt"
