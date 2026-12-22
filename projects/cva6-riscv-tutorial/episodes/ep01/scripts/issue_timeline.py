#!/usr/bin/env python3
"""When each instruction of sum_a and sum_b issues, executes, writes back and commits: the evidence of episode 1.

usage: demo/run.sh, then issue_timeline.py  -> issue-timeline.txt next to this script (about 2 minutes)
The commit trace says only when an instruction retires. This builds two Verilator models of the CVA6 repo's testbench in
output/scratch/ep01_timeline, with waveforms: the delivered configuration, and a copy of it with one commit port instead of two.
It runs the tutorial's program without UART output (demo/run.sh, quiet.elf) on both and reads the issue stage's signals
from the waveform. The CVA6 repo is only read.
"""
import os
import re
import shutil
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
CVA6 = Path(os.environ.get("CVA6_ROOT", Path.home() / "claude_prjs" / "open-riscv-cva6"))
VERILATOR = Path(os.environ.get("VERILATOR_DIR", Path.home() / ".local/opt/verilator-5.050/bin")) / "verilator"
OUT = ROOT / "output" / "scratch" / "ep01_timeline"
ELF = ROOT / "output" / "demo" / "run" / "elf" / "quiet.elf"
SRC, TB, CFG = CVA6 / "build" / "cva6", CVA6 / "rtl" / "tb", CVA6 / "rtl" / "config" / "cv64a60ax_nofd_config_pkg.sv"
NAMES = {"sum_a": ("ld", "add", "addi", "bne"), "sum_b": ("ld", "addi", "add", "bne")}


def model(ports: int) -> tuple[str, list, list]:
    """Build and run the model with this number of commit ports: cycles per iteration, waveform samples, commit trace."""
    d = OUT / f"commit_ports_{ports}"
    shutil.rmtree(d, ignore_errors=True)
    d.mkdir(parents=True)
    text = CFG.read_text()
    assert text.count("NrCommitPorts: unsigned'(2)") == 1
    (d / "tut_config_pkg.sv").write_text(text.replace("NrCommitPorts: unsigned'(2)", f"NrCommitPorts: unsigned'({ports})"))
    env = {**os.environ, "CVA6_REPO_DIR": str(SRC), "HPDCACHE_DIR": str(SRC / "core/cache_subsystem/hpdcache"),
           "SOC_DIR": str(CVA6 / "rtl/soc"), "CC_DIR": str(CVA6 / "rtl/cc"),
           "TARGET_CFG": os.path.relpath(d / "tut", SRC / "core/include")}
    checkers = [str(p) for p in sorted(TB.glob("*.sv")) if p.name != "cva6_soc_tb.sv"]
    with open(d / "build.log", "w") as log:
        subprocess.run([str(VERILATOR), *"--cc --exe --build -j 8 --no-timing -Wno-fatal -Wno-lint -Wno-style --trace "
                        "--trace-max-width 1024 -DTB_NO_NI_EXEC_MEM --top-module cva6_soc_tb".split(),
                        "-f", str(CVA6 / "rtl/soc/Flist.soc"), str(SRC / "core/cva6_rvfi.sv"),
                        str(SRC / "vendor/pulp-platform/common_cells/src/stream_fifo.sv"), *checkers,
                        str(TB / "cva6_soc_tb.sv"), str(TB / "tb_main.cpp"), "-Mdir", str(d / "obj"),
                        "-o", str(d / "Vtrace")], check=True, env=env, cwd=d, stdout=log, stderr=log)
    tohost = re.search(r"^(\w+) \w tohost$", subprocess.run(["riscv64-elf-nm", str(ELF)], capture_output=True,
                                                          text=True, check=True).stdout, re.M).group(1)
    with open(d / "sim.log", "w") as log:
        subprocess.run([str(d / "Vtrace"), f"+dram={ELF.with_suffix('.hex')}", f"+tohost={tohost}", "+rtc_half=762",
                        "+max_cycles=2000000", "+trace=wave.vcd"], check=True, cwd=d, stdout=log, stderr=log)
    cycles = subprocess.run(["python3", "-B", str(ROOT / "demo/loop_cycles.py"), str(ELF), str(d / "trace_hart_0.dasm")],
                            capture_output=True, text=True, check=True).stdout
    return cycles, read_wave(d / "wave.vcd"), (d / "trace_hart_0.dasm").read_text().splitlines()


