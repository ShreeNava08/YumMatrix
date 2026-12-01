# YumMatrix

> Order intelligence for Bengaluru: compare one dish across four delivery channels and see the real net price.

YumMatrix is a React + TypeScript comparison dashboard for evaluating food-delivery offers side by side. It brings menu price, dine-in reference price, markup, coupons, memberships, delivery fees, packaging, platform fees, GST, surge pricing, ETA, kitchen load, and quality signals into one decision surface.

The current demo is centered on HSR Layout, Bengaluru, and compares:

- Swiggy
- Zomato
- Direct Restaurant App
- ONDC / Magicpin

YumMatrix is a front-end product prototype with deterministic simulated data. It does not connect to live delivery-platform APIs or place real orders.

## Features

### Search and location

- Free-text location input with HSR Layout, Bengaluru as the default.
- Geolocation button using the browser Geolocation API.
- Graceful fallback to `27th Main, HSR Layout, Bengaluru` when location permission is unavailable.
- Location-aware recalculation of estimated delivery times, fees, and surge conditions.
- Dish search with curated presets and generated pricing for arbitrary typed dishes, so an unsupported search does not end in an empty state.

### Four-platform price comparison

- Side-by-side comparison cards for Swiggy, Zomato, the direct restaurant channel, and ONDC / Magicpin.
- Menu price compared with a true dine-in reference price.
- Markup percentage and warning badge when delivery-channel pricing is inflated.
- Itemized fee stack covering delivery, packaging, platform fee, GST, and surge.
- Best available coupon and membership adjustments applied to the final total.
- Estimated delivery time, kitchen-load state, rating, portion feedback, and packaging feedback.
- Direct order links on each platform card. These links are demo destinations and should be replaced with real deep links in a production integration.

### Membership and savings intelligence

Toggle memberships to see prices recalculate instantly:

- Swiggy One: free delivery plus an extra discount.
- Zomato Gold: free delivery plus a 10% discount.
- EatClub: 20% off up to the configured cap.

The dashboard then identifies the cheapest overall option, the fastest delivery, and potential discount or surge anomalies. Membership changes also update the savings and recommendation surfaces.

### Smart ordering tools

- Sort by lowest final price, fastest delivery, or highest quality score.
- Animated card reordering using a FLIP transition.
- Single Order versus Split Cart Savings comparison.
- Monthly order-frequency slider with monthly and yearly savings estimates.
- Best-deal CTA in the winning card and the cart optimizer.
- Copy Deal to Share action for a WhatsApp-ready summary.
- Live demo counter showing aggregate savings activity when order actions are clicked.

### Visual design

- Light, premium consumer-tech visual language inspired by Stripe and Apple.
- Warm porcelain background with soft ambient peach, mint, and sky gradients.
- Floating navigation bar with unified location and dish search.
- Pulsing `YumMatrix Live Engine Active` status pill.
- Bento-style executive summary strip.
- Emerald winner state, orange action accents, and coral markup warnings.
- Responsive layout intended for desktop and large-screen comparison use.

## Quick start

### Requirements

- Node.js 18 or newer recommended.
- npm 9 or newer recommended.
- A modern browser with JavaScript enabled.

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

