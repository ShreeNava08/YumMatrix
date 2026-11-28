import type {
  Coupon,
  Dish,
  Memberships,
  PlatformId,
  PlatformOffer,
  PriceBreakdown,
} from "../types";

export const roundRupee = (value: number): number => Math.round(value);

export function couponDiscountOf(coupon: Coupon, subtotal: number): number {
  if (coupon.minOrder !== undefined && subtotal < coupon.minOrder) return 0;
  if (coupon.kind === "flat") return Math.min(coupon.value, subtotal);
  const raw = (subtotal * coupon.value) / 100;
  return Math.min(raw, coupon.maxDiscount ?? raw);
}

export function priceOffer(
  offer: PlatformOffer,
  memberships: Memberships,
  areaFactor = 1,
): PriceBreakdown {
  const subtotal = offer.menuPrice;
  const couponDiscount = roundRupee(couponDiscountOf(offer.coupon, subtotal));

  const membershipOn = offer.membership ? memberships[offer.membership.key] : false;
  let membershipDiscount = 0;
  let deliveryFee = roundRupee(offer.deliveryFee * areaFactor);
  let freeDeliveryApplied = false;

  if (offer.membership && membershipOn) {
    const benefit = offer.membership;
    if (benefit.freeDelivery && deliveryFee > 0) {
      deliveryFee = 0;
      freeDeliveryApplied = true;
    }
    if (benefit.extraDiscount) {
      const extra = benefit.extraDiscount;
      const raw =
        extra.kind === "flat" ? extra.value : (subtotal * extra.value) / 100;
      membershipDiscount = roundRupee(Math.min(raw, extra.max ?? raw));
    }
  }

  const taxable = Math.max(0, subtotal - couponDiscount - membershipDiscount);
  const gst = roundRupee((taxable * offer.gstRate) / 100);
  const surge = offer.surge?.amount ?? 0;
  const total =
    taxable + deliveryFee + offer.packagingFee + offer.platformFee + gst + surge;

  const markupPct = roundRupee(
    ((offer.menuPrice - offer.dineInPrice) / offer.dineInPrice) * 100,
  );

  // Lower is better: price dominates, speed and quality nudge the ranking.
  const valueScore = total + offer.etaMinutes * 1.6 - offer.rating * 12;

  return {
    platform: offer.platform,
    menuPrice: offer.menuPrice,
    dineInPrice: offer.dineInPrice,
    markupPct,
    couponDiscount,
    membershipDiscount,
    deliveryFee,
    packagingFee: offer.packagingFee,
    platformFee: offer.platformFee,
    gst,
    surge,
    surgeLabel: offer.surge?.label ?? null,
    total,
    membershipApplied: membershipOn,
    freeDeliveryApplied,
    etaMinutes: Math.round(offer.etaMinutes * areaFactor),
    load: offer.load,
    rating: offer.rating,
    valueScore,
  };
}

export function priceDish(
  dish: Dish,
  memberships: Memberships,
  areaFactor = 1,
): PriceBreakdown[] {
  return (Object.keys(dish.offers) as PlatformId[]).map((platform) =>
    priceOffer(dish.offers[platform], memberships, areaFactor),
  );
}

export function cheapest(rows: PriceBreakdown[]): PriceBreakdown {
  return rows.reduce((best, row) => (row.total < best.total ? row : best));
}

export function fastest(rows: PriceBreakdown[]): PriceBreakdown {
  return rows.reduce((best, row) =>
    row.etaMinutes < best.etaMinutes ||
    (row.etaMinutes === best.etaMinutes && row.total < best.total)
      ? row
      : best,
  );
}

export function bestValue(rows: PriceBreakdown[]): PriceBreakdown {
  return rows.reduce((best, row) => (row.valueScore < best.valueScore ? row : best));
}

/** Normalises value scores to a 45–100 display scale (100 = best overall). */
export function valueScorePct(rows: PriceBreakdown[], row: PriceBreakdown): number {
  const scores = rows.map((item) => item.valueScore);
  const min = Math.min(...scores);
  const max = Math.max(...scores);
  if (max - min < 0.5) return 92;
  return Math.round(100 - ((row.valueScore - min) / (max - min)) * 55);
}

export type SortMode = "cheapest" | "fastest" | "quality";

export function sortRows(rows: PriceBreakdown[], mode: SortMode): PriceBreakdown[] {
  const copy = [...rows];
  if (mode === "cheapest") return copy.sort((a, b) => a.total - b.total);
  if (mode === "fastest") return copy.sort((a, b) => a.etaMinutes - b.etaMinutes);
  return copy.sort((a, b) => b.rating - a.rating || a.total - b.total);
}

/**
 * Group-order comparison: the dish plus a ₹99 side.
 * Single cart keeps both items on the most expensive platform.
 * Split cart sends the dish to the cheapest platform and the side to the
 * platform with the lowest all-in add-on cost (delivery + platform fee included).
 */
export interface SplitCartResult {
  singleTotal: number;
  splitTotal: number;
  savings: number;
  splitPlatform: PlatformId;
}

export function splitCartSavings(rows: PriceBreakdown[], addOnPrice = 99): SplitCartResult {
  const worst = rows.reduce((a, b) => (a.total > b.total ? a : b));
  const gst = roundRupee((addOnPrice * 5) / 100);
  const sideCost = (row: PriceBreakdown, includeDelivery: boolean) =>
    addOnPrice + gst + 10 + row.platformFee + (includeDelivery ? row.deliveryFee : 0);

  const singleTotal = worst.total + sideCost(worst, false);
  const sideRow = rows.reduce((best, row) =>
    sideCost(row, true) < sideCost(best, true) ? row : best,
  );
  const splitTotal = cheapest(rows).total + sideCost(sideRow, true);
  return {
    singleTotal,
    splitTotal,
    savings: Math.max(0, singleTotal - splitTotal),
    splitPlatform: sideRow.platform,
  };
}

export const formatRupee = (value: number): string =>
  `₹${Math.round(value).toLocaleString("en-IN")}`;