def read_wave(path: Path) -> list[dict]:
    """One dict per clock cycle of the signals below (the testbench dumps twice a cycle; the second one is settled)."""
    wanted = {"issue_stage_i.i_scoreboard": ["decoded_instr_i", "decoded_instr_valid_i", "decoded_instr_ack_o",
                                             "issue_pointer_q", "commit_pointer_q", "commit_ack_i", "wt_valid_i",
                                             "trans_id_i", "flush_unissued_instr_i"],
              "issue_stage_i.i_issue_read_operands": ["stall_raw"],
              "ex_stage_i": ["alu_valid_i", "branch_valid_i", "lsu_valid_i"],
              "id_stage_i": ["fetch_entry_valid_i"],
              "i_frontend": ["icache_valid_q", "icache_vaddr_q", "npc_q", "is_mispredict", "bht_prediction_shifted"]}
    scope, ids, width, value, rows, last = [], {}, {}, {}, [], None
    with open(path) as fh:
        for line in fh:
            t = line.split()
            if t[:1] == ["$scope"]:
                scope.append(t[2])
            elif t[:1] == ["$upscope"]:
                scope.pop()
            elif t[:1] == ["$var"]:
                for s, names in wanted.items():
                    if ".".join(scope).endswith("i_cva6." + s) and t[4] in names:
                        ids.setdefault(t[3], set()).add(t[4])
                        width[t[4]] = int(t[2])
            elif t[:1] == ["$enddefinitions"]:
                break
        def sample():
            rows.append({n: value.get(i, "0").zfill(width[n]) for i, ns in ids.items() for n in ns})
        for line in fh:
            if line[0] == "#":
                if last is not None and last % 2 == 0:
                    sample()
                last = int(line[1:])
            elif line[0] == "b":
                v, i = line[1:].split()
                value[i] = v
            elif line[0] in "01":
                value[line[1:].rstrip()] = line[0]
        sample()
    return rows


def table(rows: list[dict], names: dict[int, str]) -> list[dict]:
    """Per cycle: what the issue stage does, which unit starts, what is written back and what commits."""
    by_id, out = {}, []
    for r in rows:
        pc = int(r["decoded_instr_i"][:64], 2)
        name = names.get(pc, hex(pc))
        issue = ""
        if r["flush_unissued_instr_i"] == "1":
            issue = "(flushed)"
        elif r["decoded_instr_valid_i"] == "1":
            if r["decoded_instr_ack_o"] == "1":
                issue = name
                by_id[int(r["issue_pointer_q"], 2)] = name
            else:
                issue = f"{name} waits" + (" (data)" if r["stall_raw"] == "1" else "")
        ex = " ".join(u for u, s in (("LSU", "lsu_valid_i"), ("ALU", "alu_valid_i"), ("BRANCH", "branch_valid_i")) if r[s] == "1")
        ports = [int(r["trans_id_i"][i:i + 3], 2) for i in range(0, len(r["trans_id_i"]), 3)]
        wb = " ".join(by_id.get(t, "?") for v, t in zip(r["wt_valid_i"], ports) if v == "1")
        cp, n = r["commit_pointer_q"], len(r["commit_ack_i"])
        ptr = [int(cp[len(cp) - 3 * (k + 1):len(cp) - 3 * k], 2) for k in range(n)]
        commit = " ".join(by_id.get(ptr[k], "?") for k in range(n) if r["commit_ack_i"][n - 1 - k] == "1")
        out.append({"pc": pc, "issue": issue, "ex": ex, "wb": wb, "commit": commit})
    return out