The Vite server runs at [http://127.0.0.1:3000](http://127.0.0.1:3000).

### Build for production

```bash
npm run build
```

This runs the TypeScript project build and creates the production bundle in `dist/`.

### Preview the production build

```bash
npm run preview
```

### Run type checking

```bash
npm run typecheck
```

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite on `127.0.0.1:3000` with strict port checking. |
| `npm run build` | Run the TypeScript build and generate the Vite production bundle. |
| `npm run preview` | Serve the generated `dist/` output locally. |
| `npm run typecheck` | Run TypeScript project references without emitting files. |

## Deploying the frontend

The repository includes configuration for both major static hosting options. Connect the GitHub repository to the provider for automatic deployments, or use the local helper after installing the provider CLI.

### Vercel

`vercel.json` configures the Vite build, `dist/` output directory, clean URLs, and SPA fallback. From the repository root:

```bash
vercel login
vercel --prod
```

Or use the shared PowerShell helper:

```powershell
.\scripts\deploy.ps1 -Provider vercel -Production
```

### Netlify

`netlify.toml` configures the build command, Node version, `dist/` publish directory, SPA fallback, and baseline security headers. From the repository root:

```bash
netlify login
netlify deploy --dir dist --prod
```

Or use the shared PowerShell helper:

```powershell
.\scripts\deploy.ps1 -Provider netlify -Production
```

The helper runs `npm ci` and `npm run build` before deploying unless `-SkipBuild` is supplied. For CI, configure the provider's own encrypted token and site/project identifier rather than committing credentials. The current frontend is static and uses simulated data; real provider credentials belong in a server-side API, not in Vite client variables.

## Real API integration

The demo intentionally uses deterministic simulated data. The secure adapter architecture and normalized response contract for approved Swiggy, Zomato, restaurant, or ONDC integrations are documented in [`docs/API-INTEGRATION.md`](docs/API-INTEGRATION.md). The guide covers:

- Server-side provider adapters and secret handling.
- A normalized comparison response based on `src/types.ts`.
- Timeouts, partial results, caching, rate limits, and freshness metadata.
- React client integration through a single `/api/compare` endpoint.
- Vercel serverless and Netlify Functions deployment considerations.

Copy `.env.example` for local configuration. Never expose provider tokens with a `VITE_` prefix or commit real secret values.

## How the demo works

1. Choose a dish from the search field or enter a custom dish name.
2. Adjust the location or use the browser’s location button.
3. Toggle one or more memberships.
4. Review the executive summary for the best overall price, fastest ETA, and any warning.
5. Compare the four platform cards, including the expanded price breakdown.
6. Change the sort mode to prioritize price, speed, or quality.
7. Use the cart optimizer to compare one-order and split-cart strategies.
8. Copy the winning deal summary or follow an order CTA.

The pricing engine is deterministic for a given dish and location input. Curated dishes use authored snapshots, while other dish names use a seeded generator to produce plausible, repeatable offers across all four platforms.

## Pricing model

Each platform offer can include:

- Base menu price.
- Dine-in reference price.
- Delivery fee.
- Packaging fee.
- Platform fee.
- GST rate.
- Coupon discount, including percentage or flat discounts and optional caps or minimum orders.
- Membership benefit, including free delivery or an additional discount.
- Surge amount and label.
- ETA and kitchen-load state.
- Rating, portion, and packaging signals.

The displayed final total is calculated by the pricing utilities in `src/lib/pricing.ts`. The UI exposes the resulting breakdown so users can distinguish a low menu price from a genuinely low payable total.

## Project structure

```text
.
├── public/
│   ├── logo.png                 # YumMatrix brand mark
│   ├── logo-192.png             # App/browser icon asset
│   └── manus-routes.json        # Project route metadata
├── docs/
│   └── API-INTEGRATION.md       # Secure real-provider integration guide
├── scripts/
│   ├── deploy.ps1               # Vercel/Netlify deployment helper
│   └── smoke.tsx                # SSR rendering and pricing assertions
├── src/
│   ├── components/
│   │   ├── CartOptimizer.tsx    # Single-order and split-cart savings
│   │   ├── KpiStrip.tsx          # Executive summary cards
│   │   ├── PlatformCard.tsx      # Per-platform comparison card
│   │   └── TopBar.tsx            # Brand, location, search, memberships
│   ├── data/
│   │   ├── catalog.ts           # Curated and generated dish catalog
│   │   └── dishes.ts             # Simulated Bengaluru offer snapshots
│   ├── lib/
│   │   ├── clipboard.ts          # Share-summary clipboard helper
│   │   ├── flip.ts               # FLIP reorder animation helper
│   │   ├── generate.ts           # Deterministic custom-dish generator
│   │   └── pricing.ts            # Fee, coupon, membership calculations
│   ├── App.tsx                   # Application state and layout composition
│   ├── main.tsx                  # React entry point
│   ├── styles.css                # Design tokens and responsive styles
│   ├── types.ts                  # Offer, platform, membership, and price types
│   └── vite-env.d.ts             # Vite type declarations
├── app.config.ts                 # Application metadata and hosting settings
├── index.html                    # Browser document shell
├── package.json                  # Scripts and dependencies
├── tsconfig*.json                # TypeScript configuration
└── vite.config.ts                # Vite configuration
```

## Technology stack

- React 19
- TypeScript 5.9
- Vite 7
- React DOM
- CSS with component-level design tokens and responsive layout rules

No backend or external database is required for the current prototype. All catalog, offer, and calculation data is held in the client application.

## Customization guide

### Add or edit curated dishes

Update `src/data/dishes.ts` to add authored offer snapshots. A dish contains a four-platform offer record and metadata such as name, cuisine, emoji, and accent color.

### Change catalog suggestions

Update `src/data/catalog.ts` to change the dishes shown while the search field is focused or filtered.

### Adjust pricing behavior

Update `src/lib/pricing.ts` for changes to fee calculations, coupon rules, membership benefits, GST handling, surge, value scoring, or split-cart savings.

### Change generated custom searches

Update `src/lib/generate.ts` to alter the deterministic generator used for dish names and locations that are not in the curated data set.

### Update the visual system

Global visual tokens, layout rules, responsive breakpoints, animations, and card styles live in `src/styles.css`.

## Production integration considerations

This repository intentionally uses simulated data. A production version would need:

- Official, permissioned integrations or a first-party data source for each delivery channel.
- Authentication and secure handling of user-specific membership or location data.
- Server-side normalization of restaurant, menu, fee, coupon, and ETA schemas.
- Freshness timestamps and stale-data handling.
- Clear consent and privacy controls for browser geolocation.
- Real order/deep-link routing with platform-approved URLs.
- Observability, rate limiting, caching, and error states for unavailable providers.

Do not represent the demo values as live prices without replacing the data layer and updating the UI copy.

## Disclaimer

YumMatrix is an independent comparison interface and is not affiliated with Swiggy, Zomato, ONDC, Magicpin, or any restaurant or delivery service shown in the demo. Prices, discounts, ETAs, scores, and kitchen-load states are simulated for product demonstration purposes.

## License

No open-source license has been selected yet. Unless a license is added to this repository, the project remains under the repository owner’s default copyright.
