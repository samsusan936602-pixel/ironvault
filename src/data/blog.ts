import type { BlogPost } from "@/types";

export const blogPosts: BlogPost[] = [
  {
    slug: "gift-guide-for-motorcycle-riders",
    title: "The Ultimate Gift Guide for Motorcycle Riders (2026 Edition)",
    excerpt: "From armored gloves to garage upgrades — find the perfect gift for the rider in your life, no matter your budget.",
    content: "Finding the right gift for a motorcycle rider can feel overwhelming. Whether they're a daily commuter, weekend warrior, or garage builder, every rider appreciates gear that's both functional and stylish. In this guide, we break down the best gifts by category and budget — from under $30 stocking stuffers to premium garage upgrade bundles.\n\n## Under $50: Rider Essentials\n\n### Riding Glasses & Goggles\nA good pair of riding glasses is something every rider needs but rarely buys for themselves. Look for anti-fog coating and UV400 protection.\n\n### Neck Gaiters\nThermal neck gaiters are incredibly versatile — they can be worn as face masks, headbands, or neck warmers. At under $25, they make perfect stocking stuffers.\n\n### Wallet Chains\nA heavyweight wallet chain is both a style statement and a practical security measure. Look for solid steel construction with a quick-release carabiner.\n\n## $50-$100: Gear Upgrades\n\n### Riding Gloves\nPremium armored gloves with carbon fiber knuckle protection are a gift that will be used every single ride. Look for CE certification and touchscreen-compatible fingertips.\n\n### Tool Bags\nA roll-up canvas tool bag is perfect for the rider who likes to do their own maintenance. Look for waxed canvas with multiple compartments.\n\n## $100+: Garage & Gift Sets\n\n### Gift Boxes\nCurated gift boxes take the guesswork out of gifting. Our Rider Gift Box includes gloves, a neck gaiter, wallet chain, and storage pouch — beautifully packaged.\n\n### Garage Upgrades\nHelmet hangers and maintenance organizers transform any garage into a proper workshop. A wall-mounted pegboard system keeps tools organized and gear displayed with pride.",
    image: "https://images.unsplash.com/photo-1534181875824-c0c62f3833c4?w=1200&q=80",
    author: "IRONVAULT Team",
    date: "2026-01-15",
    category: "Gift Guide",
    readTime: "5 min read",
  },
  {
    slug: "motorcycle-garage-organization-tips",
    title: "7 Garage Organization Tips Every Rider Should Know",
    excerpt: "Transform your garage from chaotic to functional with these pro-level organization strategies.",
    content: "A well-organized garage isn't just about aesthetics — it's about efficiency, safety, and protecting your investment. Here are 7 tips to transform your motorcycle garage setup.\n\n## 1. Wall-Mount Your Helmet\nA dedicated helmet hanger keeps your lid off the floor, preventing scratches and damage. Plus, it looks great on display.\n\n## 2. Invest in a Pegboard System\nA steel pegboard with modular accessories lets you customize your tool layout and easily reorganize as your needs change.\n\n## 3. Use Magnetic Strips\nMagnetic strips are perfect for holding frequently-used metal tools like hex wrenches, sockets, and pliers.\n\n## 4. Label Everything\nLabel your bins, drawers, and shelves. Future you will thank past you.\n\n## 5. Create Zones\nDivide your garage into zones: maintenance, cleaning, gear storage, and display. Keep related items together.\n\n## 6. Maximize Vertical Space\nUse wall space for storage. Hooks for jackets, shelves for supplies, and stands for your bike.\n\n## 7. Keep a Maintenance Log\nTrack oil changes, tire rotations, and service intervals on a wall-mounted clipboard or whiteboard.",
    image: "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?w=1200&q=80",
    author: "IRONVAULT Team",
    date: "2026-01-08",
    category: "Garage",
    readTime: "4 min read",
  },
  {
    slug: "choosing-the-right-riding-gloves",
    title: "How to Choose the Right Riding Gloves: A Complete Guide",
    excerpt: "Leather vs. mesh, armored vs. lightweight — everything you need to know to pick the perfect pair.",
    content: "Your hands are your most important connection to your motorcycle. Here's how to choose gloves that protect them properly.\n\n## Why Riding Gloves Matter\nAt highway speeds, even a small debris impact can cause serious hand injury. Quality riding gloves provide abrasion resistance, impact protection, and weather protection.\n\n## Key Features to Look For\n\n### Knuckle Protection\nCarbon fiber and TPU knuckle armor deflect impacts. Look for CE-certified armor (Level 1 or Level 2).\n\n### Palm Reinforcement\nThe palm is the first thing to hit the ground in a slide. Look for double-layer leather or Superfabric reinforcements.\n\n### Fit and Feel\nGloves should fit snugly without restricting movement. Pre-curved fingers reduce fatigue on long rides.\n\n### Touchscreen Compatibility\nConductive thread on the index finger and thumb lets you use your phone or GPS without removing gloves.\n\n## Summer vs. Winter\nFor summer riding, look for mesh panels and ventilation. For winter, choose insulated gloves with windproof membranes.",
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=1200&q=80",
    author: "IRONVAULT Team",
    date: "2026-01-03",
    category: "Gear Guide",
    readTime: "6 min read",
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}
