export const siteConfig = {
  name: "IRONVAULT",
  tagline: "Forged For The Ride",
  description: "Premium Motorcycle Lifestyle & Rider Gear",
  url: "https://veltisnova.com",
  email: "support@veltisnova.com",
  phone: "802 771 7744",
  address: {
    street: "1625 Larimer St, Suite 300",
    city: "Denver",
    state: "CO",
    zip: "80202",
    country: "United States",
  },
  shipping: {
    freeThreshold: 99,
    standardRate: 7.95,
    expeditedRate: 19.95,
    overnightRate: 34.95,
  },
  legal: {
    companyName: "IronVault LLC",
    state: "Colorado",
    governingLaw: "State of Colorado, United States of America",
  },
};

export const categories = [
  {
    id: "rider-essentials",
    slug: "rider-essentials",
    name: "Rider Essentials",
    description: "Everything you need on the road. Gloves, eyewear, neck gaiters, and wallet chains built for the ride.",
    image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=1200&q=80",
    subcategories: [
      { slug: "gloves", name: "Gloves" },
      { slug: "riding-glasses", name: "Riding Glasses" },
      { slug: "neck-gaiter", name: "Neck Gaiter" },
      { slug: "wallet-chain", name: "Wallet Chain" },
    ],
  },
  {
    id: "motorcycle-storage",
    slug: "motorcycle-storage",
    name: "Motorcycle Storage",
    description: "Saddle bags, tank bags, and tool bags. Carry your gear with rugged, road-tested storage solutions.",
    image: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=1200&q=80",
    subcategories: [
      { slug: "saddle-bag", name: "Saddle Bag" },
      { slug: "tank-bag", name: "Tank Bag" },
      { slug: "tool-bag", name: "Tool Bag" },
    ],
  },
  {
    id: "garage",
    slug: "garage",
    name: "Garage",
    description: "Helmet hangers, display stands, and maintenance organizers. Upgrade your garage setup.",
    image: "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?w=1200&q=80",
    subcategories: [
      { slug: "helmet-hanger", name: "Helmet Hanger" },
      { slug: "bike-display-stand", name: "Bike Display Stand" },
      { slug: "maintenance-organizer", name: "Maintenance Organizer" },
    ],
  },
  {
    id: "gifts-for-riders",
    slug: "gifts-for-riders",
    name: "Gifts For Riders",
    description: "The ultimate gift guide for motorcycle riders. Curated gifts they'll actually use on and off the bike.",
    image: "/images/products/gift-box/gift-box-002.jpg",
    subcategories: [],
  },
];

export const navLinks = [
  { label: "Rider Essentials", href: "/shop/rider-essentials", mega: true, category: "rider-essentials" },
  { label: "Storage", href: "/shop/motorcycle-storage", mega: true, category: "motorcycle-storage" },
  { label: "Garage", href: "/shop/garage", mega: true, category: "garage" },
  { label: "Gifts", href: "/shop/gifts-for-riders", mega: false },
  { label: "About", href: "/about", mega: false },
  { label: "Blog", href: "/blog", mega: false },
];
