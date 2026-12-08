#!/usr/bin/env python3
"""Generate blog/blog-list.json from the articles in blog/blog-pages.

Usage:
    python3 blog/blog-list-gen.py

Requires BeautifulSoup (``pip install beautifulsoup4``).
The publication date is taken, in order, from:
  1. a ``data-date="YYYY-MM-DD"`` attribute on the article's <d-title>,
  2. the last git commit date for the file,
  3. the file modification time.
"""

from __future__ import annotations

import datetime as dt
import json
import subprocess
from pathlib import Path

from bs4 import BeautifulSoup

BASE_DIR = Path(__file__).resolve().parent
BLOG_DIR = BASE_DIR / "blog-pages"
OUTPUT_FILE = BASE_DIR / "blog-list.json"


def collapse(text: str | None) -> str:
    return " ".join((text or "").split())


def git_date(path: Path) -> dt.date | None:
    """Return the last commit date for *path*, or None outside git."""
    try:
        result = subprocess.run(
            ["git", "log", "-1", "--format=%cs", "--", path],
            cwd=BASE_DIR,
            capture_output=True,
            text=True,
            check=True,
            timeout=5,
        )
    except (OSError, subprocess.SubprocessError):
        return None

    value = result.stdout.strip()
    try:
        return dt.date.fromisoformat(value)
    except ValueError:
        return None


def article_date(path: Path, soup: BeautifulSoup) -> dt.date:
    title = soup.select_one("d-title")
    if title and title.get("data-date"):
        try:
            return dt.date.fromisoformat(str(title["data-date"]))
        except ValueError:
            pass

    return git_date(path) or dt.date.fromtimestamp(path.stat().st_mtime)


def build_entry(path: Path) -> dict[str, str] | None:
    soup = BeautifulSoup(path.read_text(encoding="utf-8"), "html.parser")
    title = soup.select_one("d-title h1")
    intro = soup.select_one("d-title p")

    if title is None:
        print(f"Skipping {path.name}: no <d-title><h1> found")
        return None

    date = article_date(path, soup)
    return {
        "href": path.relative_to(BASE_DIR).as_posix(),
        "title": collapse(title.get_text()),
        "intro": collapse(intro.get_text() if intro else ""),
        "ctime": dt.datetime.combine(date, dt.time.min, dt.timezone.utc).isoformat(),
        "ctime_str": date.strftime("%B %d, %Y"),
    }


def main() -> None:
    entries = [
        entry
        for path in sorted(BLOG_DIR.glob("*.html"))
        if (entry := build_entry(path)) is not None
    ]
    entries.sort(key=lambda item: item["ctime"], reverse=True)

    OUTPUT_FILE.write_text(
        json.dumps(entries, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    print(f"Wrote {len(entries)} post(s) to {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
