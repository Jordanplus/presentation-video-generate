#!/bin/bash
# Verilator model of the reference SoC with NrLoadPipeRegs=1 (one more stage on the load return path). Sources are only
# read from the CVA6 repo; every output goes to output/scratch/ep05_ld1. Same verilator command as rtl/tb/verilate.sh there.
set -euo pipefail
R=${CVA6_ROOT:-$HOME/claude_prjs/open-riscv-cva6}
S=$(cd "$(dirname "$0")/../../../.." && pwd)/output/scratch/ep05_ld1; mkdir -p "$S"
export PATH="$HOME/.local/opt/verilator-$(sed -n 's/^VERILATOR_VERSION *= *//p' "$R/env/versions.mk")/bin:$PATH"
export CVA6_REPO_DIR=$(cd "$R/build/cva6" && pwd -P) SOC_DIR=$R/rtl/soc CC_DIR=$R/rtl/cc
export HPDCACHE_DIR=$CVA6_REPO_DIR/core/cache_subsystem/hpdcache
mkdir -p "$S/ld1"
sed "s/NrLoadPipeRegs: int'(0)/NrLoadPipeRegs: int'(1)/" "$R/rtl/config/cv64a60ax_nofd_config_pkg.sv" > "$S/ld1/cv64a60ax_nofd_config_pkg.sv"
diff "$R/rtl/config/cv64a60ax_nofd_config_pkg.sv" "$S/ld1/cv64a60ax_nofd_config_pkg.sv" || true
export TARGET_CFG=$(python3 -c 'import os,sys; print(os.path.relpath(sys.argv[1], sys.argv[2])[:-len("_config_pkg.sv")])' "$S/ld1/cv64a60ax_nofd_config_pkg.sv" "$CVA6_REPO_DIR/core/include")
T=$R/rtl/tb
cd "$S/ld1"
verilator --version
verilator --cc --exe --build -j 6 --no-timing -Wno-fatal -Wno-lint -Wno-style --top-module cva6_soc_tb \
  -f "$SOC_DIR/Flist.soc" "$CVA6_REPO_DIR/core/cva6_rvfi.sv" "$CVA6_REPO_DIR/vendor/pulp-platform/common_cells/src/stream_fifo.sv" \
  $T/axi_protocol_checker.sv $T/cvxif_protocol_checker.sv $T/axi_stall_gate.sv $T/ni_exec_mem.sv $T/hpdcache_req_checker.sv \
  $T/cvxif_commit_checker.sv $T/ni_fetch_checker.sv $T/cvxif_result_delay.sv $T/irq_source.sv $T/ni_read_checker.sv \
  $T/pma_bus_checker.sv $T/cva6_soc_tb.sv $T/tb_main.cpp -Mdir "$S/ld1/obj" -o "$S/ld1/Vcva6_soc_tb" > verilate.log 2>&1 || { tail -30 verilate.log; exit 1; }
ls -la Vcva6_soc_tb
