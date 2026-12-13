"""Generate baked editorial textures for the JM. portfolio.

Usage:
    python scripts/generate_textures.py

Outputs (deterministic, seeded) into public/assets/textures/:
    paper-tile.webp      1024x1024 tileable warm paper (multiply texture / no-WebGL fallback)
    ink-grunge.webp      512x512 tileable RGBA alpha mask (worn ink: specks, scratches, wear)
    crimson-circle.webp  900x900 RGBA distressed crimson ink circle
    card-stock.webp      820x1200 aged playing-card face
    torn-sheet-a.webp    760x980 RGBA pale paper sheet with torn diagonal top edge
    torn-strip-b.webp    960x150 RGBA pale paper strip torn on both long edges
"""

from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "assets" / "textures"

CRIMSON = np.array([168, 30, 24], dtype=np.float32)
CRIMSON_DEEP = np.array([112, 16, 12], dtype=np.float32)
CRIMSON_HI = np.array([196, 52, 40], dtype=np.float32)


# ---------------------------------------------------------------------------
# Noise helpers
# ---------------------------------------------------------------------------
def value_noise(w: int, h: int, cells_x: int, cells_y: int, rng: np.random.Generator, tile: bool = True) -> np.ndarray:
    """Smooth value noise in [0, 1] via bicubic upsampling of a random grid (tileable)."""
    grid = rng.random((cells_y, cells_x)).astype(np.float32)
    if tile:
        big = np.tile(grid, (3, 3))
        img = Image.fromarray(big, mode="F").resize((w * 3, h * 3), Image.Resampling.BICUBIC)
        arr = np.asarray(img, dtype=np.float32)[h : 2 * h, w : 2 * w]
    else:
        img = Image.fromarray(grid, mode="F").resize((w, h), Image.Resampling.BICUBIC)
        arr = np.asarray(img, dtype=np.float32)
    return np.clip(arr, 0.0, 1.0)


def fbm(w: int, h: int, base_cells: int, octaves: int, rng: np.random.Generator,
        tile: bool = True, stretch: tuple[float, float] = (1.0, 1.0), gain: float = 0.5) -> np.ndarray:
    total = np.zeros((h, w), dtype=np.float32)
    amp, norm = 1.0, 0.0
    for o in range(octaves):
        cx = max(1, int(base_cells * (2 ** o) * stretch[0]))
        cy = max(1, int(base_cells * (2 ** o) * stretch[1]))
        total += amp * value_noise(w, h, cx, cy, rng, tile)
        norm += amp
        amp *= gain
    total /= norm
    lo, hi = np.percentile(total, 0.5), np.percentile(total, 99.5)
    return np.clip((total - lo) / max(hi - lo, 1e-6), 0.0, 1.0)


def specks(w: int, h: int, density: float, rng: np.random.Generator, blur: float = 0.8) -> np.ndarray:
    """Soft random specks in [0, 1] (1 = speck)."""
    raw = (rng.random((h, w)) < density).astype(np.float32) * 255
    img = Image.fromarray(raw.astype(np.uint8), mode="L").filter(ImageFilter.GaussianBlur(blur))
    arr = np.asarray(img, dtype=np.float32) / 255.0
    return np.clip(arr * 4.0, 0.0, 1.0)


def scratches(w: int, h: int, count: int, rng: np.random.Generator, max_len: float = 0.35,
              width: tuple[int, int] = (1, 2), wrap: bool = True) -> np.ndarray:
    img = Image.new("L", (w, h), 0)
    draw = ImageDraw.Draw(img)
    for _ in range(count):
        x0, y0 = rng.random() * w, rng.random() * h
        ang = rng.normal(0.25, 0.6)
        length = rng.random() * max_len * min(w, h) + 10
        x1, y1 = x0 + np.cos(ang) * length, y0 + np.sin(ang) * length
        val = int(110 + rng.random() * 145)
        lw = int(rng.integers(width[0], width[1] + 1))
        offsets = [(0, 0)]
        if wrap:
            offsets = [(dx, dy) for dx in (-w, 0, w) for dy in (-h, 0, h)]
        for dx, dy in offsets:
            draw.line([(x0 + dx, y0 + dy), (x1 + dx, y1 + dy)], fill=val, width=lw)
    img = img.filter(ImageFilter.GaussianBlur(0.6))
    return np.asarray(img, dtype=np.float32) / 255.0


def to_rgb(arr: np.ndarray) -> Image.Image:
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode="RGB")


def to_rgba(arr: np.ndarray) -> Image.Image:
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode="RGBA")


def save_webp(img: Image.Image, name: str, quality: int = 82) -> None:
    path = OUT_DIR / name
    img.save(path, format="WEBP", quality=quality, method=6)
    print(f"  {name:<22} {img.size[0]}x{img.size[1]:<5} {path.stat().st_size / 1024:7.1f} KB")


