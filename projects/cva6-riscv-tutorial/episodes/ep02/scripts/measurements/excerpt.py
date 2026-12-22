#!/usr/bin/env python3
"""excerpt.py <output directory of measure.sh> <quiet.elf>: the lines the script of episode 2 cites."""
import re, subprocess, sys
from pathlib import Path
O, QUIET = Path(sys.argv[1]), sys.argv[2]
rd = lambda f: (O / f).read_text(errors="replace")
evs = lambda f: [(int(a), b.rstrip()) for a, b in re.findall(r"@(\d+) ([A-Z][^\n@]*)", rd(f))]
nm = lambda elf: {l.split()[2]: int(l.split()[0], 16) for l in subprocess.run(["riscv64-elf-nm", str(elf)], capture_output=True, text=True, check=True).stdout.splitlines() if len(l.split()) == 3}
commits = lambda f: [(int(a), int(b, 16)) for a, b in re.findall(r"^\s*(\d+) 0x([0-9a-f]+) ", rd(f), re.M)]
def show(ev, t0, last, keep, skip=lambda t, e: False):
    for t, e in ev:
        if t0 <= t <= t0 + last and re.match(keep, e) and not skip(t, e): print(f"  cycle {t - t0:2d}  {e}")
at = lambda ev, text: next(t for t, e in ev if e.startswith(text))

print("""Measurements for the script of episode 2, written by measure.sh (what it does: its first lines).
RTL simulation, configuration cv64a60ax_nofd, on the prebuilt model and on a copy of the same RTL with $display lines
added (add_prints.py); measure.sh checks that both models give the same commit trace. The memory is the testbench's
DRAM model: it offers the first beat in the cycle after it takes the request.
LU: load unit. MH: miss handler of the D-cache. PTW: page table walker. DRAM: the SoC's memory port.
""")
sym = nm(QUIET); a = sym["array_a"]
print("== A. The ld of sum_a, pass 1 (demo/01_array_sum without printing). Cycle 0: the D-cache takes the ld's request")
ev = evs("loop/mon/sim.log"); done = []
for name, el, last in (("number 8 (element 7): hit", 7, 2), ("number 9 (element 8): miss, a new line", 8, 19)):
    t0 = at(ev, f"LU req+gnt va={a + 8 * el:016x}")
    print(name)
    show(ev, t0, last, ".", lambda t, e: t == t0 and "COMMIT" in e)
    done.append(at(ev, f"LU result va={a + 8 * el:016x}") - t0)
print(f"the ld has its data in cycle {done[0]} on the hit, in cycle {done[1]} on the miss: {done[1] - done[0]} cycles more")
print("\n== B. The same program with a slower memory: +dram_r_delay=<n> makes every beat wait n more cycles")
for n in (0, 1, 5, 10, 20):
    t = rd(f"loop/delay{n}/loop.txt")
    p, q = (int(re.search(rf"iter  {i} .*period (\d+)", t)[1]) for i in (7, 6))
    tot = re.findall(r"pass \d: (\d+) cycles", t)
    print(f"n={n:2d}: iteration 8 takes {p} cycles, {p - q} more than a normal one ({q}); sum_a pass 1 {tot[0]}, pass 2 {tot[1]}")
print("\n== C. Eight loads of eight lines that are not in the cache (overlap.c). Commit cycles from the first ld on")
s, tr = nm(O / "overlap/prog.elf"), commits("overlap/std/trace_hart_0.dasm")
for f, what in (("chain", "each ld followed by its add"), ("batch", "eight ld, then eight add")):
    dis = subprocess.run(["riscv64-elf-objdump", "-d", "--no-show-raw-insn", str(O / "overlap/prog.elf")], capture_output=True, text=True, check=True).stdout
    body = re.search(rf"<{f}>:\n(.*?)\n\n", dis, re.S)[1]
    ins = [int(x, 16) for x, _ in re.findall(r"^\s*([0-9a-f]+):\s+(ld|add)\s", body, re.M)]
    c = [t for t, pc in tr if pc in ins][16:]  # the first 16: the warm-up call
    assert len(ins) == len(c) == 16, (f, len(ins), len(c))
    print(f"{f} ({what}): {' '.join(str(t - c[0]) for t in c)}; {c[-1] - c[0]} cycles")
    # the same run in the model that prints: its cycles start elsewhere, so they are taken from its own commit of the first ld
    ev = evs("overlap/mon/sim.log")
    z = [t for t, e in ev if e.startswith("COMMIT pc=") and int(e.split("=")[1], 16) in ins][16]
    first = 0x100001000 if f == "chain" else 0x100002000
    for what, text in (("requests", "LU req+gnt"), ("data", "LU result")):
        ts = [min(t - z for t, e in ev if t > z - 30 and e.startswith(f"{text} va={first + 64 * i:016x}")) for i in range(8)]
        print(f"  {what} of the eight ld: {' '.join(map(str, ts))}")
print("\n== D. sum_a in S-mode with Sv39, the array in one 4 KiB page at virtual address 0x4000_0000 (sv39_loop.c)")
ev = evs("sv39_loop/mon/sim.log")
walks = sum(1 for t, e in ev if re.match(r"PTW start va=000000004000\w+ instr=0", e))
print(f"page table walks for the array's page in 2 passes (128 loads): {walks}")
t0 = at(ev, "LU req+gnt va=0000000040000000"); t1 = at(ev, "LU result va=0000000040000000")
print("the first ld (TLB miss)")
show(ev, t0, t1 - t0, "PTW|LU")
t0 = at(ev, "LU req+gnt va=0000000040000008")
print("the next ld (TLB hit, D-cache hit)")
show(ev, t0, 1, "LU")
print("printed by the program: " + "; ".join(re.findall(r"RESULT (.*)", rd("sv39_loop/std/sim.log"))))
print("\n== E. sw/examples/06_sv39 of the CVA6 repo, unchanged: the first two walks for data")
s = nm(O / "ex06/prog.elf")
print("tables: " + ", ".join(f"{k} {s[k]:#x}" for k in ("root", "l1", "l0", "page_a")))
ev = evs("ex06/mon/sim.log")
for va, last in (("0000000040000000", 41), ("0000000040001000", 10)):
    print(f"walk for virtual address 0x{va.lstrip('0')}")
    show(ev, at(ev, f"PTW start va={va} instr=0"), last, "PTW|LU result")
print("\n== F. Addresses of the two arrays of demo/01_array_sum")
for k in ("array_a", "array_b"): print(f"{k} {sym[k]:#x}")
