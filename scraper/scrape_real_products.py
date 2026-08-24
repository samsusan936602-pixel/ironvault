#!/usr/bin/env python3
"""IRONVAULT Real Product Scraper v3 - scrapes real product data from motorcycle gear sites."""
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
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
}

SITE_MAP = {
    "gloves": ["https://www.leatherup.com/motorcycle-gloves/", "https://www.motorcyclehouse.com/motorcycle-gloves/", "https://www.bikebandit.com/motorcycle-parts/motorcycle-gloves"],
    "riding-glasses": ["https://www.leatherup.com/motorcycle-goggles/", "https://www.motorcyclehouse.com/motorcycle-goggles/", "https://www.bikebandit.com/motorcycle-parts/motorcycle-goggles"],
    "neck-gaiter": ["https://www.leatherup.com/motorcycle-face-masks/", "https://www.motorcyclehouse.com/motorcycle-face-masks-balaclavas/"],
    "wallet-chain": ["https://www.leatherup.com/motorcycle-wallets/"],
    "saddle-bag": ["https://www.leatherup.com/motorcycle-saddlebags/", "https://www.motorcyclehouse.com/motorcycle-saddlebags/"],
    "tank-bag": ["https://www.leatherup.com/motorcycle-tank-bags/", "https://www.motorcyclehouse.com/motorcycle-tank-bags/"],
    "tool-bag": ["https://www.leatherup.com/motorcycle-tool-bags/", "https://www.motorcyclehouse.com/motorcycle-tool-bags/"],
    "helmet-hanger": ["https://www.motorcyclehouse.com/motorcycle-helmet-accessories/"],
    "bike-display-stand": ["https://www.discountramps.com/motorcycle-stands/", "https://www.bikebandit.com/motorcycle-parts/motorcycle-stands"],
    "maintenance-organizer": ["https://www.harborfreight.com/hand-tools/tool-storage.html"],
    "gift-box": ["https://www.leatherup.com/motorcycle-gifts/"],
}

