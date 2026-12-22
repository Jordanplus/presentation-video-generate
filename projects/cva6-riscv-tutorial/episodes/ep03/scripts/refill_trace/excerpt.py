#!/usr/bin/env python3
"""usage: excerpt.py <sim.log of run.sh>. Cycle 0 is the commit of the 8th load of sum_a, pass 1 (the last element of the
first cache line); the 9th load needs the next line. Prints the events from there to the commit of the 9th load."""
import re
import sys

LD, ARRAY_A = 0x100000700, 0x100001000
ev = [(int(c), t) for c, t in re.findall(r"^AXI (\d+) (.*)$", open(sys.argv[1]).read(), re.M)]
loads = [i for i, (_, t) in enumerate(ev) if t == f"commit pc={LD:016x}"][:64]


def window(k):
    """Events from the commit of load k (counted from 1) to the commit of load k + 1, cycles relative to the first."""
    a, b = loads[k - 1], loads[k]
    return [(ev[i][0] - ev[a][0], ev[i][1]) for i in range(a, b + 1)]


print("sum_a pass 1: from the commit of load 8 (cycle 0) to the commit of load 9")
for c, t in window(8):
    print(f"cycle {c:2d}  {t}")
shape = [(c, re.sub(r"(addr|data)=\w+", r"\1", t)) for c, t in window(8)]
same = [k for k in range(8, 64, 8) if [(c, re.sub(r"(addr|data)=\w+", r"\1", t)) for c, t in window(k)] == shape]
print(f"loads whose next load misses and shows the same cycle pattern: {same}")
first = next((c, t) for c, t in ev if "mem AR" in t)
print(f"first request on the memory port after reset: {first[1]}")
