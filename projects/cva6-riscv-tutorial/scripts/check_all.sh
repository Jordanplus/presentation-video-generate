#!/usr/bin/env bash
# Every automatic check of the scripts: structure, pacing and citations, then wording. Arguments: episodes (default all).
set -uo pipefail
cd "$(dirname "$0")/.."
eps=("$@"); [ ${#eps[@]} -gt 0 ] || eps=(ep01 ep02 ep03 ep04 ep05)
rc=0
for ep in "${eps[@]}"; do
  python3 -B scripts/validate_script.py "$ep" || rc=1
  python3 -B ../../.agents/skills/srt-wording-qa-skill/scripts/check_wording.py --script "episodes/$ep/scripts/script.json" || rc=1
done
exit $rc
