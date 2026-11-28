import type { Dish, KitchenLoad, PlatformId, PlatformOffer } from "../types";

/* ---------- deterministic pseudo-random helpers ---------- */

export function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- location profile ---------- */

export interface LocationProfile {
  label: string;
  /** Multiplies delivery fees and ETAs (0.9 – 1.35). */
  factor: number;
  /** Surge intensity in rupees applied to the surge-prone platform. */
  surgeAmount: number;
  surgeActive: boolean;
  surgeLabel: string;
}

const SURGE_LABELS = [
  "Rain surge active",
  "High demand surge",
  "Peak-hour surge",
  "Long-distance surge",
];

export function locationProfile(address: string): LocationProfile {
  const label = address.trim() || "HSR Layout, Bengaluru";
  const rand = mulberry32(hashString(label.toLowerCase()));
  const factor = 0.9 + rand() * 0.45;
  const surgeActive = rand() > 0.45;
  const surgeAmount = 15 + Math.round(rand() * 30);
  const surgeLabel = SURGE_LABELS[Math.floor(rand() * SURGE_LABELS.length)];
  return { label, factor, surgeAmount, surgeActive, surgeLabel };
}

/* ---------- custom dish generation ---------- */

interface Category {
  keys: string[];
  emoji: string;
  cuisine: string;
  brands: string[];
  min: number;
  max: number;
  portions: string[];
}

const CATEGORIES: Category[] = [
  {
    keys: ["idli", "vada pav", "pav bhaji", "misal", "chaat", "samosa", "medu vada"],
    emoji: "🥟",
    cuisine: "Breakfast · South Indian",
    brands: ["Brahmin's Coffee Bar", "Vidyarthi Bhavan", "CTR"],
    min: 69,
    max: 129,
    portions: ["2 pc plate", "Generous"],
  },
  {
    keys: ["pizza", "margherita", "pepperoni", "calzone"],
    emoji: "🍕",
    cuisine: "8\" Regular · pizza",
    brands: ["Domino's Pizza", "Pizza Hut", "Onesta"],
    min: 129,
    max: 219,
    portions: ["Standard 8\"", "Generous"],
  },
  {
    keys: ["biryani", "biriyani", "pulao", "pulav"],
    emoji: "🍗",
    cuisine: "Dum-cooked · biryani",
    brands: ["Meghana Foods", "Paradise Biryani", "Biryani Zone"],
    min: 249,
    max: 379,
    portions: ["Generous", "Extra Generous"],
  },
  {
    keys: ["dosa", "uttapam", "upma", "pongal", "rava"],
    emoji: "🥞",
    cuisine: "Pure ghee · South Indian",
    brands: ["Dosa Camp", "CTR", "Brahmin's Coffee Bar"],
    min: 79,
    max: 149,
    portions: ["Generous", "Standard"],
  },
  {
    keys: ["roll", "wrap", "shawarma", "kathi"],
    emoji: "🌯",
    cuisine: "Stuffed roll · street food",
    brands: ["Rolls Mania", "Kathi Junction", "Faasos"],
    min: 119,
    max: 199,
    portions: ["Standard", "Generous"],
  },
  {
    keys: ["burger", "sandwich", "fries", "nuggets"],
    emoji: "🍔",
    cuisine: "Fast food · burger",
    brands: ["Burger King", "Truffles", "Empire"],
    min: 149,
    max: 269,
    portions: ["Standard", "Generous"],
  },
  {
    keys: ["egg rice", "fried rice", "rice bowl", "egg fried", "jeera rice", "ghee rice"],
    emoji: "🍚",
    cuisine: "Wok-tossed · rice bowl",
    brands: ["Hyderabadi House", "Wok Story", "Box8"],
    min: 99,
    max: 179,
    portions: ["Generous", "Standard"],
  },
  {
    keys: ["momo", "momos", "dumpling", "dimsum"],
    emoji: "🥟",
    cuisine: "Steamed · momos",
    brands: ["Wow! Momo", "Momo Hut", "Kolkata Momos"],
    min: 89,
    max: 169,
    portions: ["8 pc plate", "6 pc plate"],
  },
  {
    keys: ["coffee", "latte", "cappuccino", "espresso", "tea", "chai", "shake", "smoothie", "juice", "cooler", "mojito"],
    emoji: "☕",
    cuisine: "Café · cold brew and espresso",
    brands: ["Third Wave Coffee", "Blue Tokai", "Starbucks"],
    min: 99,
    max: 199,
    portions: ["Regular 300ml", "Large 450ml"],
  },
  {
    keys: ["paneer", "butter masala", "curry", "korma", "tikka", "kebab", "mutton", "chicken", "fish", "thali", "rice", "noodles", "pasta", "momo", "sushi", "cake", "dessert", "ice cream", "brownie", "masala"],
    emoji: "🍛",
    cuisine: "North Indian · mains",
    brands: ["Tandoori Nights", "Spice Route", "Nagarjuna"],
    min: 169,
    max: 329,
    portions: ["Generous", "Standard"],
  },
];