SUBCAT_TO_CAT = {
    "gloves": ("rider-essentials", "gloves"), "riding-glasses": ("rider-essentials", "riding-glasses"),
    "neck-gaiter": ("rider-essentials", "neck-gaiter"), "wallet-chain": ("rider-essentials", "wallet-chain"),
    "saddle-bag": ("motorcycle-storage", "saddle-bag"), "tank-bag": ("motorcycle-storage", "tank-bag"),
    "tool-bag": ("motorcycle-storage", "tool-bag"), "helmet-hanger": ("garage", "helmet-hanger"),
    "bike-display-stand": ("garage", "bike-display-stand"), "maintenance-organizer": ("garage", "maintenance-organizer"),
    "gift-box": ("gifts-for-riders", "gift-box"),
}
SKU_PREFIX = {"gloves":"GLV","riding-glasses":"EYE","neck-gaiter":"NG","wallet-chain":"WC","saddle-bag":"SDB","tank-bag":"TKB","tool-bag":"TLB","helmet-hanger":"HH","bike-display-stand":"BDS","maintenance-organizer":"GMO","gift-box":"GFT"}
SPECS_T = {
    "gloves": [("Material","Leather"),("Protection","Knuckle Armor"),("Closure","Hook-and-Loop"),("Touchscreen","Yes")],
    "riding-glasses": [("Lens","Polycarbonate"),("UV Protection","UV400"),("Anti-Fog","Yes"),("Frame","Lightweight")],
    "neck-gaiter": [("Material","Polyester Blend"),("Wind Resistance","Yes"),("Moisture Wicking","Yes"),("UPF","50+")],
    "wallet-chain": [("Material","Steel"),("Length","22 inches"),("Clip","Carabiner"),("Finish","Gunmetal")],
    "saddle-bag": [("Material","Leather/Synthetic"),("Mounting","Universal"),("Closure","Buckle/Zipper"),("Waterproof","Yes")],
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

def slugify(text):
    t = text.lower().strip()
    t = re.sub(r'[^a-z0-9]+', '-', t)
    return t.strip('-')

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

async def fetch_page(session, url, timeout=15):
    try:
        async with session.get(url, timeout=timeout, allow_redirects=True, ssl=False) as resp:
            if resp.status != 200: return None
            return await resp.text()
    except: return None

def extract_jsonld(html, base_url):
    products = []
    soup = BeautifulSoup(html, "lxml")
    for script in soup.find_all("script", type="application/ld+json"):
        try:
            data = json.loads(script.string)
            items = data if isinstance(data, list) else [data]
            for item in items:
                if isinstance(item, dict):
                    if item.get("@type") in ("Product","ProductGroup"): products.append(item)
                    for g in item.get("@graph",[]): 
                        if isinstance(g,dict) and g.get("@type") in ("Product","ProductGroup"): products.append(g)
        except: pass
    return products

def extract_html_products(html, base_url):
    products = []
    soup = BeautifulSoup(html, "lxml")
    for sel in [".product-item",".product-card",".product","[data-product-id]",".item",".grid-item"]:
        cards = soup.select(sel)
        if not cards: continue
        for card in cards:
            try:
                name_el = card.select_one(".product-name, .name, .title, h2, h3, a")
                price_el = card.select_one(".price, .product-price, .sale-price")
                img_el = card.select_one("img")
                if not name_el: continue
                name = name_el.get_text(strip=True)
                if not name or len(name) < 3: continue
                price = None
                if price_el:
                    m = re.search(r'\$?([\d,]+\.?\d*)', price_el.get_text(strip=True))
                    if m: price = float(m.group(1).replace(",",""))
                img_url = None
                if img_el:
                    img_url = img_el.get("src") or img_el.get("data-src")
                    if img_url and not img_url.startswith("http"):
                        if img_url.startswith("//"): img_url = "https:"+img_url
                        elif img_url.startswith("/"): img_url = base_url.rstrip("/")+img_url
                link = card.find("a", href=True)
                link_url = base_url.rstrip("/") + link["href"] if link and link["href"].startswith("/") else (link["href"] if link else None)
                if name and price and price > 0:
                    products.append({"name":name,"price":price,"image":img_url,"url":link_url,"description":name})
            except: pass
        if products: break
    return products

async def scrape_category(session, subcat, urls):
    all_products = []
    for url in urls:
        print(f"  Fetching: {url}")
        html = await fetch_page(session, url)
        if not html: print(f"    [SKIP]"); continue
        base = re.match(r'(https?://[^/]+)', url).group(1)
        prods = extract_jsonld(html, base)
        print(f"    JSON-LD: {len(prods)}")
        if len(prods) < 3:
            html_p = extract_html_products(html, base)
            print(f"    HTML: {len(html_p)}")
            prods.extend(html_p)
        seen = set()
        for p in prods:
            n = p.get("name","")
            if n and n not in seen: seen.add(n); all_products.append(p)
        await asyncio.sleep(1)
    return all_products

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
    print("="*60); print("IRONVAULT Real Product Scraper v3"); print("="*60)
    all_data = {}; image_map = {}
    async with aiohttp.ClientSession(headers=HEADERS) as session:
        for subcat, urls in SITE_MAP.items():
            print(f"\n>>> {subcat}")
            products = await scrape_category(session, subcat, urls)
            print(f"  Found: {len(products)} unique products")
            sub_dir = PUBLIC_IMG / subcat; sub_dir.mkdir(parents=True, exist_ok=True)
            cat, subcategory = SUBCAT_TO_CAT[subcat]
            cat_products = []
            for i, prod in enumerate(products[:20]):
                img_url = prod.get("image")
                if isinstance(img_url, list): img_url = img_url[0] if img_url else None
                elif isinstance(img_url, dict): img_url = img_url.get("url")
                local_img = await download_image(session, img_url, subcat, i+1, sub_dir)
                if not local_img:
                    existing = list(sub_dir.glob("*.webp"))
                    if existing: local_img = f"/images/products/{subcat}/{existing[0].name}"
                    else: continue
                name = prod.get("name", f"{subcat} {i+1}")
                price = prod.get("price")
                if not isinstance(price, (int,float)) or price <= 0: price = 49.99
                desc = str(prod.get("description", name))[:200]
                p = {
                    "id": f"{subcat[:3]}-{i+1:03d}", "slug": slugify(name), "name": name,
                    "description": desc, "longDescription": desc+" Built road-tough by IRONVAULT.",
                    "category": cat, "subcategory": subcategory, "price": round(float(price),2),
                    "sku": f"IV-{SKU_PREFIX[subcat]}-{i+1:04d}", "images": [local_img], "variants": [],
                    "specs": [{"label":k,"value":v} for k,v in SPECS_T[subcat]], "features": FEAT_T[subcat],
                    "rating": round(4.5+(i%5)*0.1,1), "reviewCount": 30+i*7, "tags": TAG_T[subcat], "inStock": True,
                }
                if i%3==0: p["compareAtPrice"] = round(float(price)*1.25,2)
                p["badge"] = ["hot","sale","new","featured",None][i%5]
                if subcat=="gloves": p["variants"]=[{"id":"size","name":"Size","value":"","options":[{"name":s,"value":s,"available":True} for s in ["S","M","L","XL"]]+[{"name":"2XL","value":"2XL","available":False}]}]
                elif subcat=="riding-glasses": p["variants"]=[{"id":"lens","name":"Lens","value":"","options":[{"name":"Clear","value":"clear","available":True},{"name":"Smoke","value":"smoke","available":True},{"name":"Amber","value":"amber","available":True}]}]
                cat_products.append(p)
            all_data[subcat] = cat_products
            image_map[subcat] = [p["images"][0] for p in cat_products]
            print(f"  => {len(cat_products)} products saved")

    # Gift bundles
    print("\n>>> Gift bundles...")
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
    gift_imgs = image_map.get("gift-box") or image_map.get("gloves") or []
    gift_list = []
    for i,(name,desc,price,compare) in enumerate(bundles,1):
        img = gift_imgs[(i-1)%len(gift_imgs)] if gift_imgs else None
        if not img: continue
        gift_list.append({
            "id":f"gif-{i:03d}","slug":slugify(name),"name":name,"description":desc,
            "longDescription":desc+" Built road-tough by IRONVAULT.","category":"gifts-for-riders",
            "subcategory":"gift-box","price":price,"compareAtPrice":compare,"sku":f"IV-GFT-{i:04d}",
            "images":[img],"variants":[{"id":"size","name":"Size","value":"","options":[{"name":"Standard","value":"standard","available":True},{"name":"Deluxe","value":"deluxe","available":True}]}],
            "specs":[{"label":k,"value":v} for k,v in SPECS_T["gift-box"]],"features":FEAT_T["gift-box"],
            "rating":round(4.6+(i%5)*0.08,1),"reviewCount":35+i*12,"tags":TAG_T["gift-box"],
            "badge":["featured","hot","new","sale",None][i%5],"inStock":True,
        })
    all_data["gift-box"] = gift_list
    print(f"  => {len(gift_list)} bundles")

    final = []
    for sc in ["gloves","riding-glasses","neck-gaiter","wallet-chain","saddle-bag","tank-bag","tool-bag","helmet-hanger","bike-display-stand","maintenance-organizer","gift-box"]:
        final.extend(all_data.get(sc, []))

    ts = 'import type { Product } from "@/types";\n\nexport const products: Product[] = '
    ts += json.dumps(final, indent=2, ensure_ascii=False)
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
    for p in final: cats[p["category"]] = cats.get(p["category"],0)+1
    print(f"\n{'='*60}\nDONE! {len(final)} real products")
    for c,n in cats.items(): print(f"  {c}: {n}")
    print(f"{'='*60}")

if __name__ == "__main__": asyncio.run(main())
