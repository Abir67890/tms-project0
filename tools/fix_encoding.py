#!/usr/bin/env python3
"""
Fix mojibake encoding corruption across a project.

Usage:
    python tools/fix_encoding.py .
    python tools/fix_encoding.py . --write
"""

from __future__ import annotations

import argparse
from pathlib import Path


SKIP_DIRS = {
    ".git",
    "node_modules",
    "dist",
    "build",
    ".next",
    ".nuxt",
    ".venv",
    "venv",
    "__pycache__",
    ".idea",
    ".vscode",
}

TEXT_EXTENSIONS = {
    ".js", ".jsx", ".ts", ".tsx",
    ".py", ".html", ".css", ".scss",
    ".json", ".md", ".txt", ".yml", ".yaml",
    ".vue", ".svelte", ".php",
    ".java", ".cs", ".cpp", ".c", ".h",
    ".xml", ".env",
}


def looks_broken(text: str) -> bool:
    markers = ("Ã", "Â", "â€™", "â€œ", "â€", "ðŸ", " ")
    return any(marker in text for marker in markers)


def fix_once(text: str) -> str:
    encodings = ("latin1", "cp1252")

    for encoding in encodings:
        try:
            fixed = text.encode(encoding).decode("utf-8")
            if broken_score(fixed) < broken_score(text):
                return fixed
        except UnicodeError:
            pass

    return text


def broken_score(text: str) -> int:
    markers = ("Ã", "Â", "â", "ðŸ", " ", "ƒ", "Æ")
    return sum(text.count(marker) for marker in markers)


def fix_text(text: str) -> str:
    previous = text

    for _ in range(5):
        current = fix_once(previous)

        if current == previous:
            return current

        previous = current

    return previous


def should_skip(path: Path) -> bool:
    return any(part in SKIP_DIRS for part in path.parts)


def is_text_file(path: Path) -> bool:
    return path.suffix.lower() in TEXT_EXTENSIONS or path.name in {".env", ".env.local"}


def read_text(path: Path) -> str | None:
    for encoding in ("utf-8", "utf-8-sig", "cp1252", "latin1"):
        try:
            return path.read_text(encoding=encoding)
        except UnicodeError:
            continue
        except OSError:
            return None

    return None


def process_file(path: Path, write: bool) -> bool:
    original = read_text(path)

    if original is None or not looks_broken(original):
        return False

    fixed = fix_text(original)

    if fixed == original:
        return False

    print(f"FIXED: {path}")

    if write:
        backup = path.with_suffix(path.suffix + ".bak")
        backup.write_text(original, encoding="utf-8")
        path.write_text(fixed, encoding="utf-8")

    return True


def scan(root: Path, write: bool) -> int:
    fixed_count = 0

    for path in root.rglob("*"):
        if should_skip(path):
            continue

        if not path.is_file():
            continue

        if not is_text_file(path):
            continue

        if process_file(path, write):
            fixed_count += 1

    return fixed_count


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("root", type=Path)
    parser.add_argument("--write", action="store_true")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    root = args.root.resolve()

    if not root.exists():
        raise SystemExit(f"Path not found: {root}")

    fixed_count = scan(root, args.write)

    if args.write:
        print(f"Done. Files changed: {fixed_count}")
    else:
        print(f"Dry run done. Files that would change: {fixed_count}")
        print("Run again with --write to apply fixes.")


if __name__ == "__main__":
    main()