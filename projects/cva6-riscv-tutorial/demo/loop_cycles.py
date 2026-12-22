#!/usr/bin/env python3
"""Commit cycle of each loop instruction of sum_a and sum_b, one row per iteration, from the RTL commit trace.

usage: loop_cycles.py <elf> <trace_hart_0.dasm>
trace line: <commit cycle> 0x<pc> <priv> (0x<insn>) ...
Printed cycles are relative to the first load of the pass; "period" is the distance to the next iteration's load.
"""
import re
import subprocess
import sys

elf, trace = sys.argv[1:3]
dis = subprocess.run(["riscv64-elf-objdump", "-d", "--no-show-raw-insn", elf], capture_output=True, text=True, check=True).stdout
commits = [(int(c), int(pc, 16)) for c, pc in re.findall(r"^\s*(\d+) (0x[0-9a-f]+) ", open(trace).read(), re.M)]
for fn in ("sum_a", "sum_b"):
    body = re.search(rf"<{fn}>:\n(.*?)\n\n", dis, re.S).group(1)
    insns = [(int(a, 16), " ".join(t.split())) for a, t in re.findall(r"^\s*([0-9a-f]+):\s+(.*)$", body, re.M)]
    start = next(i for i, (_, t) in enumerate(insns) if t.startswith("ld "))
    loop = insns[start:start + 4]
    pcs = {pc: i for i, (pc, _) in enumerate(loop)}
    rows, row = [], []
    for cyc, pc in commits:
        if pc in pcs:
            if pcs[pc] == 0:
                row = []
                rows.append(row)
            row.append(cyc)
    print(f"== {fn}: " + " | ".join(f"{pc:#x} {t}" for pc, t in loop))
    for p in range(len(rows) // 64):
        it = rows[p * 64:(p + 1) * 64]
        base = it[0][0]
        print(f"-- pass {p + 1}: {it[-1][-1] - base} cycles from the first load to the last branch")
        for i, r in enumerate(it):
            nxt = it[i + 1][0] - r[0] if i < 63 else ""
            print(f"iter {i:2d}  " + " ".join(f"{c - base:5d}" for c in r) + f"   period {nxt}")
