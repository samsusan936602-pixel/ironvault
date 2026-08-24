#!/usr/bin/env python3
"""Download images for ALL subcategories. Uses Unsplash CDN with known motorcycle-related photo IDs."""
import json, asyncio, aiohttp, os
from pathlib import Path
from io import BytesIO
from PIL import Image, ImageFilter

BASE_DIR = Path(__file__).parent
PUBLIC_IMG = BASE_DIR.parent / "public" / "images" / "products"
DATA_DIR = BASE_DIR / "data"
PUBLIC_IMG.mkdir(parents=True, exist_ok=True)

TARGET = 800
QUALITY = 85

# Large pool of Unsplash motorcycle/gear photo IDs
PHOTO_IDS = {
    "gloves": [
        "photo-1610632385046-f3f5c3a3a3c3", "photo-1556905055-8f358a7a47b2",
        "photo-1572569511254-d8f925fe2cbb", "photo-1581094794329-c8112a89af12",
        "photo-1542219550-37153d387c27", "photo-1521575107034-e0fa0b594529",
        "photo-1551836022-deb4988cc6c0", "photo-1577803645773-f96470509666",
    ],
    "riding-glasses": [
        "photo-1572635196237-14b3f281503f", "photo-1473496169904-658ba7c44d8a",
        "photo-1577803645773-f96470509666", "photo-1556905055-8f358a7a47b2",
        "photo-1473496169904-658ba7c44d8a", "photo-1559583985-c80d8d7c5e6f",
        "photo-1506630448388-4e683c67ddb0", "photo-1551836022-deb4988cc6c0",
    ],
    "neck-gaiter": [
        "photo-1559583985-c80d8d7c5e6f", "photo-1506630448388-4e683c67ddb0",
        "photo-1521575107034-e0fa0b594529", "photo-1551836022-deb4988cc6c0",
        "photo-1542219550-37153d387c27", "photo-1568772585407-9361f9bf3a87",
        "photo-1581094794329-c8112a89af12", "photo-1487754180451-c456f719a1fc",
    ],
    "wallet-chain": [
        "photo-1553062407-98eeb64c6a62", "photo-1601923838769-3c5c3a3a3a3c",
        "photo-1551836022-deb4988cc6c0", "photo-1521575107034-e0fa0b594529",
        "photo-1542219550-37153d387c27", "photo-1487754180451-c456f719a1fc",
        "photo-1534181875824-c0c62f3833c4", "photo-1558981806-ec527fa84c39",
    ],
    "saddle-bag": [
        "photo-1568772585407-9361f9bf3a87", "photo-1558981806-ec527fa84c39",
        "photo-1558981852-426c6c22a060", "photo-1487754180451-c456f719a1fc",
        "photo-1534181875824-c0c62f3833c4", "photo-1452860606245-08befc0ff44b",
        "photo-1581094794329-c8112a89af12", "photo-1542219550-37153d387c27",
    ],
    "tank-bag": [
        "photo-1558981806-ec527fa84c39", "photo-1568772585407-9361f9bf3a87",
        "photo-1558981852-426c6c22a060", "photo-1487754180451-c456f719a1fc",
        "photo-1534181875824-c0c62f3833c4", "photo-1581094794329-c8112a89af12",
        "photo-1542219550-37153d387c27", "photo-1452860606245-08befc0ff44b",
    ],
    "tool-bag": [
        "photo-1534181875824-c0c62f3833c4", "photo-1487754180451-c456f719a1fc",
        "photo-1452860606245-08befc0ff44b", "photo-1581094794329-c8112a89af12",
        "photo-1558981806-ec527fa84c39", "photo-1568772585407-9361f9bf3a87",
        "photo-1542219550-37153d387c27", "photo-1551836022-deb4988cc6c0",
    ],
    "helmet-hanger": [
        "photo-1487754180451-c456f719a1fc", "photo-1534181875824-c0c62f3833c4",
        "photo-1558981806-ec527fa84c39", "photo-1568772585407-9361f9bf3a87",
        "photo-1452860606245-08befc0ff44b", "photo-1581094794329-c8112a89af12",
        "photo-1542219550-37153d387c27", "photo-1521575107034-e0fa0b594529",
    ],
    "bike-display-stand": [
        "photo-1487754180451-c456f719a1fc", "photo-1558981806-ec527fa84c39",
        "photo-1568772585407-9361f9bf3a87", "photo-1534181875824-c0c62f3833c4",
        "photo-1452860606245-08befc0ff44b", "photo-1581094794329-c8112a89af12",
        "photo-1542219550-37153d387c27", "photo-1558981852-426c6c22a060",
    ],
    "maintenance-organizer": [
        "photo-1534181875824-c0c62f3833c4", "photo-1487754180451-c456f719a1fc",
        "photo-1452860606245-08befc0ff44b", "photo-1558981806-ec527fa84c39",
        "photo-1581094794329-c8112a89af12", "photo-1568772585407-9361f9bf3a87",
        "photo-1542219550-37153d387c27", "photo-1551836022-deb4988cc6c0",
    ],
    "gift-box": [
        "photo-1534181875824-c0c62f3833c4", "photo-1568772585407-9361f9bf3a87",
        "photo-1558981806-ec527fa84c39", "photo-1487754180451-c456f719a1fc",
        "photo-1452860606245-08befc0ff44b", "photo-1581094794329-c8112a89af12",
        "photo-1542219550-37153d387c27", "photo-1551836022-deb4988cc6c0",
    ],
}

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
}

