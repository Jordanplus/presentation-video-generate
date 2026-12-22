#!/usr/bin/env python3
"""Record the secure boot demo of the open-riscv-cva6 repo: one simulated chip, five boots in a row, each on the platform
given. Drives the demo's own GUI server (demo/secure_boot/cockpit_server.py) on a copy of build/secure_boot, so neither
the repo nor the state of its GUI changes. Writes demo/captures/secure_boot_<platform>.json: per boot the console lines with the
seconds since its start, the outcome the checker expected, its verdict items and the OTP words before and after.

usage: capture_secure_boot.py spike|rtl   (needs make secure-boot in the CVA6 repo)
"""
import datetime
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

ROOT = Path(os.environ.get("CVA6_ROOT", Path.home() / "claude_prjs" / "open-riscv-cva6"))
BOOTS = ["provision", "good", "tampered", "wrong_key", "unsigned"]
platform = sys.argv[1]
port = {"spike": 8641, "rtl": 8642}[platform]
base = f"http://127.0.0.1:{port}"


def get(path):
    return urllib.request.urlopen(base + path)


with tempfile.TemporaryDirectory() as tmp:
    out = Path(tmp) / "secure_boot"
    shutil.copytree(ROOT / "build" / "secure_boot", out, ignore=shutil.ignore_patterns("gui", "run"))
    server = subprocess.Popen(
        [sys.executable, "-B", "demo/secure_boot/cockpit_server.py", "--port", str(port)], cwd=ROOT, stdout=subprocess.DEVNULL,
        env={**os.environ, "OUT": str(out), "SIM": str(ROOT / "build" / "secure_boot_sim")})
    try:
        for _ in range(50):
            try:
                otp = json.load(get("/api/state"))["otp"]
                break
            except OSError:
                time.sleep(0.1)
        boots = []
        for name in BOOTS:
            boot = {"image": name, "otp_before": otp["words"], "lines": []}
            start = time.time()
            for raw in get(f"/api/boot?image={name}&platform={platform}"):
                line = raw.decode().rstrip("\n")
                if line.startswith("event: "):
                    kind = line[7:]
                elif line.startswith("data: "):
                    data = json.loads(line[6:])
                    if kind == "line":
                        boot["lines"].append([round(time.time() - start, 3), data])
                    elif kind == "expected":
                        boot["expected"] = data
                    else:
                        otp = data["otp"]
                        boot.update(items=[{k: i[k] for k in ("id", "status")} for i in data["items"]], otp_after=otp["words"],
                                    seconds=round(time.time() - start, 1))
            boots.append(boot)
            print(name, boot["seconds"], "s", {i["status"] for i in boot["items"]}, boot["lines"][-1][1], flush=True)
    finally:
        server.terminate()
        server.wait()
dest = Path(__file__).resolve().parent / "captures" / f"secure_boot_{platform}.json"
dest.write_text(json.dumps({"platform": platform, "date": datetime.date.today().isoformat(), "boots": boots}, ensure_ascii=False, indent=1) + "\n")
