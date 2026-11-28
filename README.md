# YumMatrix

Order intelligence for Bengaluru: one dish, four delivery platforms, the real net price.

YumMatrix compares Swiggy, Zomato, a restaurant's direct app and ONDC/Magicpin side by side for a
dish in HSR Layout. It shows the menu price against the true dine-in price (with a red markup alert),
the full fee stack (delivery, packaging, platform fee, GST, surge), the net payable after coupons and
membership toggles, live ETA and kitchen load, plus quality, portion and packaging scores.

## Features

- Supplied YumMatrix emblem used as the header mark, favicon and platform logo. Light "premium consumer-tech" design (Stripe/Apple inspired): warm porcelain base, soft ambient
  gradient blobs that shift as you interact, floating top nav and a pulsing live-engine status pill.
- Unified location + dish search pill with free-text locations, a GPS "Detect current location" button
  and a browsable 16-dish catalog (shown on focus, filtered live, keyboard navigable) plus a universal
  fallback generator that prices any typed dish instead of showing an empty state.
- Swiggy One / Zomato Gold / EatClub membership toggles that instantly reprice every platform.
- Executive summary bento strip: best overall deal, fastest delivery, fake discount alert.
- Spacious four-card comparison grid with markup badges, fee breakdowns, value score bars, ETA and
  kitchen-load chips.
- Sort filters (lowest final price, fastest delivery, highest quality score) with animated reordering.
- Cart optimizer with a Single Order / Split Cart toggle, orders-per-month slider and monthly and
  yearly savings.
- "Order Best Deal" links on every card and in the optimizer.
- Live "₹ saved by users today" header badge that ticks up on every order click, and a "Copy Deal to
  Share" button on the winning card that copies a WhatsApp-ready summary with a green confirmation toast.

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
  data/catalog.ts          browsable 16-dish catalog (4 curated + 12 generated)
  lib/pricing.ts           fee, coupon, membership and split-cart calculations
  lib/generate.ts          seeded generator for custom dishes and locations
  lib/flip.ts              FLIP reorder animation and animated rupee counter
  components/TopBar.tsx    floating nav, location/search pill, membership toggles
  components/KpiStrip.tsx  executive summary KPI cards
  components/PlatformCard.tsx
  components/CartOptimizer.tsx
  styles.css               light theme tokens, ambient background, card styles
scripts/smoke.tsx          SSR render + pricing assertions
```

Pricing is simulated demo data modelled on typical Bengaluru aggregator listings; the site is not
affiliated with the platforms shown.
