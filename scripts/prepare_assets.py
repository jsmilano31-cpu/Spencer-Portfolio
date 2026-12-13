"""Prepare editorial portrait assets from the studio source photo.

Usage:
    python scripts/prepare_assets.py [path_to_source_image]

If no path is passed, uses `public/assets/portrait-original.jpg`.
Generates:
    - public/assets/portrait-card.png  (transparent-background waist-up portrait for Joker card)
    - public/assets/portrait-bg.jpg    (dramatic high-contrast grayscale close-up for hero background)
"""

from __future__ import annotations

import shutil
import sys
from collections import deque
from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "public" / "assets"
ORIGINAL_PATH = ASSETS_DIR / "portrait-original.jpg"
CARD_PATH = ASSETS_DIR / "portrait-card.png"
CARD_WEBP_PATH = ASSETS_DIR / "portrait-card.webp"
BG_PATH = ASSETS_DIR / "portrait-bg.jpg"
BG_WEBP_PATH = ASSETS_DIR / "portrait-bg.webp"


def _remove_studio_backdrop(img: Image.Image) -> Image.Image:
    """Remove bright low-saturation studio background via corner flood-fill with soft feathering."""
    rgba = img.convert("RGBA")
    w, h = rgba.size
    pixels = rgba.load()

    # Estimate backdrop color from top corners
    corners = [
        pixels[4, 4][:3],
        pixels[w - 5, 4][:3],
        pixels[4, h // 4][:3],
        pixels[w - 5, h // 4][:3],
    ]
    bg_r = sum(c[0] for c in corners) / len(corners)
    bg_g = sum(c[1] for c in corners) / len(corners)
    bg_b = sum(c[2] for c in corners) / len(corners)

    def color_dist(r: int, g: int, b: int) -> float:
        return ((r - bg_r) ** 2 + (g - bg_g) ** 2 + (b - bg_b) ** 2) ** 0.5

    def is_backdrop(r: int, g: int, b: int) -> bool:
        dist = color_dist(r, g, b)
        max_c = max(r, g, b)
        min_c = min(r, g, b)
        sat = (max_c - min_c) / max(max_c, 1)
        lum = 0.299 * r + 0.587 * g + 0.114 * b
        # Bright, low-saturation studio backdrop near sampled corner tone
        return (dist < 46 and lum > 175 and sat < 0.16) or (dist < 28 and lum > 155)

    visited = bytearray(w * h)
    mask = Image.new("L", (w, h), 255)
    mask_px = mask.load()

    q: deque[tuple[int, int]] = deque()
    # Seed edges (top, left, right — bottom contains dark clothes/chair)
    for x in range(w):
        for y in (0, 1):
            r, g, b, _ = pixels[x, y]
            if is_backdrop(r, g, b):
                idx = y * w + x
                if not visited[idx]:
                    visited[idx] = 1
                    q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            r, g, b, _ = pixels[x, y]
            if is_backdrop(r, g, b):
                idx = y * w + x
                if not visited[idx]:
                    visited[idx] = 1
                    q.append((x, y))

    while q:
        cx, cy = q.popleft()
        mask_px[cx, cy] = 0
        for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if not visited[idx]:
                    r, g, b, _ = pixels[nx, ny]
                    if is_backdrop(r, g, b):
                        visited[idx] = 1
                        q.append((nx, ny))

    # Soften boundary transitions and reduce white fringe
    soft_mask = mask.filter(ImageFilter.GaussianBlur(radius=1.4))
    sm_px = soft_mask.load()
    for y in range(h):
        for x in range(w):
            a = sm_px[x, y]
            if 0 < a < 255:
                r, g, b, _ = pixels[x, y]
                dist = color_dist(r, g, b)
                if dist < 58:
                    # Smooth feather based on distance to backdrop color
                    factor = max(0.0, min(1.0, (dist - 18) / 42.0))
                    a = int(a * factor)
                    # Slightly darken fringe pixels to avoid bright halo on dark/paper bg
                    r = int(r * (0.85 + 0.15 * factor))
                    g = int(g * (0.85 + 0.15 * factor))
                    b = int(b * (0.85 + 0.15 * factor))
                    pixels[x, y] = (r, g, b, a)
                else:
                    pixels[x, y] = (r, g, b, a)
            else:
                r, g, b, _ = pixels[x, y]
                pixels[x, y] = (r, g, b, a)

    return rgba


def _warm_editorial_grade(img: Image.Image) -> Image.Image:
    """Apply subtle warm print toning while preserving alpha channel."""
    alpha = img.getchannel("A")
    rgb = img.convert("RGB")
    rgb = ImageEnhance.Contrast(rgb).enhance(1.08)
    rgb = ImageEnhance.Color(rgb).enhance(0.95)
    # Slight warm shift (rich sepia/paper warmth)
    r, g, b = rgb.split()
    r = r.point(lambda v: min(255, int(v * 1.03)))
    g = g.point(lambda v: min(255, int(v * 1.00)))
    b = b.point(lambda v: max(0, int(v * 0.94)))
    graded = Image.merge("RGB", (r, g, b)).convert("RGBA")
    graded.putalpha(alpha)
    return graded


def build_assets(source_path: Path) -> None:
    ASSETS_DIR.mkdir(parents=True, exist_ok=True)
    if source_path.resolve() != ORIGINAL_PATH.resolve():
        shutil.copy2(source_path, ORIGINAL_PATH)

    src = ImageOps.exif_transpose(Image.open(ORIGINAL_PATH)).convert("RGB")
    w, h = src.size

    # 1. Joker Card portrait crop — head in upper third, arms/chair reach frame edges,
    #    cutting right at the bottom of the chair seat so there is zero white gap below
    card_box = (
        int(w * 0.19),
        int(h * 0.042),
        int(w * 0.82),
        int(h * 0.548),
    )
    card_crop = src.crop(card_box)
    card_cutout = _remove_studio_backdrop(card_crop)
    card_graded = _warm_editorial_grade(card_cutout)
    card_graded.save(CARD_PATH, format="PNG", optimize=True)
    card_graded.save(CARD_WEBP_PATH, format="WEBP", quality=88, method=6)

    # 2. Soft eye-level grayscale close-up for the hero background panel.
    #    The source face is small, so softness is embraced (upscale + blur);
    #    shader film grain and CSS fade masks finish the look.
    bg_box = (
        int(w * 0.38),
        int(h * 0.10),
        int(w * 0.68),
        int(h * 0.29),
    )
    bg_crop = src.crop(bg_box)
    bg_cutout = _remove_studio_backdrop(bg_crop)
    bg_alpha = bg_cutout.getchannel("A").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    bg_cutout.putalpha(bg_alpha)
    charcoal = Image.new("RGBA", bg_cutout.size, (20, 19, 19, 255))
    bg_comp = Image.alpha_composite(charcoal, bg_cutout).convert("L")
    target_w = 1000
    target_h = int(bg_comp.height * target_w / bg_comp.width)
    bg_comp = bg_comp.resize((target_w, target_h), Image.Resampling.LANCZOS)
    bg_comp = bg_comp.filter(ImageFilter.GaussianBlur(2.2))
    bg_comp = ImageEnhance.Contrast(bg_comp).enhance(1.22)
    bg_comp = ImageEnhance.Brightness(bg_comp).enhance(0.9)
    bg_comp.save(BG_PATH, format="JPEG", quality=86, optimize=True)
    bg_comp.save(BG_WEBP_PATH, format="WEBP", quality=80, method=6)

    print(f"Generated {CARD_PATH} ({card_graded.size})")
    print(f"Generated {BG_PATH} ({bg_comp.size})")


if __name__ == "__main__":
    arg_path = Path(sys.argv[1]) if len(sys.argv) > 1 else ORIGINAL_PATH
    if not arg_path.exists():
        raise SystemExit(f"Source image not found: {arg_path}")
    build_assets(arg_path)
