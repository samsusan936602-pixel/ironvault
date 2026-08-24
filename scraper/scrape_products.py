#!/usr/bin/env python3
"""
IRONVAULT Product Image Scraper v2
Uses Openverse API + LoremFlickr + direct CDN downloads.
Downloads, processes (resize/optimize/square crop), and generates product data JSON.
"""

import os
import json
import time
import hashlib
import re
import asyncio
import aiohttp
from pathlib import Path
from io import BytesIO
from PIL import Image, ImageFilter
from bs4 import BeautifulSoup

# ═══ CONFIG ═══
BASE_DIR = Path(__file__).parent
IMG_DIR = BASE_DIR / "images"
DATA_DIR = BASE_DIR / "data"
PUBLIC_IMG_DIR = BASE_DIR.parent / "public" / "images" / "products"

IMG_DIR.mkdir(parents=True, exist_ok=True)
DATA_DIR.mkdir(parents=True, exist_ok=True)
PUBLIC_IMG_DIR.mkdir(parents=True, exist_ok=True)

TARGET_WIDTH = 800
TARGET_HEIGHT = 800
QUALITY = 85

SEARCH_MAP = {
    "gloves": ["motorcycle gloves", "leather riding gloves", "biker gloves black"],
    "riding-glasses": ["motorcycle goggles", "riding glasses", "biker sunglasses"],
    "neck-gaiter": ["neck gaiter", "balaclava face mask", "motorcycle face cover"],
    "wallet-chain": ["wallet chain", "chain wallet", "steel chain accessory"],
    "saddle-bag": ["motorcycle saddle bag", "leather saddle bags", "motorcycle luggage"],
    "tank-bag": ["motorcycle tank bag", "tank bag magnetic", "motorcycle tank pouch"],
    "tool-bag": ["motorcycle tool bag", "canvas tool roll", "tool pouch organizer"],
    "helmet-hanger": ["helmet stand", "helmet holder", "wall mount helmet"],
    "bike-display-stand": ["motorcycle stand", "bike display stand", "motorcycle wheel stand"],
    "maintenance-organizer": ["pegboard garage", "tool organizer wall", "garage storage system"],
    "gift-box": ["gift box black", "motorcycle gift", "rider gear set"],
}

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    "Accept-Encoding": "gzip, deflate, br",
    "Connection": "keep-alive",
    "Upgrade-Insecure-Requests": "1",
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "none",
    "Sec-Fetch-User": "?1",
    "Cache-Control": "max-age=0",
}

# ═══ IMAGE PROCESSING ═══
def process_image(img_data: bytes, filename: str, save_dir: Path) -> str | None:
    try:
        img = Image.open(BytesIO(img_data))
        if img.mode in ("RGBA", "P", "LA"):
            img = img.convert("RGB")
        w, h = img.size
        if w < 300 or h < 300:
            return None
        # Center crop to square
        min_dim = min(w, h)
        left = (w - min_dim) // 2
        top = (h - min_dim) // 2
        img = img.crop((left, top, left + min_dim, top + min_dim))
        img = img.resize((TARGET_WIDTH, TARGET_HEIGHT), Image.Resampling.LANCZOS)
        # Light sharpening
        img = img.filter(ImageFilter.UnsharpMask(radius=0.5, percent=120, threshold=1))
        # Remove metadata
        img.info.pop("exif", None)
        # Save WebP + JPG
        base_name = filename.rsplit(".", 1)[0]
        webp_name = base_name + ".webp"
        jpg_name = base_name + ".jpg"
        img.save(save_dir / webp_name, "WEBP", quality=QUALITY)
        img.save(save_dir / jpg_name, "JPEG", quality=QUALITY, optimize=True)
        return webp_name
    except Exception as e:
        print(f"  [ERR] Process {filename}: {e}")
        return None