def main() -> None:
    dis = subprocess.run(["riscv64-elf-objdump", "-d", str(ELF)], capture_output=True, text=True, check=True).stdout
    loops, names, code = {}, {}, []
    for fn, ops in NAMES.items():
        body = re.search(rf"<{fn}>:\n(.*?)\n\n", dis, re.S).group(1).split("\n")
        first = next(i for i, l in enumerate(body) if "\tld\t" in l)
        lines = body[first:first + 4]
        pcs = [int(l.split(":")[0], 16) for l in lines]
        loops[fn] = pcs
        names.update(zip(pcs, ops))
        code += [f"{fn}: " + " ".join(l.split()) for l in lines]
    text = [f"Issue timeline of sum_a and sum_b, written by {Path(__file__).name} (what it does and how: its first lines).",
            "RTL simulation, configuration cv64a60ax_nofd, testbench DRAM with a fixed latency. Cycles are relative to the",
            "issue of the first ld of the window. issue: the instruction in the issue stage; 'waits (data)' is stall_raw = 1.",
            "EX: the unit that starts. write back: results on the write-back ports. commit: instructions that retire.", "",
            "== the loops: address, machine code, instruction", *code]
    totals = {}
    for ports in (2, 1):
        cycles, rows, trace = model(ports)
        totals[ports] = re.findall(r"^-- pass (\d): (\d+) cycles", cycles, re.M)
        steady = [re.findall(r"^iter 4[0-7] .* period (\d+)$", part, re.M) for part in re.split(r"^-- pass", cycles, flags=re.M)[1:]]
        totals[ports] = [(*t, "/".join(sorted(set(s)))) for t, s in zip(totals[ports], steady)]
        if ports == 1:
            continue
        tab = table(rows, names)
        issued = {fn: [c for c, t in enumerate(tab) if t["issue"] == "ld" and t["pc"] == pcs[0]] for fn, pcs in loops.items()}

        def window(title, start, n):
            text.extend(["", f"== {title}", "cycle  issue             EX           write back   commit"])
            for c in range(start, start + n):
                t = tab[c]
                text.append(f"{c - start:5d}  {t['issue']:16s}  {t['ex']:11s}  {t['wb']:11s}  {t['commit']}".rstrip())
        # iteration 41 of pass 2: the data is in the D-cache and the branch prediction has settled
        window("sum_a, pass 2, two iterations from iteration 41", issued["sum_a"][64 + 40], 11)
        window("sum_b, pass 2, two iterations from iteration 41", issued["sum_b"][64 + 40], 9)
        window("sum_b, pass 1, iteration 1: the ld misses the D-cache", issued["sum_b"][0], 20)
        window("sum_b, pass 1, iteration 3: its bne is mispredicted", issued["sum_b"][2], 11)
        text += ["", "== the front end of the same window: what the instruction cache has just delivered (address), prediction",
                 "   counters of its two slots (valid, taken), PC of the next fetch, a mispredict, an entry offered to decode"]
        for c in range(issued["sum_b"][2], issued["sum_b"][2] + 11):
            r = rows[c]
            got = hex(int(r["icache_vaddr_q"], 2)) if r["icache_valid_q"] == "1" else "-"
            text.append(f"{c - issued['sum_b'][2]:5d}  got {got:12s} bht {r['bht_prediction_shifted']}  next {hex(int(r['npc_q'], 2)):12s}"
                        + ("  mispredict" if r["is_mispredict"] == "1" else "") + ("  to-decode" if r["fetch_entry_valid_i"] == "1" else ""))
        text += ["", "== sum_b, pass 1: when the frontend holds the second half of the bne (its prediction is made then), and",
                 "   when the first bne resolves (the BHT is written at the end of that cycle)"]
        base, half = issued["sum_b"][0], loops["sum_b"][3] + 2
        for c in range(base - 8, issued["sum_b"][3]):
            r = rows[c]
            if r["icache_valid_q"] == "1" and int(r["icache_vaddr_q"], 2) == half:
                text.append(f"{c - base:5d}  bne at the frontend, BHT entry valid={r['bht_prediction_shifted'][2]} taken={r['bht_prediction_shifted'][3]}")
            if tab[c]["ex"] == "BRANCH" and tab[c]["wb"] == "bne":
                text.append(f"{c - base:5d}  bne resolves")
        pos = [i for i, l in enumerate(trace) if hex(loops["sum_b"][0]) + " " in l][64 + 40]
        text += ["", "== the commit trace (trace_hart_0.dasm) of sum_b, pass 2, iterations 41 and 42", *(l.strip() for l in trace[pos:pos + 8])]
    text += ["", "== one commit port instead of two (NrCommitPorts), whole pass: first ld to last bne; period: iterations 41-48"]
    for ports, tot in totals.items():
        for fn, part in (("sum_a", tot[:2]), ("sum_b", tot[2:])):
            text += [f"commit ports {ports}: {fn} pass {p}: {c} cycles, period {s}" for p, c, s in part]
    (HERE / "issue-timeline.txt").write_text("\n".join(text) + "\n")


if __name__ == "__main__":
    main()