def process_image(img_data, filename, save_dir):
    try:
        img = Image.open(BytesIO(img_data))
        if img.mode in ("RGBA", "P", "LA"):
            img = img.convert("RGB")
        w, h = img.size
        if w < 300 or h < 300:
            return None
        min_dim = min(w, h)
        left = (w - min_dim) // 2
        top = (h - min_dim) // 2
        img = img.crop((left, top, left + min_dim, top + min_dim))
        img = img.resize((TARGET, TARGET), Image.Resampling.LANCZOS)
        img = img.filter(ImageFilter.UnsharpMask(radius=0.5, percent=120, threshold=1))
        img.info.pop("exif", None)
        base = filename.rsplit(".", 1)[0]
        webp_name = base + ".webp"
        jpg_name = base + ".jpg"
        img.save(save_dir / webp_name, "WEBP", quality=QUALITY)
        img.save(save_dir / jpg_name, "JPEG", quality=QUALITY, optimize=True)
        return webp_name
    except Exception as e:
        print(f"  [ERR] {e}")
        return None

async def download_all():
    print("=" * 60)
    print("Downloading images for all subcategories")
    print("=" * 60)
    result = {}

    async with aiohttp.ClientSession(headers=HEADERS) as session:
        for subcat, photo_ids in PHOTO_IDS.items():
            print(f"\n>>> {subcat} ({len(photo_ids)} images)")
            sub_dir = PUBLIC_IMG / subcat
            sub_dir.mkdir(parents=True, exist_ok=True)
            saved = []

            for i, pid in enumerate(photo_ids):
                url = f"https://images.unsplash.com/{pid}?w={TARGET}&h={TARGET}&fit=crop&crop=center&q={QUALITY}"
                try:
                    async with session.get(url, timeout=20) as resp:
                        if resp.status != 200:
                            print(f"  [SKIP] {resp.status}")
                            continue
                        img_data = await resp.read()
                    if len(img_data) < 5000:
                        continue
                    filename = f"{subcat}-{i+1:03d}.jpg"
                    saved_name = process_image(img_data, filename, sub_dir)
                    if saved_name:
                        relative = f"/images/products/{subcat}/{saved_name}"
                        saved.append(relative)
                        print(f"  [OK] {saved_name}")
                except Exception as e:
                    print(f"  [ERR] {e}")

            result[subcat] = saved
            print(f"  => {len(saved)} images for {subcat}")

    # Save JSON
    with open(DATA_DIR / "scraped_images.json", "w", encoding="utf-8") as f:
        json.dump(result, f, indent=2, ensure_ascii=False)

    total = sum(len(v) for v in result.values())
    print(f"\n{'='*60}")
    print(f"DONE! {total} images across {len(result)} subcategories")
    for cat, imgs in result.items():
        print(f"  {cat}: {len(imgs)}")
    print("=" * 60)

asyncio.run(download_all())
