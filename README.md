# CraveCheck

Order intelligence for Bengaluru: one dish, four delivery platforms, the real net price.

CraveCheck compares Swiggy, Zomato, a restaurant's direct app and ONDC/Magicpin side by side for a
dish in HSR Layout. It shows the menu price against the true dine-in price (with a red markup alert),
the full fee stack (delivery, packaging, platform fee, GST, surge), the net payable after coupons and
membership toggles, live ETA and kitchen load, plus quality, portion and packaging scores.

## Features

- Smart top bar with an area selector, a dish search with four presets, and Swiggy One / Zomato Gold /
  Domino's Cheesy Rewards toggles that instantly reprice every platform.
- Four-card comparison grid with fee breakdowns, markup badges, ETA and kitchen-load chips.
- Sort filters (cheapest, fastest, best value) with animated card reordering.
- Smart Order Verdict banner: cheapest, fastest, surge/wait advisor and membership tip.
- Cart optimizer with a Single Order / Split Cart toggle, orders-per-month slider and monthly and
  yearly savings.
- "Order Best Deal" links on every card and in the optimizer.

## Development

```bash
npm install
npm run dev      # http://127.0.0.1:3000
npm run build    # typecheck + static build into dist/
```

## Structure

```
src/
  App.tsx                  state, derived pricing, layout composition
  types.ts                 platform, membership and pricing types
  data/dishes.ts           simulated HSR Layout pricing snapshots per dish
  lib/pricing.ts           fee, coupon, membership and split-cart calculations
  lib/flip.ts              FLIP reorder animation and animated rupee counter
  components/TopBar.tsx    location, search presets, membership toggles
  components/VerdictBanner.tsx
  components/PlatformCard.tsx
  components/CartOptimizer.tsx
scripts/smoke.tsx          SSR render + pricing assertions
```

Pricing is simulated demo data modelled on typical Bengaluru aggregator listings; the site is not
affiliated with the platforms shown.
