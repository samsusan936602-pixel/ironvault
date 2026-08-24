#!/usr/bin/env python3
"""Generate 80+ products for IRONVAULT. Maps scraped images + generates TS file."""
import json, random
from pathlib import Path

BASE_DIR = Path(__file__).parent
IMG_DIR = BASE_DIR.parent / "public" / "images" / "products"

# Load scraped images
with open(BASE_DIR / "data" / "scraped_images.json", "r") as f:
    scraped = json.load(f)

# Unsplash fallback images per subcategory
FALLBACK = {
    "gloves": ["https://images.unsplash.com/photo-1610632385046-f3f5c3a3a3c3?w=800&q=80", "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&q=80"],
    "riding-glasses": ["https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&q=80", "https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?w=800&q=80"],
    "neck-gaiter": ["https://images.unsplash.com/photo-1559583985-c80d8d7c5e6f?w=800&q=80", "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=800&q=80"],
    "wallet-chain": ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80", "https://images.unsplash.com/photo-1601923838769-3c5c3a3a3a3c?w=800&q=80"],
    "saddle-bag": ["https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800&q=80", "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800&q=80"],
    "tank-bag": ["https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800&q=80", "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800&q=80"],
    "tool-bag": ["https://images.unsplash.com/photo-1534181875824-c0c62f3833c4?w=800&q=80", "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?w=800&q=80"],
    "helmet-hanger": ["https://images.unsplash.com/photo-1487754180451-c456f719a1fc?w=800&q=80", "https://images.unsplash.com/photo-1534181875824-c0c62f3833c4?w=800&q=80"],
    "bike-display-stand": ["https://images.unsplash.com/photo-1487754180451-c456f719a1fc?w=800&q=80", "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800&q=80"],
    "maintenance-organizer": ["https://images.unsplash.com/photo-1534181875824-c0c62f3833c4?w=800&q=80", "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?w=800&q=80"],
    "gift-box": ["https://images.unsplash.com/photo-1534181875824-c0c62f3833c4?w=800&q=80", "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800&q=80"],
}

def get_images(subcat, count=2, product_idx=0):
    """Get local scraped images, cycling through available images."""
    imgs = scraped.get(subcat, [])
    if not imgs:
        # Fallback: use images from other subcategories
        all_imgs = []
        for v in scraped.values():
            all_imgs.extend(v)
        imgs = all_imgs if all_imgs else ["/images/products/gloves/gloves-002.webp"]
    # Cycle through images based on product index for variety
    result = []
    for i in range(count):
        idx = (product_idx + i) % len(imgs)
        result.append(imgs[idx])
    return result

