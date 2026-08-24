#!/usr/bin/env python3
"""Scan downloaded images and generate JSON mapping."""
import json
from pathlib import Path

BASE_DIR = Path(__file__).parent
PUBLIC_IMG_DIR = BASE_DIR.parent / "public" / "images" / "products"
OUTPUT = BASE_DIR / "data" / "scraped_images.json"

result = {}

if PUBLIC_IMG_DIR.exists():
    for subdir in sorted(PUBLIC_IMG_DIR.iterdir()):
        if subdir.is_dir():
            images = []
            for f in sorted(subdir.iterdir()):
                if f.suffix == ".webp":
                    images.append(f"/images/products/{subdir.name}/{f.name}")
            result[subdir.name] = images

with open(OUTPUT, "w", encoding="utf-8") as f:
    json.dump(result, f, indent=2, ensure_ascii=False)

print(f"Generated JSON with {sum(len(v) for v in result.values())} images across {len(result)} categories")
for cat, imgs in result.items():
    print(f"  {cat}: {len(imgs)} images")