# ═══ OPENVERSE API ═══
async def scrape_openverse(query: str, count: int = 6) -> list[dict]:
    """Use Openverse API - free, no auth required."""
    results = []
    url = f"https://api.openverse.org/v1/images/?q={query.replace(' ', '+')}&page_size={count}&license=cc0,cc-by,cc-by-sa,cc-by-nd,cc-by-nc,cc-by-nc-sa,cc-by-nc-nd,pdm"
    try:
        async with aiohttp.ClientSession(headers=HEADERS) as session:
            async with session.get(url, timeout=15) as resp:
                if resp.status != 200:
                    print(f"  [WARN] Openverse {resp.status} for '{query}'")
                    return results
                data = await resp.json()
        for item in data.get("results", []):
            img_url = item.get("url") or item.get("thumbnail")
            if img_url:
                results.append({
                    "url": img_url,
                    "source": "openverse",
                    "alt": item.get("title", query),
                })
    except Exception as e:
        print(f"  [ERR] Openverse '{query}': {e}")
    return results

# ═══ LOREMFLICKR ═══
async def scrape_loremflickr(query: str, count: int = 4) -> list[dict]:
    """LoremFlickr serves CC-licensed Flickr images by keyword."""
    results = []
    keywords = query.replace(" ", ",")
    for i in range(count):
        url = f"https://loremflickr.com/800/800/{keywords}/all?lock={i+1}"
        results.append({
            "url": url,
            "source": "loremflickr",
            "alt": query,
        })
    return results

# ═══ UNSPLASH SOURCE (deprecated but may still work) ═══
async def scrape_unsplash_source(query: str, count: int = 4) -> list[dict]:
    """Try Unsplash Source redirect URLs."""
    results = []
    for i in range(count):
        url = f"https://source.unsplash.com/800x800/?{query.replace(' ', ',')}"
        results.append({
            "url": url,
            "source": "unsplash_source",
            "alt": query,
        })
    return results

# ═══ DIRECT UNSPLASH CDN (known motorcycle photo IDs) ═══
KNOWN_UNSPLASH = {
    "gloves": [
        "photo-1610632385046-f3f5c3a3a3c3",
        "photo-1556905055-8f358a7a47b2",
        "photo-1572569511254-d8f925fe2cbb",
    ],
    "riding-glasses": [
        "photo-1572635196237-14b3f281503f",
        "photo-1473496169904-658ba7c44d8a",
        "photo-1577803645773-f96470509666",
    ],
    "neck-gaiter": [
        "photo-1559583985-c80d8d7c5e6f",
        "photo-1506630448388-4e683c67ddb0",
        "photo-1521575107034-e0fa0b594529",
    ],
    "wallet-chain": [
        "photo-1553062407-98eeb64c6a62",
        "photo-1601923838769-3c5c3a3a3a3c",
        "photo-1551836022-deb4988cc6c0",
    ],
    "saddle-bag": [
        "photo-1568772585407-9361f9bf3a87",
        "photo-1558981806-ec527fa84c39",
        "photo-1558981852-426c6c22a060",
    ],
    "tank-bag": [
        "photo-1558981806-ec527fa84c39",
        "photo-1568772585407-9361f9bf3a87",
        "photo-1581094794329-c8112a89af12",
    ],
    "tool-bag": [
        "photo-1534181875824-c0c62f3833c4",
        "photo-1487754180451-c456f719a1fc",
        "photo-1452860606245-08befc0ff44b",
    ],
    "helmet-hanger": [
        "photo-1487754180451-c456f719a1fc",
        "photo-1534181875824-c0c62f3833c4",
        "photo-1556905055-8f358a7a47b2",
    ],
    "bike-display-stand": [
        "photo-1487754180451-c456f719a1fc",
        "photo-1558981806-ec527fa84c39",
        "photo-1568772585407-9361f9bf3a87",
    ],
    "maintenance-organizer": [
        "photo-1534181875824-c0c62f3833c4",
        "photo-1487754180451-c456f719a1fc",
        "photo-1452860606245-08befc0ff44b",
    ],
    "gift-box": [
        "photo-1534181875824-c0c62f3833c4",
        "photo-1568772585407-9361f9bf3a87",
        "photo-1558981806-ec527fa84c39",
    ],
}