# Product templates per subcategory
PRODUCTS = {
    "gloves": [
        ("Forge Armored Riding Gloves", "Full-grain leather gloves with carbon fiber knuckle protection and touchscreen-compatible fingertips.", 89.99, 119.99, "hot", "CE Level 1 KP"),
        ("Voltage Summer Mesh Gloves", "Breathable mesh riding gloves with TPU armor padding for warm-weather riding.", 49.99, 69.99, "sale", None),
        ("Ironclad Gauntlet Gloves", "Full-length gauntlet gloves with dual-layer palm and titanium knuckle sliders.", 129.99, None, "featured", "CE Level 2"),
        ("Streetfight Short Gloves", "Short-cuff leather gloves with carbon knuckle and silicone grip palm.", 64.99, 79.99, None, None),
        ("Apex Touring Gloves", "Waterproof touring gloves with Hipora membrane and Thinsulate insulation.", 99.99, 139.99, "sale", "Waterproof"),
        ("Renegade Fingerless Gloves", "Fingerless leather gloves with padded palm and adjustable wrist strap.", 39.99, None, "new", None),
    ],
    "riding-glasses": [
        ("Ballistic Riding Goggles", "Anti-fog, UV400 ballistic lens goggles with foam cushion seal.", 39.99, None, "featured", "UV400"),
        ("Chrome Aviator Riding Glasses", "Classic aviator style with polarized chrome lenses and UV400 protection.", 34.99, 49.99, "sale", None),
        ("Night Vision Riding Glasses", "Amber-tinted lenses enhance contrast for night riding. Anti-glare coating.", 29.99, None, "new", "Night Use"),
        ("Tornado OTG Goggles", "Over-the-glasses design with wide peripheral view and scratch-resistant lens.", 44.99, 59.99, None, "OTG Compatible"),
        ("Stealth Photochromic Glasses", "Photochromic lenses auto-adjust from clear to dark based on UV conditions.", 69.99, 89.99, "hot", "Photochromic"),
    ],
    "neck-gaiter": [
        ("Thermal Riding Neck Gaiter", "Moisture-wicking thermal neck gaiter with wind-resistant front panel.", 24.99, None, None, "Wind-Resistant"),
        ("Balaclava Face Mask Pro", "Full-face balaclava with breathable mesh and flat-lock seams.", 27.99, 34.99, "sale", None),
        ("Summer Cooling Gaiter", "UPF 50+ cooling neck gaiter with evaporative cooling technology.", 19.99, None, "new", "UPF 50+"),
        ("WindBlock Convertible Gaiter", "Convertible design — wear as neck warmer, face mask, or headband.", 29.99, 39.99, "featured", "6+ Styles"),
        ("Fleece Lined Winter Gaiter", "Heavy-duty fleece-lined gaiter for sub-zero riding conditions.", 32.99, None, "hot", "Sub-Zero"),
    ],
    "wallet-chain": [
        ("Heavyweight Wallet Chain", "Solid steel wallet chain with quick-release carabiner and leather accent.", 34.99, 44.99, "new", "Solid Steel"),
        ("Black Oxide Chain Wallet", "Stealth black oxide finish with reinforced leather tab and key ring.", 39.99, None, None, None),
        ("Vintage Brass Chain", "Antique brass finish chain with spring-ring clasp and vintage patina.", 44.99, 54.99, "featured", "Brass"),
        ("Titanium Lite Chain", "Aerospace-grade titanium chain — 40% lighter than steel, equally strong.", 59.99, 79.99, "hot", "Titanium"),
    ],
    "saddle-bag": [
        ("Tactical Leather Saddle Bag", "Full-grain leather saddle bags with quick-release buckles and waterproof liner.", 189.99, 259.99, "hot", "Waterproof"),
        ("Quick-Release Saddle Bag", "Tool-free quick-detach saddle bags with rigid back support.", 149.99, 199.99, "sale", None),
        ("Expandable Cruiser Bag", "Expandable saddle bags — 12L to 20L per side. Universal mount.", 169.99, None, "featured", "Expandable"),
        ("Slim Sport Saddle Bag", "Low-profile design for sport bikes. Aerodynamic shape, waterproof.", 119.99, 149.99, None, "Sport Bike"),
        ("Heritage Wax Canvas Bag", "Waxed canvas with leather trim. Classic vintage cruiser aesthetic.", 159.99, None, "new", "Waxed Canvas"),
        ("Adventure Dual-Sport Bag", "Off-road ready saddle bags with dust-proof seals and impact armor.", 199.99, 249.99, None, "Off-Road"),
        ("Daytripper Mini Bag", "Compact saddle bags for day rides. 8L per side, quick-detach.", 89.99, 109.99, "sale", "Compact"),
    ],
    "tank-bag": [
        ("Magnetic Tank Bag Pro", "5-magnet tank bag with clear map window, expandable top, USB pass-through.", 79.99, 99.99, "featured", "USB Port"),
        (" Strap-Mount Tank Bag", "Universal strap-mount tank bag for non-metal tanks. 8L capacity.", 69.99, None, None, "Universal"),
        ("Expandable Tank Bag XL", "Expands from 8L to 16L. Includes hydration bladder compartment.", 99.99, 129.99, "hot", "Hydration"),
        ("Clear-Top Navigation Bag", "Touch-screen compatible clear top for phone/GPS navigation.", 54.99, 69.99, "sale", "Touch-Screen"),
        ("Magnetic Mini Tank Bag", "Compact 4L tank bag with 3 magnets. Perfect for essentials.", 44.99, None, "new", "Compact"),
        ("Waterproof Roll-Top Bag", "100% waterproof roll-top tank bag for all-weather riding.", 74.99, 94.99, None, "100% Waterproof"),
        ("Touring Tank Bag Deluxe", "Premium touring bag with multiple compartments and map pocket.", 114.99, 144.99, "featured", "Touring"),
    ],
    "tool-bag": [
        ("Roll-Up Canvas Tool Bag", "Heavy-duty waxed canvas tool roll with 14 compartments and buckle closure.", 54.99, None, "new", "14 Slots"),
        ("Magnetic Tool Roll", "Magnetic tool roll with auto-retention — tools snap in place instantly.", 64.99, 79.99, "hot", "Magnetic"),
        ("Leather Tool Pouch", "Full-grain leather tool pouch with belt loop and buckle closure.", 44.99, 59.99, "sale", None),
        ("Compact Tool Roll Mini", "Slim 8-slot tool roll for bare essentials. Fits in saddle bag.", 29.99, None, None, "Compact"),
        ("Tactical Tool Bag Pro", "MOLLE-compatible tactical tool bag with 20 slots and D-ring.", 79.99, 99.99, "featured", "MOLLE"),
        ("Waterproof Tool Tube", "Cylindrical waterproof tool container — mounts to frame.", 39.99, 49.99, None, "Waterproof"),
    ],
    "helmet-hanger": [
        ("Wall Mount Helmet Hanger", "Industrial steel helmet hanger with powder-coat finish and hidden hardware.", 29.99, 39.99, "featured", "Hidden Mount"),
        ("Dual Helmet Wall Rack", "Holds 2 helmets + jacket. Heavy-gauge steel with matte black finish.", 49.99, 64.99, "hot", "2 Helmets"),
        ("Floating Helmet Shelf", "Minimalist floating shelf with integrated helmet cradle.", 44.99, None, "new", "Floating"),
        ("Adjustable Helmet Stand", "Floor-standing helmet stand with adjustable height and base.", 39.99, 49.99, "sale", "Floor Stand"),
        ("Magnetic Helmet Mount", "Magnetic quick-release helmet mount — grab and go.", 34.99, None, None, "Quick-Release"),
        ("Helmet + Jacket Combo Hook", "Dual-purpose wall hook: helmet cradle + jacket hook in one.", 37.99, 47.99, "featured", "2-in-1"),
        ("Showroom Helmet Pedestal", "Tabletop display pedestal with rotating base and LED accent.", 59.99, 79.99, "hot", "LED + Rotating"),
    ],
    "bike-display-stand": [
        ("Premium Bike Display Stand", "Floor-standing motorcycle display stand with wheel cradle and protection pads.", 129.99, 179.99, "hot", "500 lb Cap"),
        ("Folding Display Stand", "Folds flat for storage. Adjustable width fits most tire sizes.", 89.99, 109.99, "sale", "Foldable"),
        ("Wheel Chock Display", "Front wheel chock with self-aligning cradle. Bolt-down or free-standing.", 79.99, None, "featured", "Self-Aligning"),
        ("Dual Bike Display Rack", "Holds two motorcycles side by side. Heavy-duty welded steel.", 199.99, 259.99, None, "2 Bikes"),
        ("Showroom Turntable Stand", "Rotating display turntable for 360° viewing. Motorized rotation.", 249.99, 329.99, "new", "Motorized 360°"),
        ("Paddock Stand Combo", "Front + rear paddock stand set for maintenance and display.", 109.99, 139.99, "sale", "Front + Rear"),
        ("Trackside Quick Stand", "Lightweight portable stand — perfect for track days and shows.", 69.99, 89.99, None, "Portable"),
    ],
    "maintenance-organizer": [
        ("Garage Maintenance Organizer", "Wall-mounted pegboard organizer with 20 accessories for motorcycle maintenance.", 99.99, None, "new", "20 Accessories"),
        ("Magnetic Tool Strip Pro", "36-inch magnetic tool strip — holds wrenches, pliers, sockets.", 34.99, 44.99, "sale", "36 inch"),
        ("Rolling Tool Cart", "3-drawer rolling tool cart with magnetic sides and locking casters.", 149.99, 199.99, "hot", "3 Drawers"),
        ("Wall Gear Panel", "Pre-configured wall panel with hooks for helmet, jacket, gloves, boots.", 79.99, 99.99, "featured", "All-in-One"),
        ("Parts Washer Tray", "Magnetic parts cleaning tray — attaches to any metal surface.", 29.99, None, None, "Magnetic"),
        ("Modular Storage Cube", "Stackable storage cubes for parts, hardware, and accessories.", 24.99, 32.99, None, "Stackable"),
    ],
    "gift-box": [
        ("Rider Gift Box — Essentials", "Curated: gloves, neck gaiter, wallet chain, branded pouch. Save 23%.", 149.99, 194.97, "featured", "Save 23%"),
        ("Garage Upgrade Gift Set", "Helmet hanger + maintenance organizer combo. Save 15%.", 119.99, 139.98, None, "Save 15%"),
        ("Rider Starter Kit", "Riding glasses, neck gaiter, tool bag. Perfect for new riders.", 99.99, 119.97, "hot", "Save 17%"),
        ("Premium Gear Bundle", "Top-tier gloves + goggles + wallet chain. Premium packaging.", 199.99, 264.97, "featured", "Save 24%"),
        ("Winter Rider Kit", "Thermal gloves, fleece gaiter, waterproof tool bag. Cold-weather ready.", 159.99, 204.97, "new", "Winter Ready"),
        ("Weekend Warrior Set", "Tank bag + tool roll + riding glasses. For the weekend rider.", 134.99, 169.97, "sale", "Save 21%"),
        ("Ultimate Garage Kit", "Display stand + helmet hanger + organizer + tool cart. Save 30%.", 349.99, 499.96, "hot", "Save 30%"),
        ("Gift Card — Digital", "Digital gift card delivered by email. $50-$500.", 50.00, None, None, "Digital"),
        ("Stocking Stuffer Bundle", "Wallet chain + neck gaiter + riding glasses. Under $100.", 89.99, 109.97, "sale", "Save 18%"),
        ("Trailblazer Adventure Kit", "Adventure saddle bag + ballistic goggles + tool roll.", 229.99, 289.97, "new", "Adventure"),
        ("Night Rider Pack", "Night vision glasses + reflective gaiter + tool pouch.", 79.99, 99.97, None, "Night Ride"),
        ("Commuter Daily Kit", "Tank bag + summer gloves + riding glasses for daily commuters.", 124.99, 159.97, "featured", "Commute"),
        ("Glove Lover's Duo", "Two pairs of premium riding gloves — summer mesh + winter thermal.", 119.99, 149.98, None, "2 Pairs"),
        ("Goggle Collector Set", "Three riding goggle lens tints — clear, smoke, amber. One frame.", 89.99, 119.97, "sale", "3 Lenses"),
        ("Garage Master Kit", "Helmet hanger + display stand + magnetic tool strip. Full garage.", 189.99, 249.97, "hot", "Save 24%"),
        ("Road Trip Essentials", "Tank bag + saddle bag + tool roll + neck gaiter. Long-haul ready.", 249.99, 329.96, "new", "Long-Haul"),
        ("Beginner Rider Pack", "Gloves + goggles + gaiter + wallet chain. First bike gift.", 129.99, 164.96, "featured", "Beginner"),
        ("Style Rider Bundle", "Chrome glasses + gunmetal chain + leather gloves. Look good ride good.", 139.99, 179.97, None, "Style"),
        ("Maintenance Master Set", "Tool cart + pegboard + tool roll + parts tray. Pro garage.", 279.99, 379.96, "hot", "Pro Garage"),
        ("Ironvault Complete Collection", "Everything: gloves, goggles, gaiter, chain, bags, stands, organizer. The ultimate.", 599.99, 849.93, "featured", "Save 29%"),
        ("Helmet Care Kit", "Helmet hanger + display stand + cleaning supplies. Helmet lovers gift.", 79.99, 99.98, "new", "Helmet Care"),
        ("Quick Fix Tool Kit", "Compact tool roll + magnetic parts tray + wallet chain. On-the-go repairs.", 94.99, 124.98, "sale", "Save 24%"),
        ("Night & Day Rider Set", "Photochromic glasses + thermal gaiter + summer gloves. All conditions.", 114.99, 144.98, None, "All-Condition"),
    ],
}

