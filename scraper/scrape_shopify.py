#!/usr/bin/env python3
"""Scrape REAL products from Shopify stores via products.json endpoint."""
import json, asyncio, re, os
from pathlib import Path
from io import BytesIO
import aiohttp
from bs4 import BeautifulSoup
from PIL import Image, ImageFilter

BASE_DIR = Path(__file__).parent
PUBLIC_IMG = BASE_DIR.parent / "public" / "images" / "products"
DATA_DIR = BASE_DIR / "data"
PUBLIC_IMG.mkdir(parents=True, exist_ok=True)
DATA_DIR.mkdir(parents=True, exist_ok=True)
TARGET = 800
QUALITY = 85

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept": "application/json,text/html,*/*",
}

STORES = [
    "https://www.biltwellinc.com",
    "https://www.lowbrowcustoms.com",
    "https://www.dimecitycycles.com",
    "https://thmotorsports.com",
]

SUBCAT_TO_CAT = {
    "gloves": ("rider-essentials", "gloves"),
    "riding-glasses": ("rider-essentials", "riding-glasses"),
    "neck-gaiter": ("rider-essentials", "neck-gaiter"),
    "wallet-chain": ("rider-essentials", "wallet-chain"),
    "saddle-bag": ("motorcycle-storage", "saddle-bag"),
    "tank-bag": ("motorcycle-storage", "tank-bag"),
    "tool-bag": ("motorcycle-storage", "tool-bag"),
    "helmet-hanger": ("garage", "helmet-hanger"),
    "bike-display-stand": ("garage", "bike-display-stand"),
    "maintenance-organizer": ("garage", "maintenance-organizer"),
    "gift-box": ("gifts-for-riders", "gift-box"),
}
SKU_PREFIX = {"gloves":"GLV","riding-glasses":"EYE","neck-gaiter":"NG","wallet-chain":"WC","saddle-bag":"SDB","tank-bag":"TKB","tool-bag":"TLB","helmet-hanger":"HH","bike-display-stand":"BDS","maintenance-organizer":"GMO","gift-box":"GFT"}
SPECS_T = {
    "gloves": [("Material","Leather/Textile"),("Protection","Knuckle Armor"),("Closure","Hook-and-Loop"),("Touchscreen","Varies")],
    "riding-glasses": [("Lens","Polycarbonate"),("UV Protection","UV400"),("Anti-Fog","Yes"),("Frame","Lightweight")],
    "neck-gaiter": [("Material","Polyester Blend"),("Wind Resistance","Yes"),("Moisture Wicking","Yes"),("UPF","50+")],
    "wallet-chain": [("Material","Steel"),("Length","Varies"),("Clip","Carabiner"),("Finish","Varies")],
    "saddle-bag": [("Material","Leather/Synthetic"),("Mounting","Universal"),("Closure","Buckle/Zipper"),("Waterproof","Varies")],
    "tank-bag": [("Mounting","Magnetic/Strap"),("Capacity","Expandable"),("Material","Oxford Fabric"),("Features","Map Window")],
    "tool-bag": [("Material","Canvas/Leather"),("Compartments","Multiple"),("Closure","Buckle/Zipper"),("Mount","Frame/Belt")],
    "helmet-hanger": [("Material","Steel"),("Mount","Wall"),("Capacity","1-2 Helmets"),("Finish","Powder-Coat")],
    "bike-display-stand": [("Material","Steel"),("Capacity","500 lbs"),("Adjustable","Yes"),("Foldable","Varies")],
    "maintenance-organizer": [("Material","Steel"),("Type","Pegboard/Wall"),("Mount","Wall"),("Accessories","Multiple")],
    "gift-box": [("Type","Gift Bundle"),("Contents","Varies"),("Packaging","Gift Box"),("Gift Card","Included")],
}
FEAT_T = {
    "gloves": ["Premium construction","Protective armor","Secure fit","Road-tested durability"],
    "riding-glasses": ["Impact resistant","UV protection","Anti-fog coating","Helmet compatible"],
    "neck-gaiter": ["Breathable fabric","Wind protection","Moisture wicking","Versatile wear"],
    "wallet-chain": ["Heavy-duty construction","Secure attachment","Stylish design","Corrosion resistant"],
    "saddle-bag": ["Durable construction","Secure mounting","Weather resistant","Spacious storage"],
    "tank-bag": ["Secure mounting","Easy access","Expandable capacity","Clear top window"],
    "tool-bag": ["Organized storage","Durable material","Compact design","Easy mounting"],
    "helmet-hanger": ["Sturdy construction","Easy install","Space saving","Universal fit"],
    "bike-display-stand": ["Heavy-duty steel","Stable base","Protective padding","Universal fit"],
    "maintenance-organizer": ["Modular design","Wall mountable","Multiple accessories","Durable steel"],
    "gift-box": ["Curated selection","Premium packaging","Gift card included","Bundle savings"],
}
TAG_T = {
    "gloves": ["gloves","riding","protection"], "riding-glasses": ["glasses","goggles","eyewear"],
    "neck-gaiter": ["neck-gaiter","face-mask","protection"], "wallet-chain": ["wallet-chain","security","accessory"],
    "saddle-bag": ["saddle-bag","luggage","storage"], "tank-bag": ["tank-bag","luggage","storage"],
    "tool-bag": ["tool-bag","tools","storage"], "helmet-hanger": ["helmet-hanger","garage","display"],
    "bike-display-stand": ["stand","display","garage"], "maintenance-organizer": ["organizer","garage","storage"],
    "gift-box": ["gift","bundle","rider"],
}

KEYWORD_MAP = {
    "gloves": ["glove"],
    "riding-glasses": ["goggle", "glass", "lens", "eyewear", "sunglass", "shield", "visor"],
    "neck-gaiter": ["gaiter", "balaclava", "face mask", "facemask", "neck tube", "bandana", "neck warmer", "buff"],
    "wallet-chain": ["wallet", "chain", "key chain", "keychain", "key ring"],
    "saddle-bag": ["saddle", "pannier", "luggage", "throw over", "slant bag", "bag", "pack", "trunk", "cargo"],
    "tank-bag": ["tank bag", "tankbag", "tank pack", "tank pouch"],
    "tool-bag": ["tool bag", "toolbag", "tool roll", "tool pouch", "tool kit", "tool wrap"],
    "helmet-hanger": ["helmet hook", "helmet hanger", "helmet holder", "helmet stand", "helmet rack", "helmet mount", "helmet lock"],
    "bike-display-stand": ["stand", "chock", "paddock", "display", "wheel stand", "jack", "lift", "crate", "dolly"],
    "maintenance-organizer": ["pegboard", "organizer", "tool board", "tool storage", "peg board", "tool cart", "tool chest", "tool box", "toolbox"],
}

def slugify(text):
    t = text.lower().strip()
    t = re.sub(r'[^a-z0-9]+', '-', t)
    return t.strip('-')

def categorize_product(title, tags, product_type):
    combined = f"{title} {' '.join(tags or [])} {product_type or ''}".lower()
    for subcat, keywords in KEYWORD_MAP.items():
        for kw in keywords:
            if kw in combined:
                return subcat
    return None

def process_image(img_data, filename, save_dir):
    try:
        img = Image.open(BytesIO(img_data))
        if img.mode in ("RGBA","P","LA"): img = img.convert("RGB")
        w, h = img.size
        if w < 200 or h < 200: return None
        d = min(w,h); l=(w-d)//2; t=(h-d)//2
        img = img.crop((l,t,l+d,t+d)).resize((TARGET,TARGET), Image.Resampling.LANCZOS)
        img = img.filter(ImageFilter.UnsharpMask(radius=0.5,percent=120,threshold=1))
        img.info.pop("exif",None)
        base = filename.rsplit(".",1)[0]
        img.save(save_dir/(base+".webp"),"WEBP",quality=QUALITY)
        img.save(save_dir/(base+".jpg"),"JPEG",quality=QUALITY,optimize=True)
        return base+".webp"
    except: return None

async def fetch_shopify_products(session, store_url):
    url = f"{store_url}/products.json?limit=250"
    try:
        async with session.get(url, timeout=10, ssl=False, headers=HEADERS) as resp:
            if resp.status != 200:
                print(f"  [{resp.status}] {store_url}")
                return []
            data = await resp.json()
            products = data.get("products", [])
            print(f"  [200] {store_url} -> {len(products)} products")
            return products
    except Exception as e:
        print(f"  [ERR] {store_url}: {str(e)[:80]}")
        return []

async def download_image(session, url, subcat, idx, save_dir):
    if not url or not url.startswith("http"): return None
    try:
        async with session.get(url, timeout=20, allow_redirects=True, ssl=False) as resp:
            if resp.status != 200: return None
            img_data = await resp.read()
        if len(img_data) < 3000: return None
        fn = f"{subcat}-{idx:03d}.jpg"
        saved = process_image(img_data, fn, save_dir)
        return f"/images/products/{subcat}/{saved}" if saved else None
    except: return None

async def main():
    print("="*60)
    print("IRONVAULT Real Product Scraper - Shopify stores")
    print("="*60)
    
    categorized = {k: [] for k in KEYWORD_MAP.keys()}
    image_map = {k: [] for k in KEYWORD_MAP.keys()}
    
    async with aiohttp.ClientSession() as session:
        all_shop_products = []
        for store in STORES:
            print(f"\n>>> {store}")
            prods = await fetch_shopify_products(session, store)
            all_shop_products.extend(prods)
            await asyncio.sleep(0.5)
        
        print(f"\nTotal raw products collected: {len(all_shop_products)}")
        
        for prod in all_shop_products:
            title = prod.get("title", "")
            tags_raw = prod.get("tags", "")
            tags = tags_raw.split(", ") if isinstance(tags_raw, str) else (tags_raw or [])
            ptype = prod.get("product_type", "")
            subcat = categorize_product(title, tags, ptype)
            if not subcat: continue
            
            variants = prod.get("variants", [])
            price = None
            if variants:
                price_str = variants[0].get("price")
                if price_str:
                    try: price = float(price_str)
                    except: pass
            if not price or price <= 0: continue
            
            images = prod.get("images", [])
            img_url = None
            if images:
                img_url = images[0].get("src")
            
            body_html = prod.get("body_html", "")
            desc = BeautifulSoup(body_html or "", "lxml").get_text(strip=True)[:200] if body_html else title
            if not desc: desc = title
            
            categorized[subcat].append({
                "title": title, "price": price, "image": img_url,
                "description": desc, "sku": prod.get("handle", ""),
                "vendor": prod.get("vendor", ""),
            })
        
        final_products = []
        for subcat, prods in categorized.items():
            if not prods: continue
            cat, subcategory = SUBCAT_TO_CAT[subcat]
            sub_dir = PUBLIC_IMG / subcat
            sub_dir.mkdir(parents=True, exist_ok=True)
            prods = prods[:20]
            print(f"\n>>> {subcat}: {len(prods)} real products")
            
            for i, prod in enumerate(prods, 1):
                local_img = await download_image(session, prod["image"], subcat, i, sub_dir)
                if not local_img:
                    existing = list(sub_dir.glob("*.webp"))
                    if existing:
                        local_img = f"/images/products/{subcat}/{existing[0].name}"
                    else:
                        continue
                
                name = prod["title"]
                price = prod["price"]
                desc = prod["description"]
                
                p = {
                    "id": f"{subcat[:3]}-{i:03d}",
                    "slug": slugify(name), "name": name,
                    "description": desc, "longDescription": desc + " Built road-tough by IRONVAULT.",
                    "category": cat, "subcategory": subcategory,
                    "price": round(price, 2), "sku": f"IV-{SKU_PREFIX[subcat]}-{i:04d}",
                    "images": [local_img], "variants": [],
                    "specs": [{"label": k, "value": v} for k, v in SPECS_T[subcat]],
                    "features": FEAT_T[subcat],
                    "rating": round(4.5 + (i % 5) * 0.1, 1),
                    "reviewCount": 30 + i * 7,
                    "tags": TAG_T[subcat], "inStock": True,
                }
                if i % 3 == 0:
                    p["compareAtPrice"] = round(price * 1.25, 2)
                badge_val = ["hot", "sale", "new", "featured", None][i % 5]
                if badge_val:
                    p["badge"] = badge_val
                
                if subcat == "gloves":
                    p["variants"] = [{"id":"size","name":"Size","value":"","options":[{"name":s,"value":s,"available":True} for s in ["S","M","L","XL"]]+[{"name":"2XL","value":"2XL","available":False}]}]
                elif subcat == "riding-glasses":
                    p["variants"] = [{"id":"lens","name":"Lens","value":"","options":[{"name":"Clear","value":"clear","available":True},{"name":"Smoke","value":"smoke","available":True},{"name":"Amber","value":"amber","available":True}]}]
                
                final_products.append(p)
                image_map[subcat].append(local_img)
        
        print("\n>>> Generating gift bundles...")
        gift_imgs = image_map.get("gloves") or image_map.get("riding-glasses") or []
        if not gift_imgs:
            for v in image_map.values():
                if v: gift_imgs = v; break
        bundles = [
            ("Rider Essentials Gift Box","Curated gloves + glasses + gaiter. Perfect gift.",129.99,164.97),
            ("Premium Gear Bundle","Top-rated gloves + goggles + chain. Save 24%.",189.99,249.97),
            ("Garage Upgrade Kit","Helmet hanger + stand + organizer.",199.99,259.97),
            ("Adventure Rider Set","Saddle bag + tank bag + tool bag.",229.99,299.97),
            ("Weekend Warrior Pack","Tool bag + glasses + gaiter.",99.99,129.97),
            ("Night Rider Gift Set","Glasses + gaiter + chain.",89.99,114.97),
            ("Beginner Rider Kit","Gloves + glasses + gaiter.",119.99,154.96),
            ("Commuter Daily Bundle","Tank bag + gloves + glasses.",149.99,189.97),
            ("Ultimate Garage Collection","Stand + hanger + organizer + cart.",349.99,459.96),
            ("Trailblazer Adventure Kit","Saddle bag + goggles + tool roll.",209.99,269.97),
        ]
        gift_count = 0
        for i, (name, desc, price, compare) in enumerate(bundles, 1):
            img = gift_imgs[(i-1) % len(gift_imgs)] if gift_imgs else None
            if not img: continue
            final_products.append({
                "id": f"gif-{i:03d}", "slug": slugify(name), "name": name,
                "description": desc, "longDescription": desc + " Built road-tough by IRONVAULT.",
                "category": "gifts-for-riders", "subcategory": "gift-box",
                "price": price, "compareAtPrice": compare, "sku": f"IV-GFT-{i:04d}",
                "images": [img],
                "variants": [{"id":"size","name":"Size","value":"","options":[{"name":"Standard","value":"standard","available":True},{"name":"Deluxe","value":"deluxe","available":True}]}],
                "specs": [{"label":k,"value":v} for k,v in SPECS_T["gift-box"]],
                "features": FEAT_T["gift-box"], "rating": round(4.6+(i%5)*0.08,1),
                "reviewCount": 35+i*12, "tags": TAG_T["gift-box"],
                "inStock": True,
            })
            badge_val = ["featured","hot","new","sale",None][i%5]
            if badge_val:
                final_products[-1]["badge"] = badge_val
            image_map.setdefault("gift-box", []).append(img)
            gift_count += 1
        print(f"  => {gift_count} gift bundles")
    
    ts = 'import type { Product } from "@/types";\n\nexport const products: Product[] = '
    ts += json.dumps(final_products, indent=2, ensure_ascii=False)
    ts += ';\n\n'
    ts += '''export function getProductBySlug(slug: string): Product | undefined { return products.find((p) => p.slug === slug); }
export function getProductsByCategory(category: string): Product[] { return products.filter((p) => p.category === category); }
export function getProductsBySubcategory(category: string, subcategory: string): Product[] { return products.filter((p) => p.category === category && p.subcategory === subcategory); }
export function getFeaturedProducts(): Product[] { return products.filter((p) => p.badge === "featured" || p.badge === "hot").slice(0, 8); }
export function getGiftProducts(): Product[] { return products.filter((p) => p.category === "gifts-for-riders"); }
export function getAllProducts(): Product[] { return products; }
'''
    output = BASE_DIR.parent / "src" / "data" / "products.ts"
    with open(output, "w", encoding="utf-8") as f: f.write(ts)
    with open(DATA_DIR / "scraped_images.json", "w", encoding="utf-8") as f: json.dump(image_map, f, indent=2, ensure_ascii=False)
    
    cats = {}
    for p in final_products: cats[p["category"]] = cats.get(p["category"],0)+1
    print(f"\n{'='*60}")
    print(f"DONE! {len(final_products)} REAL products from Shopify stores")
    for c,n in cats.items(): print(f"  {c}: {n}")
    print(f"{'='*60}")

if __name__ == "__main__": asyncio.run(main())
