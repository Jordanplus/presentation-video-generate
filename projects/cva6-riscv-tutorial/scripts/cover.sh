#!/usr/bin/env bash
# YouTube covers, 1280 x 720 JPG: cover.sh [ep01 ...] -> output/<ep>/<ep>_cover_<zh|en>.jpg, at most 2 MB each.
# An episode needs its photograph video/public/assets/covers/<ep>.jpg (scripts/cover_art.py), its entry in video/src/Cover.tsx and the Stills Cover<Ep>Zh and Cover<Ep>En in video/src/Root.tsx.
set -euo pipefail
cd "$(dirname "$0")/.."
root=$PWD
[ $# -gt 0 ] || set -- ep01
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
(cd video && npx remotion bundle src/index.ts --out-dir "$tmp/bundle" --log error)
files=()
for ep in "$@"; do
  mkdir -p "output/$ep"
  for lang in Zh En; do
    low=$(echo "$lang" | tr ZE ze)
    out="$root/output/$ep/${ep}_cover_$low.jpg"
    (cd video && npx remotion still "$tmp/bundle" "CoverEp${ep#ep}$lang" "$tmp/$ep$low.png" --image-format png --log error)
    ffmpeg -v error -y -i "$tmp/$ep$low.png" -frames:v 1 -pix_fmt yuvj444p -q:v 2 "$out"
    files+=("$out")
  done
done
python3 -B ../../.agents/skills/image-gen-skill/scripts/verify_thumbnail.py --files "${files[@]}"