# ---------------------------------------------------------------------------
# Textures
# ---------------------------------------------------------------------------
def make_paper_tile(rng: np.random.Generator) -> Image.Image:
    s = 1024
    mottle = fbm(s, s, 3, 5, rng)
    fibers = fbm(s, s, 6, 4, rng, stretch=(1.0, 5.0))  # stretched horizontally
    fine = rng.random((s, s)).astype(np.float32)
    stains = np.clip((fbm(s, s, 2, 4, rng) - 0.68) / 0.28, 0, 1)

    lum = 1.0 - 0.028 * mottle - 0.028 * fibers - 0.026 * (fine - 0.5) - 0.022 * stains
    base = np.array([252, 248, 240], dtype=np.float32)
    tint = np.array([0.0, 2.5, 7.0], dtype=np.float32)
    rgb = base[None, None, :] * lum[..., None] - tint[None, None, :] * stains[..., None]
    return to_rgb(rgb)


def make_ink_grunge(rng: np.random.Generator) -> Image.Image:
    s = 512
    wear = fbm(s, s, 5, 5, rng)
    worn = np.clip((wear - 0.68) / 0.24, 0, 1)  # broad letterpress roller wear
    sp = specks(s, s, 0.00045, rng, blur=1.1)    # subtle ink tooth, not starry dots
    sc = scratches(s, s, 14, rng, max_len=0.22)
    grain = rng.random((s, s)).astype(np.float32)

    alpha = 1.0 - 0.26 * worn - 0.38 * sp - 0.32 * sc - 0.09 * (grain - 0.5)
    alpha = np.clip(alpha, 0.45, 1.0) * 255
    rgba = np.stack([alpha, alpha, alpha, alpha], axis=-1)
    return to_rgba(rgba)


def make_crimson_circle(rng: np.random.Generator) -> Image.Image:
    s = 900
    c = s / 2
    radius = s * 0.47
    yy, xx = np.mgrid[0:s, 0:s].astype(np.float32)
    r = np.hypot(xx - c, yy - c) / radius

    edge_noise = fbm(s, s, 6, 5, rng, tile=False)
    edge = r + 0.045 * (edge_noise - 0.5) + 0.02 * (rng.random((s, s)) - 0.5)
    alpha = np.clip((1.0 - edge) * 70.0, 0.0, 1.0)

    ink = fbm(s, s, 4, 5, rng, tile=False)
    streaks = fbm(s, s, 3, 4, rng, tile=False, stretch=(0.25, 3.0))  # roller streaks
    t = np.clip(0.25 + 0.55 * ink + 0.25 * (streaks - 0.5), 0, 1)
    rgb = CRIMSON_DEEP[None, None, :] * (1 - t[..., None]) + CRIMSON[None, None, :] * t[..., None]
    hi = np.clip((streaks - 0.7) / 0.3, 0, 1) * 0.5
    rgb = rgb * (1 - hi[..., None]) + CRIMSON_HI[None, None, :] * hi[..., None]

    # Darker burnt rim + inner shading
    rim = np.clip((r - 0.82) / 0.18, 0, 1)
    rgb *= (1.0 - 0.28 * rim)[..., None]

    # Knocked-out specks and scuffs (paper shows through)
    sp = specks(s, s, 0.0028, rng, blur=1.0)
    sp_big = specks(s, s, 0.00025, rng, blur=3.0)
    sc = scratches(s, s, 24, rng, max_len=0.22, wrap=False)
    worn = np.clip((fbm(s, s, 5, 4, rng, tile=False) - 0.72) / 0.18, 0, 1)
    alpha *= np.clip(1.0 - 0.9 * sp - 0.85 * sp_big - 0.6 * sc - 0.45 * worn, 0, 1)

    grain = (rng.random((s, s)).astype(np.float32) - 0.5) * 18
    rgb += grain[..., None]
    rgba = np.concatenate([rgb, (alpha * 255)[..., None]], axis=-1)
    return to_rgba(rgba)


