"""Sync real GitHub project metadata & capture live Edge screenshots into data/portfolio.json.

Usage:
    python scripts/sync_projects.py

Reads `data/projects.config.json`, fetches language/updated metadata from GitHub
(skipping private repo URL exposure for privateRepo=true), captures 1440x900
screenshots of live deployments via headless Microsoft Edge, compresses them to
960x600 WebP in `public/assets/projects/`, and updates `data/portfolio.json`.
"""

from __future__ import annotations

import json
import subprocess
import tempfile
from pathlib import Path
from typing import Any

import httpx
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT / "data" / "projects.config.json"
PORTFOLIO_PATH = ROOT / "public" / "data" / "portfolio.json"
SHOTS_DIR = ROOT / "public" / "assets" / "projects"
EDGE_BIN = Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")


def fetch_github_meta(client: httpx.Client, user: str, repo: str) -> dict[str, Any]:
    r = client.get(f"https://api.github.com/repos/{user}/{repo}")
    if r.status_code != 200:
        return {}
    info = r.json()
    langs_r = client.get(f"https://api.github.com/repos/{user}/{repo}/languages")
    langs = list(langs_r.json().keys()) if langs_r.status_code == 200 else []
    return {
        "updatedAt": info.get("updated_at", ""),
        "year": (info.get("updated_at") or "2026")[:4],
        "languages": langs,
        "htmlUrl": info.get("html_url", ""),
    }


def capture_live_screenshot(url: str, out_webp: Path, profile_dir: Path) -> bool:
    if not EDGE_BIN.exists():
        print(f"  [skip] Edge not found for {url}")
        return False
    raw_png = profile_dir / f"{out_webp.stem}.png"
    cmd = [
        str(EDGE_BIN),
        "--headless=new",
        f"--user-data-dir={profile_dir}",
        "--no-first-run",
        "--enable-webgl",
        "--ignore-gpu-blocklist",
        "--hide-scrollbars",
        "--virtual-time-budget=6000",
        "--window-size=1440,900",
        f"--screenshot={raw_png}",
        url,
    ]
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=35)
        if res.returncode != 0 or not raw_png.exists() or raw_png.stat().st_size == 0:
            print(f"  [warn] Edge capture failed for {url} (rc={res.returncode})")
            return False
        img = Image.open(raw_png).convert("RGB")
        img = img.resize((1280, 800), Image.Resampling.LANCZOS)
        out_webp.parent.mkdir(parents=True, exist_ok=True)
        img.save(out_webp, format="WEBP", quality=82, method=6)
        raw_png.unlink(missing_ok=True)
        print(f"  [shot] {out_webp.name:<28} {out_webp.stat().st_size / 1024:6.1f} KB  ({url})")
        return True
    except Exception as exc:
        print(f"  [warn] Screenshot error for {url}: {exc}")
        return False


def main() -> None:
    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    portfolio = json.loads(PORTFOLIO_PATH.read_text(encoding="utf-8"))
    user = cfg["githubUser"]
    SHOTS_DIR.mkdir(parents=True, exist_ok=True)

    synced: list[dict[str, Any]] = []

    with (
        httpx.Client(timeout=15, headers={"Accept": "application/vnd.github+json"}) as client,
        tempfile.TemporaryDirectory(prefix="jm_edge_") as tmp_dir,
    ):
        prof = Path(tmp_dir)
        for idx, item in enumerate(cfg["projects"], start=1):
            repo_name = item["repo"]
            is_private = bool(item.get("privateRepo", False))
            meta = {} if is_private else fetch_github_meta(client, user, repo_name)

            year = item.get("year") or meta.get("year") or "2026"
            live_url = (item.get("liveUrl") or "").strip()
            repo_url = "" if is_private else (meta.get("htmlUrl") or f"https://github.com/{user}/{repo_name}")

            thumbnail = ""
            if live_url:
                shot_path = SHOTS_DIR / f"{item['id']}.webp"
                if shot_path.exists() and "--resnap" not in __import__("sys").argv:
                    thumbnail = f"/assets/projects/{shot_path.name}"
                elif capture_live_screenshot(live_url, shot_path, prof):
                    thumbnail = f"/assets/projects/{shot_path.name}"

            stack = item.get("stackOverride") or meta.get("languages", [])[:5]

            synced.append(
                {
                    "id": item["id"],
                    "index": f"{idx:02d}",
                    "title": item["title"],
                    "category": item["category"],
                    "categoryLabel": item["categoryLabel"],
                    "niche": item.get("niche", item["categoryLabel"]),
                    "host": item.get("host", "CODE"),
                    "featured": bool(item.get("featured", False)),
                    "privateRepo": is_private,
                    "year": year,
                    "tagline": item["tagline"],
                    "summary": item["summary"],
                    "howItWorks": item.get("howItWorks", []),
                    "impact": item.get("impact", ""),
                    "role": item.get("role", "Developer"),
                    "stack": stack,
                    "highlights": item.get("highlights", []),
                    "liveUrl": live_url,
                    "repoUrl": repo_url,
                    "thumbnail": thumbnail,
                }
            )
            print(f"  [sync] {idx:02d} {item['title']} | host={item.get('host')} | private={is_private} | year={year}")

    portfolio["projects"] = synced
    # Also update identity GitHub handle to real GitHub username
    for s in portfolio.get("identity", {}).get("socials", []):
        if s.get("label") == "GitHub":
            s["handle"] = f"@{user}"
            s["url"] = f"https://github.com/{user}"

    PORTFOLIO_PATH.write_text(json.dumps(portfolio, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"\nUpdated {PORTFOLIO_PATH} with {len(synced)} real projects.")


if __name__ == "__main__":
    main()