# Subcategory → category mapping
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

# Spec templates per subcategory
SPECS = {
    "gloves": [("Material", "Full-Grain Leather"), ("Protection", "Carbon Fiber Knuckle"), ("Certification", "CE Level 1"), ("Touchscreen", "Yes"), ("Closure", "Hook-and-Loop")],
    "riding-glasses": [("Lens", "Polycarbonate"), ("UV Protection", "UV400"), ("Anti-Fog", "Yes"), ("Frame", "Lightweight"), ("Weight", "~30g")],
    "neck-gaiter": [("Material", "Polyester-Spandex"), ("Wind Resistance", "Front Panel"), ("Moisture Wicking", "Yes"), ("Wear Styles", "6+"), ("UPF", "50+")],
    "wallet-chain": [("Material", "Stainless Steel"), ("Length", "22 inches"), ("Clip", "Quick-Release Carabiner"), ("Accent", "Leather Tab")],
    "saddle-bag": [("Material", "Full-Grain Leather"), ("Capacity", "14L-22L per side"), ("Waterproof", "Removable Liner"), ("Mounting", "Universal"), ("Closure", "Quick-Release")],
    "tank-bag": [("Capacity", "6L-11L Expandable"), ("Magnets", "5x Rare-Earth"), ("Top Window", "Touch-Screen"), ("USB", "Yes"), ("Material", "1680D Oxford")],
    "tool-bag": [("Material", "16oz Waxed Canvas"), ("Compartments", "14"), ("Closure", "Buckle"), ("Size", '18" x 12"')],
    "helmet-hanger": [("Material", "CNC Steel"), ("Finish", "Powder-Coat"), ("Capacity", "15 lbs"), ("Mount", "Hidden Hardware")],
    "bike-display-stand": [("Material", "Welded Steel"), ("Finish", "Powder-Coat Black"), ("Tire Width", '80-200mm'), ("Capacity", "500 lbs"), ("Foldable", "Yes")],
    "maintenance-organizer": [("Material", "Powder-Coated Steel"), ("Size", '36" x 18"'), ("Accessories", "20 Pieces"), ("Mount", "Wall Mount")],
    "gift-box": [("Contents", "Curated Bundle"), ("Packaging", "Gift Box"), ("Savings", "15-30%"), ("Gift Card", "Included")],
}