def make_card_stock(rng: np.random.Generator) -> Image.Image:
    w, h = 820, 1200
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    mottle = fbm(w, h, 3, 5, rng, tile=False)
    fibers = fbm(w, h, 5, 4, rng, tile=False, stretch=(1.0, 4.0))
    fine = rng.random((h, w)).astype(np.float32)

    # Edge & corner aging (distance to nearest edge)
    d = np.minimum(np.minimum(xx, w - 1 - xx), np.minimum(yy, h - 1 - yy))
    edge_noise = fbm(w, h, 8, 4, rng, tile=False)
    edge_age = np.clip(1.0 - (d + 18 * edge_noise) / 70.0, 0, 1) ** 1.6
    cdx = np.minimum(xx, w - 1 - xx)
    cdy = np.minimum(yy, h - 1 - yy)
    corner_age = np.clip(1.0 - np.hypot(cdx, cdy) / 260.0, 0, 1) ** 2

    # Foxing spots
    fox = np.zeros((h, w), dtype=np.float32)
    for _ in range(26):
        fx, fy = rng.random() * w, rng.random() * h
        fr = 4 + rng.random() * 22
        strength = 0.15 + rng.random() * 0.35
        fox += strength * np.exp(-(((xx - fx) ** 2 + (yy - fy) ** 2) / (2 * fr * fr)))
    fox = np.clip(fox, 0, 1)

    sc = scratches(w, h, 40, rng, max_len=0.3, wrap=False)

    base = np.array([241, 235, 223], dtype=np.float32)
    lum = 1.0 - 0.05 * mottle - 0.035 * fibers - 0.03 * (fine - 0.5) - 0.05 * sc
    rgb = base[None, None, :] * lum[..., None]
    age_col = np.array([150, 118, 82], dtype=np.float32)
    age = np.clip(0.42 * edge_age + 0.3 * corner_age + 0.32 * fox, 0, 0.7)
    rgb = rgb * (1 - age[..., None]) + age_col[None, None, :] * age[..., None]
    # Light scuff highlights
    rgb += (sc * 10.0)[..., None]
    return to_rgb(rgb)


def torn_mask(w: int, h: int, edge_fn, rng: np.random.Generator) -> tuple[np.ndarray, np.ndarray]:
    """Return (alpha, fringe) arrays; edge_fn(x) -> y boundary (pixels kept below)."""
    xs = np.arange(w, dtype=np.float32)
    jag = fbm(w, 1, 24, 5, rng, tile=False)[0] - 0.5
    micro = rng.random(w).astype(np.float32) - 0.5
    boundary = edge_fn(xs) + jag * 22 + micro * 3
    yy = np.arange(h, dtype=np.float32)[:, None]
    dist = yy - boundary[None, :]
    alpha = np.clip(dist / 1.5, 0, 1)
    fiber_noise = rng.random((h, w)).astype(np.float32)
    fringe = np.clip(1.0 - dist / 9.0, 0, 1) * (dist > -3)
    alpha = np.maximum(alpha, (fringe > 0) * (fiber_noise > 0.55) * 0.85 * fringe)
    return alpha, fringe


def make_torn_sheet(rng: np.random.Generator) -> Image.Image:
    w, h = 760, 980
    alpha, fringe = torn_mask(w, h, lambda x: 120 + (x / w) * -90 + 0.0006 * (x - w / 2) ** 2 * 0.2, rng)
    mottle = fbm(w, h, 3, 4, rng, tile=False)
    fine = rng.random((h, w)).astype(np.float32)
    base = np.array([238, 233, 224], dtype=np.float32)
    lum = 1.0 - 0.05 * mottle - 0.03 * (fine - 0.5)
    rgb = base[None, None, :] * lum[..., None]
    rgb = rgb * (1 - 0.6 * fringe[..., None]) + np.array([252, 250, 245])[None, None, :] * 0.6 * fringe[..., None]
    rgba = np.concatenate([rgb, (alpha * 255)[..., None]], axis=-1)
    return to_rgba(rgba)


def make_torn_strip(rng: np.random.Generator) -> Image.Image:
    w, h = 960, 150
    top_alpha, top_fringe = torn_mask(w, h, lambda x: 22 + 0 * x, rng)
    bot_alpha, bot_fringe = torn_mask(w, h, lambda x: 22 + 0 * x, rng)
    bot_alpha, bot_fringe = bot_alpha[::-1], bot_fringe[::-1]
    alpha = np.minimum(top_alpha, bot_alpha)
    fringe = np.maximum(top_fringe, bot_fringe)
    mottle = fbm(w, h, 4, 4, rng, tile=False)
    base = np.array([236, 231, 221], dtype=np.float32)
    rgb = base[None, None, :] * (1.0 - 0.05 * mottle)[..., None]
    rgb = rgb * (1 - 0.6 * fringe[..., None]) + np.array([252, 250, 245])[None, None, :] * 0.6 * fringe[..., None]
    rgba = np.concatenate([rgb, (alpha * 255)[..., None]], axis=-1)
    return to_rgba(rgba)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    print(f"Generating textures -> {OUT_DIR}")
    save_webp(make_paper_tile(np.random.default_rng(11)), "paper-tile.webp", quality=78)
    save_webp(make_ink_grunge(np.random.default_rng(23)), "ink-grunge.webp", quality=85)
    save_webp(make_crimson_circle(np.random.default_rng(7)), "crimson-circle.webp", quality=84)
    save_webp(make_card_stock(np.random.default_rng(31)), "card-stock.webp", quality=80)
    save_webp(make_torn_sheet(np.random.default_rng(41)), "torn-sheet-a.webp", quality=82)
    save_webp(make_torn_strip(np.random.default_rng(53)), "torn-strip-b.webp", quality=82)
    total = sum(p.stat().st_size for p in OUT_DIR.glob("*.webp"))
    print(f"Total texture weight: {total / 1024:.1f} KB")


if __name__ == "__main__":
    main()