const FALLBACK: Category = {
  keys: [],
  emoji: "🍽️",
  cuisine: "Chef's special",
  brands: ["The Kitchen Story", "Local Table", "Dosa Camp"],
  min: 139,
  max: 289,
  portions: ["Standard", "Generous"],
};

const PACKAGING = ["Spill-Proof", "Leak-Proof", "Eco Box", "Insulated Bag"];
const LOADS: KitchenLoad[] = ["Low Load", "Low Load", "Moderate", "Peak Rush"];

function categoryFor(name: string): Category {
  const lower = name.toLowerCase();
  return (
    CATEGORIES.find((category) => category.keys.some((key) => lower.includes(key))) ??
    FALLBACK
  );
}

const PLATFORM_URLS: Record<PlatformId, string> = {
  swiggy: "https://www.swiggy.com/",
  zomato: "https://www.zomato.com/",
  direct: "https://www.google.com/search?q=restaurant+direct+ordering+bengaluru",
  ondc: "https://magicpin.in/",
};

const pick = <T,>(rand: () => number, list: T[]): T => list[Math.floor(rand() * list.length)];
const between = (rand: () => number, min: number, max: number) => min + rand() * (max - min);

export function generateDish(name: string, source: "custom" | "catalog" = "custom"): Dish {
  const title = name.trim().replace(/\s+/g, " ");
  const category = categoryFor(title);
  const rand = mulberry32(hashString(title.toLowerCase()));
  const emoji = category.emoji;

  const dineIn = Math.round(between(rand, category.min, category.max) / 5) * 5 - 1;
  const brand = pick(rand, category.brands);
  const km = (1 + rand() * 2.6).toFixed(1);

  const build = (platform: PlatformId): PlatformOffer => {
    const isDirect = platform === "direct";
    const markup = isDirect ? 0 : platform === "ondc" ? between(rand, 0.04, 0.1) : between(rand, 0.18, 0.25);
    const menuPrice = Math.round((dineIn * (1 + markup)) / 1) - 1;
    const rating = Math.round(between(rand, 3.9, 4.8) * 10) / 10;
    const eta = Math.round(between(rand, 19, 47) + Number(km));
    const load = pick(rand, LOADS);
    const discount = between(rand, 0.1, 0.3);

    const membership =
      platform === "swiggy"
        ? {
            key: "swiggyOne" as const,
            freeDelivery: true,
            extraDiscount: { kind: "percent" as const, value: 10, max: 100 },
          }
        : platform === "zomato"
          ? {
              key: "zomatoGold" as const,
              freeDelivery: true,
              extraDiscount: { kind: "percent" as const, value: 10, max: 120 },
            }
          : isDirect && (category.emoji === "🍕" || brand.includes("Domino"))
            ? {
                key: "eatClub" as const,
                freeDelivery: false,
                extraDiscount: { kind: "percent" as const, value: 20, max: 150 },
              }
            : undefined;

    return {
      platform,
      restaurant: `${brand} · ${km} km`,
      menuPrice,
      dineInPrice: dineIn,
      deliveryFee: isDirect ? Math.round(between(rand, 16, 30)) : Math.round(between(rand, 19, 44)),
      packagingFee: Math.round(between(rand, 8, 28)),
      platformFee: isDirect ? 0 : Math.round(between(rand, 2, 9)),
      gstRate: 5,
      coupon: {
        code: `${platform.slice(0, 2).toUpperCase()}${Math.round(discount * 100)}`,
        kind: "percent",
        value: Math.round(discount * 100),
        maxDiscount: Math.round(between(rand, 40, 110)),
      },
      membership,
      etaMinutes: eta,
      load,
      rating,
      portion: pick(rand, category.portions),
      packaging: pick(rand, PACKAGING),
      url: PLATFORM_URLS[platform],
    };
  };

  return {
    id: `${source}:${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    name: title,
    emoji,
    cuisine:
      source === "catalog" ? `${category.cuisine} · ${brand}` : `${category.cuisine} · live comparison`,
    accent: "#FF6B00",
    offers: {
      swiggy: build("swiggy"),
      zomato: build("zomato"),
      direct: build("direct"),
      ondc: build("ondc"),
    },
  };
}