FEATURES = {
    "gloves": ["Carbon fiber knuckle armor", "Touchscreen compatible", "Reinforced palm", "Pre-curved fingers", "CE certified"],
    "riding-glasses": ["Ballistic-rated lenses", "Anti-fog coating", "UV400 protection", "Foam cushion seal", "Helmet compatible"],
    "neck-gaiter": ["Wind-resistant panel", "Thermal lining", "Moisture-wicking", "4-way stretch", "Multiple wear styles"],
    "wallet-chain": ["Solid stainless steel", "Quick-release carabiner", "Leather accent", "Gunmetal finish"],
    "saddle-bag": ["Full-grain leather", "Quick-release buckles", "Waterproof liner", "Universal mounting"],
    "tank-bag": ["Rare-earth magnets", "Expandable capacity", "Touch-screen window", "USB pass-through"],
    "tool-bag": ["Waxed canvas", "Multiple compartments", "Leather buckle strap", "Elastic retention"],
    "helmet-hanger": ["CNC-machined steel", "Powder-coat finish", "Hidden mount", "Universal fit"],
    "bike-display-stand": ["Heavy-duty steel frame", "Adjustable width", "Rubber protection pads", "Non-slip feet"],
    "maintenance-organizer": ["Steel pegboard", "Modular accessories", "Magnetic strip", "Wall-mount design"],
    "gift-box": ["Curated essentials", "Premium packaging", "Gift message card", "Bundle savings"],
}