async def scrape_unsplash_cdn(subcategory: str, count: int = 3) -> list[dict]:
    """Use known Unsplash CDN photo IDs directly."""
    results = []
    ids = KNOWN_UNSPLASH.get(subcategory, [])
    for photo_id in ids[:count]:
        url = f"https://images.unsplash.com/{photo_id}?w={TARGET_WIDTH}&h={TARGET_HEIGHT}&fit=crop&crop=center&q={QUALITY}"
        results.append({
            "url": url,
            "source": "unsplash_cdn",
            "alt": subcategory,
        })
    return results

# ═══ DOWNLOAD IMAGES ═══
async def download_images(items: list[dict], subcategory: str) -> list[str]:
    saved = []
    sub_dir = PUBLIC_IMG_DIR / subcategory
    sub_dir.mkdir(parents=True, exist_ok=True)

    async with aiohttp.ClientSession(headers=HEADERS) as session:
        for i, item in enumerate(items):
            url = item["url"]
            try:
                async with session.get(url, timeout=20, allow_redirects=True) as resp:
                    if resp.status != 200:
                        print(f"  [SKIP] {resp.status} for {url[:60]}...")
                        continue
                    img_data = await resp.read()
                if len(img_data) < 5000:  # Skip tiny files
                    continue
                filename = f"{subcategory}-{i+1:03d}.jpg"
                saved_name = process_image(img_data, filename, sub_dir)
                if saved_name:
                    relative_path = f"/images/products/{subcategory}/{saved_name}"
                    saved.append(relative_path)
                    print(f"  [OK] {subcategory} #{i+1}: {saved_name}")
            except Exception as e:
                print(f"  [ERR] Download {subcategory}-{i+1}: {e}")
    return saved

# ═══ MAIN ═══
async def main():
    print("=" * 60)
    print("IRONVAULT Product Image Scraper v2")
    print("=" * 60)

    all_data = {}

    for subcategory, queries in SEARCH_MAP.items():
        print(f"\n>>> {subcategory}")
        all_images = []

        # Strategy 1: Unsplash CDN (known IDs)
        print(f"  [1] Unsplash CDN...")
        cdn_imgs = await scrape_unsplash_cdn(subcategory, count=3)
        all_images.extend(cdn_imgs)

        # Strategy 2: Openverse API
        print(f"  [2] Openverse API...")
        for q in queries[:2]:
            ov_imgs = await scrape_openverse(q, count=4)
            all_images.extend(ov_imgs)
            await asyncio.sleep(0.3)

        # Strategy 3: LoremFlickr
        print(f"  [3] LoremFlickr...")
        lf_imgs = await scrape_loremflickr(queries[0], count=4)
        all_images.extend(lf_imgs)

        # Deduplicate
        seen_urls = set()
        unique = []
        for img in all_images:
            base_url = img["url"].split("?")[0]
            if base_url not in seen_urls:
                seen_urls.add(base_url)
                unique.append(img)

        # Download top 8
        unique = unique[:8]
        print(f"  Downloading {len(unique)} candidates...")
        saved_paths = await download_images(unique, subcategory)
        all_data[subcategory] = saved_paths
        print(f"  => {len(saved_paths)} images saved for {subcategory}")

    # Save JSON
    output_file = DATA_DIR / "scraped_images.json"
    with open(output_file, "w", encoding="utf-8") as f:
        json.dump(all_data, f, indent=2, ensure_ascii=False)

    print("\n" + "=" * 60)
    print(f"DONE! {sum(len(v) for v in all_data.values())} images across {len(all_data)} subcategories")
    print(f"Data: {output_file}")
    print(f"Images: {PUBLIC_IMG_DIR}")
    print("=" * 60)
    for cat, imgs in all_data.items():
        print(f"  {cat}: {len(imgs)} images")

if __name__ == "__main__":
    asyncio.run(main())
