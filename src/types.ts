export type PlatformId = "swiggy" | "zomato" | "direct" | "ondc";

export type MembershipKey = "swiggyOne" | "zomatoGold" | "cheesyRewards";

export type Memberships = Record<MembershipKey, boolean>;

export type KitchenLoad = "Low Load" | "Moderate" | "Peak Rush";

export interface Coupon {
  code: string;
  kind: "percent" | "flat";
  value: number;
  maxDiscount?: number;
  minOrder?: number;
}

export interface MembershipBenefit {
  key: MembershipKey;
  freeDelivery: boolean;
  extraDiscount?: { kind: "percent" | "flat"; value: number; max?: number };
}

export interface Surge {
  label: string;
  amount: number;
}

export interface PlatformOffer {
  platform: PlatformId;
  restaurant: string;
  menuPrice: number;
  dineInPrice: number;
  deliveryFee: number;
  packagingFee: number;
  platformFee: number;
  gstRate: number;
  coupon: Coupon;
  membership?: MembershipBenefit;
  surge?: Surge;
  etaMinutes: number;
  load: KitchenLoad;
  rating: number;
  portion: string;
  packaging: string;
  url: string;
}

export interface Dish {
  id: string;
  name: string;
  emoji: string;
  cuisine: string;
  accent: string;
  offers: Record<PlatformId, PlatformOffer>;
}

export type SortMode = "cheapest" | "fastest" | "value";

export interface PriceBreakdown {
  platform: PlatformId;
  menuPrice: number;
  dineInPrice: number;
  markupPct: number;
  couponDiscount: number;
  membershipDiscount: number;
  deliveryFee: number;
  packagingFee: number;
  platformFee: number;
  gst: number;
  surge: number;
  surgeLabel: string | null;
  total: number;
  membershipApplied: boolean;
  freeDeliveryApplied: boolean;
  etaMinutes: number;
  load: KitchenLoad;
  rating: number;
  valueScore: number;
}

export interface PlatformMeta {
  id: PlatformId;
  label: string;
  short: string;
  tint: string;
  glyph: string;
}

export const PLATFORM_META: PlatformMeta[] = [
  { id: "swiggy", label: "Swiggy", short: "SW", tint: "#FF6A2B", glyph: "S" },
  { id: "zomato", label: "Zomato", short: "ZO", tint: "#E23744", glyph: "Z" },
  { id: "direct", label: "Direct Restaurant App", short: "DR", tint: "#10B981", glyph: "D" },
  { id: "ondc", label: "ONDC / Magicpin", short: "ON", tint: "#A78BFA", glyph: "O" },
];

export const MEMBERSHIP_META: {
  key: MembershipKey;
  label: string;
  sub: string;
  tint: string;
}[] = [
  { key: "swiggyOne", label: "Swiggy One", sub: "Free delivery + extra off", tint: "#FF6A2B" },
  { key: "zomatoGold", label: "Zomato Gold", sub: "Free delivery + 10% off", tint: "#E23744" },
  { key: "cheesyRewards", label: "Domino's Cheesy Rewards", sub: "20% off up to ₹150", tint: "#3B82F6" },
];