TAGS = {
    "gloves": ["gloves", "leather", "armored"],
    "riding-glasses": ["glasses", "goggles", "UV400"],
    "neck-gaiter": ["neck-gaiter", "thermal", "wind-resistant"],
    "wallet-chain": ["wallet-chain", "steel", "security"],
    "saddle-bag": ["saddle-bag", "leather", "storage"],
    "tank-bag": ["tank-bag", "magnetic", "expandable"],
    "tool-bag": ["tool-bag", "canvas", "organizer"],
    "helmet-hanger": ["helmet-hanger", "garage", "display"],
    "bike-display-stand": ["display-stand", "garage", "showroom"],
    "maintenance-organizer": ["organizer", "garage", "pegboard"],
    "gift-box": ["gift", "bundle", "savings"],
}

def slugify(text):
    import re
    return text.lower().replace("'", "").replace("— ", "").replace("  ", " ").replace(" ", "-").replace("&", "and")

def gen_product(subcat, idx, data):
    name, desc, price, compare, badge, spec_badge = data
    category, subcategory = SUBCAT_TO_CAT[subcat]
    slug = slugify(name)
    sku_prefix = {"gloves":"GLV","riding-glasses":"EYE","neck-gaiter":"NG","wallet-chain":"WC","saddle-bag":"SDB","tank-bag":"TKB","tool-bag":"TLB","helmet-hanger":"HH","bike-display-stand":"BDS","maintenance-organizer":"GMO","gift-box":"GFT"}[subcat]
    sku = f"IV-{sku_prefix}-{idx:04d}"
    images = get_images(subcat, 2, idx)
    specs = [{"label": k, "value": v} for k, v in SPECS[subcat]]
    features = FEATURES[subcat]
    tags = TAGS[subcat]
    rating = round(random.uniform(4.5, 5.0), 1)
    reviews = random.randint(37, 350)
    
    # Variants
    variants = []
    if subcat in ("gloves",):
        variants.append({"id":"size","name":"Size","value":"","options":[{"name":s,"value":s,"available":True} for s in ["S","M","L","XL"]] + [{"name":"2XL","value":"2XL","available":False}]})
        variants.append({"id":"color","name":"Color","value":"","options":[{"name":"Black","value":"black","available":True},{"name":"Gunmetal","value":"gunmetal","available":True}]})
    elif subcat in ("riding-glasses",):
        variants.append({"id":"lens","name":"Lens","value":"","options":[{"name":"Clear","value":"clear","available":True},{"name":"Smoke","value":"smoke","available":True},{"name":"Amber","value":"amber","available":True}]})
    elif subcat in ("neck-gaiter","wallet-chain","saddle-bag","tool-bag","helmet-hanger"):
        variants.append({"id":"color","name":"Color","value":"","options":[{"name":"Black","value":"black","available":True},{"name":"Carbon","value":"carbon","available":True}]})
    elif subcat == "gift-box":
        variants.append({"id":"size","name":"Size","value":"","options":[{"name":"Standard","value":"standard","available":True},{"name":"Deluxe","value":"deluxe","available":True}]})

    long_desc = desc + " Built road-tough by IRONVAULT. Every product is rider-tested before it earns a place in our catalog."

    product = {
        "id": f"{subcat[:3]}-{idx:03d}",
        "slug": slug,
        "name": name,
        "description": desc,
        "longDescription": long_desc,
        "category": category,
        "subcategory": subcategory,
        "price": price,
        "sku": sku,
        "images": images,
        "variants": variants,
        "specs": specs,
        "features": features,
        "rating": rating,
        "reviewCount": reviews,
        "tags": tags,
        "inStock": True,
    }
    if compare is not None:
        product["compareAtPrice"] = compare
    if badge is not None:
        product["badge"] = badge
    return product

