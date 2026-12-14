"""Process the user's uploaded handwritten signature for the static playing card.

Usage:
    python scripts/prepare_signature.py [path_to_signature_png]

Rotates 90° counter-clockwise (vertical -> horizontal), crops tightly to ink,
normalizes ink color to deep editorial charcoal (#151312) while preserving
anti-aliased alpha, and exports `public/assets/signature.webp` & `.png`.
"""

from __future__ import annotations

import shutil
import sys
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "public" / "assets"
RAW_PATH = ASSETS_DIR / "signature-raw.png"
OUT_PNG = ASSETS_DIR / "signature.png"
OUT_WEBP = ASSETS_DIR / "signature.webp"


def process_signature(src_path: Path) -> None:
    ASSETS_DIR.mkdir(parents=True, exist_ok=True)
    if src_path.resolve() != RAW_PATH.resolve():
        shutil.copy2(src_path, RAW_PATH)

    img = ImageOps.exif_transpose(Image.open(RAW_PATH)).convert("RGBA")

    # Rotate 90° counter-clockwise if taller than wide (vertical -> horizontal)
    if img.height > img.width:
        img = img.rotate(90, expand=True)

    # Extract alpha (or darkness if opaque white background)
    r, g, b, a = img.split()
    alpha_extrema = a.getextrema()
    if alpha_extrema[0] >= 250:
        # Opaque background: derive alpha from inverted luminance
        gray = img.convert("L")
        mask = ImageOps.invert(gray).point(lambda v: 0 if v < 28 else min(255, int(v * 1.15)))
    else:
        mask = a

    # Crop tightly around ink strokes with small breathing margin
    bbox = mask.getbbox()
    if not bbox:
        raise SystemExit("Signature image appears empty.")
    pad = 8
    crop_box = (
        max(0, bbox[0] - pad),
        max(0, bbox[1] - pad),
        min(img.width, bbox[2] + pad),
        min(img.height, bbox[3] + pad),
    )
    mask = mask.crop(crop_box)

    # Recolor to crisp dark editorial ink (#151312) with original anti-aliased alpha
    ink = Image.new("RGBA", mask.size, (21, 19, 18, 255))
    ink.putalpha(mask)
    ink.thumbnail((640, 320), Image.Resampling.LANCZOS)

    ink.save(OUT_PNG, format="PNG", optimize=True)
    ink.save(OUT_WEBP, format="WEBP", quality=92, method=6)
    print(f"Generated {OUT_PNG} & {OUT_WEBP} ({ink.size})")


if __name__ == "__main__":
    arg = Path(sys.argv[1]) if len(sys.argv) > 1 else RAW_PATH
    if not arg.exists():
        raise SystemExit(f"Signature file not found: {arg}")
    process_signature(arg)
