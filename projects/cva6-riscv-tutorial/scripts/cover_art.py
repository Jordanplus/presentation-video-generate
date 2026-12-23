#!/usr/bin/env python3
"""Photographs behind the YouTube covers, made on this Mac with FLUX.2-klein-4B (Apache-2.0) of the Image-gen repo.

  ~/.local/share/uv/tools/mflux/bin/python scripts/cover_art.py [ep01 ...] [--seeds 1,2,3] [--out output/scratch/cover_art]

One picture per episode and seed: <out>/<ep>_s<seed>.png, 1280 x 720; a picture that is there already is kept.
The chosen one (CHOSEN) goes to video/public/assets/covers/<ep>.jpg; the words are set over it by video/src/Cover.tsx, so the
picture itself has no letters and both languages use the same one."""
import argparse
import sys
import time
from pathlib import Path

IMAGE_GEN = Path.home() / "Gemini" / "Image-gen" / "recipes"
MODEL = "klein-4b"

HALF = " The subject fills the right half of the frame. The left half is empty, very dark navy blue background falling into shadow. "
WHOLE = " One continuous scene with a very dark navy blue background. The subject is placed on the right side, and the left side fades softly into empty shadow. "
LOOK = (
    "Photorealistic macro product photography, shallow depth of field, dramatic cyan and warm amber lighting, high contrast, crisp detail, "
    "all surfaces plain, blank and unmarked."
)
PLACE = {"ep01": WHOLE, "ep02": WHOLE, "ep03": WHOLE, "ep04": HALF, "ep05": WHOLE}
# the seed of the picture each cover uses; in ep02 an engraving on the big cube was taken out afterwards:
# ffmpeg -vf delogo=x=846:y=166:w=64:h=28
CHOSEN = {"ep01": 1, "ep02": 1, "ep03": 6, "ep04": 2, "ep05": 2}
PROMPTS = {
    # the cover of the whole series: a processor opened up, layer by layer
    "ep01": "Exploded view of one large square computer processor: five thin square layers float one above another with clear gaps between them, "
            "perfectly aligned. The top layer is a smooth dark metal lid, the middle layers are transparent glass with fine glowing cyan circuit lines "
            "and a bright glowing amber square core in the center, the bottom layer is a dark plate with rows of gold pins. Seen from slightly above.",
    # every eighth load waits for memory: one cache line holds eight values
    "ep02": "Side view of a narrow conveyor belt with one single-file line of small glowing cyan glass cubes, evenly spaced. In the middle of the "
            "line stands one giant glowing amber glass cube, five times taller than the others, stuck between the rails, and the small cubes "
            "queue up behind it. The belt crosses the right side of the picture diagonally.",
    # a CPU alone cannot start Linux: the penguin looks at a board with empty sockets
    "ep03": "A real penguin stands on a large dark computer motherboard and bends down with curiosity toward a single processor chip whose smooth "
            "blank lid glows cyan. Around the chip are several empty square sockets outlined by warm amber light. The black board is bare, matte "
            "and clean, with only a few thin copper lines.",
    # the answer is right and a bug is still there
    "ep04": "A big shiny red ladybug with black spots sits on a square silicon processor chip on a dark circuit board, seen from above and slightly "
            "from the side. Its large round glossy shell covers the body and hides the legs, only tiny feet peek out. The chip has rows of gold pins.",
    # one more pipeline stage cuts the load path in two
    "ep05": "One long horizontal glowing cyan glass tube carrying a bright beam of light over a dark silicon chip surface. One single thick solid "
            "slab of glowing amber glass stands upright across the middle of the tube, slices through it and splits it into two halves.",
}


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("eps", nargs="*", default=list(PROMPTS))
    ap.add_argument("--seeds", default="1,2,3")
    ap.add_argument("--out", type=Path, default=Path(__file__).resolve().parents[1] / "output/scratch/cover_art")
    a = ap.parse_args()
    todo = [(ep, int(s), a.out / f"{ep}_s{s}.png") for ep in a.eps for s in a.seeds.split(",")]
    todo = [t for t in todo if not t[2].exists()]
    if not todo:
        return
    sys.path.insert(0, str(IMAGE_GEN))
    import local_models as lm

    model = lm.load(MODEL, "commercial", quantize=8)
    for ep, seed, path in todo:
        t = time.time()
        lm.save(lm.generate(model, MODEL, prompt=PROMPTS[ep] + PLACE[ep] + LOOK, seed=seed, width=1280, height=720), path)
        print(f"{path.name}  {time.time() - t:.0f} s", flush=True)
        lm.free()


if __name__ == "__main__":
    main()
