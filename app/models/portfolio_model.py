"""Portfolio Data Model — loads structured identity, projects, skills, and CV data."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
PORTFOLIO_DATA_PATH = ROOT_DIR / "public" / "data" / "portfolio.json"


class PortfolioNotFoundError(FileNotFoundError):
    """Raised when the single-source portfolio JSON file cannot be located."""


def load_portfolio() -> dict[str, Any]:
    """Read and parse `public/data/portfolio.json`."""
    if not PORTFOLIO_DATA_PATH.exists():
        raise PortfolioNotFoundError(f"Portfolio data not found at {PORTFOLIO_DATA_PATH}")
    with PORTFOLIO_DATA_PATH.open("r", encoding="utf-8") as fh:
        return json.load(fh)
