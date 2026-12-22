#!/usr/bin/env python3
"""Record a session on the virtual platform: QBox boots the Linux image of the open-riscv-cva6 repo, and the commands
below are typed at its shell. Writes demo/captures/linux_on_qbox.json: {"command", "date", "typed", "events": [[s, text], ...]},
the console output, with the
seconds since the platform was started; output of the same 0.02 s is one event. The CVA6 repo is only read.

usage: capture_linux.py   (CVA6_ROOT, default ~/claude_prjs/open-riscv-cva6; needs its make qbox and make image)
"""
import datetime
import json
import os
import pty
import re
import select
import signal
import sys
import time
from pathlib import Path

ROOT = Path(os.environ.get("CVA6_ROOT", Path.home() / "claude_prjs" / "open-riscv-cva6"))
OUT = Path(__file__).resolve().parent / "captures" / "linux_on_qbox.json"
ARGV = [".tools/qbox/platforms-vp", "--gs_luafile", "vp/qbox/cva6_soc.lua"]
TYPED = ["uname -srm", "cat /proc/cpuinfo", "cat /proc/interrupts"]
LIMIT = 40

pid, fd = pty.fork()
if pid == 0:
    os.chdir(ROOT)
    os.environ["FW"] = "build/sw/fw_payload.elf"
    os.execv(ARGV[0], ARGV)
start, events, pending, sent, done = time.time(), [], "", 0, False
while time.time() - start < LIMIT:
    if select.select([fd], [], [], 0.2)[0]:
        try:
            text = os.read(fd, 65536).decode(errors="replace")
        except OSError:
            break
        now = round((time.time() - start) // 0.02 * 0.02, 2)
        if events and events[-1][0] == now:
            events[-1][1] += text
        else:
            events.append([now, text])
        pending += text
    elif re.search(r"~ # $", pending):
        if sent == len(TYPED):
            done = True
            break
        os.write(fd, TYPED[sent].encode() + b"\n")
        sent, pending = sent + 1, ""
os.kill(pid, signal.SIGTERM)
os.waitpid(pid, 0)
if not done:
    sys.exit(f"the shell did not answer within {LIMIT} s ({sent} commands typed)")
OUT.write_text(json.dumps({"command": "FW=build/sw/fw_payload.elf " + " ".join(ARGV), "date": datetime.date.today().isoformat(),
                           "typed": TYPED, "events": events}, ensure_ascii=False, indent=0) + "\n")
print(f"{OUT.name}: {len(events)} events, {events[-1][0]} s")
