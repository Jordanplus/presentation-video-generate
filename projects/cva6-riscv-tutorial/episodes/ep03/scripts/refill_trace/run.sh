#!/usr/bin/env bash
# Measure one D-cache refill of the running example (sum_a, pass 1) on the core complex's AXI ports.
# Builds the CVA6 repo's unmodified RTL and testbench plus axi_log.sv (print-only bind) into output/scratch/ep03; the
# CVA6 repo is only read. Needs demo/run.sh first (output/demo/run/elf/quiet.elf). Writes refill_trace.txt here.
set -euo pipefail
D=$(cd "$(dirname "$0")" && pwd)
P=$(cd "$D/../../../.." && pwd)
S=$P/output/scratch/ep03
R=${CVA6_ROOT:-$HOME/claude_prjs/open-riscv-cva6}
T=$R/rtl/tb
export CVA6_REPO_DIR=$R/build/cva6 SOC_DIR=$R/rtl/soc CC_DIR=$R/rtl/cc
export HPDCACHE_DIR=$CVA6_REPO_DIR/core/cache_subsystem/hpdcache TARGET_CFG=../../../../rtl/config/cv64a60ax_nofd
mkdir -p "$S/obj" "$S/run"
cd "$S"
verilator --cc --exe --build -j 6 --no-timing -Wno-fatal -Wno-lint -Wno-style --top-module cva6_soc_tb \
  -f "$SOC_DIR/Flist.soc" "$CVA6_REPO_DIR/core/cva6_rvfi.sv" \
  "$CVA6_REPO_DIR/vendor/pulp-platform/common_cells/src/stream_fifo.sv" "$T"/{axi_protocol_checker,cvxif_protocol_checker,axi_stall_gate,ni_exec_mem,hpdcache_req_checker,cvxif_commit_checker,ni_fetch_checker,cvxif_result_delay,irq_source,ni_read_checker,pma_bus_checker,cva6_soc_tb}.sv \
  "$D/axi_log.sv" "$T/tb_main.cpp" -Mdir "$S/obj" -o "$S/sim" > build.log 2>&1
ELF=$P/output/demo/run/elf/quiet.elf
TOHOST=$(riscv64-elf-nm "$ELF" | awk '$3 == "tohost" {print $1}')
cd run
../sim "+dram=${ELF%.elf}.hex" "+tohost=$TOHOST" +rtc_half=762 +max_cycles=2000000 > sim.log 2>&1
python3 -B "$D/excerpt.py" sim.log > "$D/refill_trace.txt"
cat "$D/refill_trace.txt"