# Generate all products
all_products = []
for subcat, items in PRODUCTS.items():
    for idx, data in enumerate(items, 1):
        all_products.append(gen_product(subcat, idx, data))

# Write TypeScript
ts = 'import type { Product } from "@/types";\n\n'
ts += 'export const products: Product[] = '
ts += json.dumps(all_products, indent=2, ensure_ascii=False)
ts += ';\n\n'

# Helper functions
ts += '''export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductsByCategory(category: string): Product[] {
  return products.filter((p) => p.category === category);
}

export function getProductsBySubcategory(category: string, subcategory: string): Product[] {
  return products.filter((p) => p.category === category && p.subcategory === subcategory);
}

export function getFeaturedProducts(): Product[] {
  return products.filter((p) => p.badge === "featured" || p.badge === "hot").slice(0, 8);
}

export function getGiftProducts(): Product[] {
  return products.filter((p) => p.category === "gifts-for-riders");
}

export function getAllProducts(): Product[] {
  return products;
}
'''

output = BASE_DIR.parent / "src" / "data" / "products.ts"
with open(output, "w", encoding="utf-8") as f:
    f.write(ts)

# Stats
cats = {}
for p in all_products:
    cats[p["category"]] = cats.get(p["category"], 0) + 1

print(f"Generated {len(all_products)} products")
for c, n in cats.items():
    print(f"  {c}: {n}")
print(f"Written to: {output}")
