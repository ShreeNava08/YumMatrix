# Real delivery-platform API integration

YumMatrix currently uses deterministic demo data in the browser. This guide describes how to replace that data with approved, production integrations without exposing provider credentials or coupling the UI to four incompatible response formats.

## Important constraints

Only integrate providers through official APIs, approved partner programs, or a first-party restaurant integration. Do not scrape consumer websites, automate private endpoints, bypass authentication, or ship provider tokens in the browser bundle. Confirm each provider's terms, rate limits, branding rules, permitted use of pricing data, and deep-link requirements before enabling a production connector.

The recommended architecture is:

```text
Browser UI
   |
   | GET /api/compare?dishId=...&location=...
   v
YumMatrix API / serverless function
   |
   +--> Swiggy adapter      -- provider credentials stay server-side
   +--> Zomato adapter      -- provider-specific auth and schema
   +--> Direct restaurant  -- first-party endpoint
   +--> ONDC adapter        -- approved network participant flow
   |
   v
Normalized comparison response
```

## Recommended environment variables

Copy `.env.example` for local development. Keep real secrets in the deployment provider's encrypted environment settings, never in Git, `public/`, or any variable beginning with `VITE_`.

```text
VITE_API_BASE_URL=http://127.0.0.1:8787
SWIGGY_API_BASE_URL=
SWIGGY_API_TOKEN=
ZOMATO_API_BASE_URL=
ZOMATO_API_TOKEN=
DIRECT_RESTAURANT_API_BASE_URL=
DIRECT_RESTAURANT_API_TOKEN=
ONDC_API_BASE_URL=
ONDC_API_TOKEN=
```

`VITE_API_BASE_URL` is safe to expose because it identifies the YumMatrix API. Provider URLs and tokens are server-side configuration and must not be imported by React components.

## Normalized response contract

The existing UI already understands the concepts represented by `PlatformOffer` and `PriceBreakdown` in `src/types.ts`. A backend adapter should normalize each provider response into a stable contract similar to this:

```ts
export type ProviderId = "swiggy" | "zomato" | "direct" | "ondc";

export interface CompareRequest {
  dish: string;
  location: string;
  memberships?: {
    swiggyOne?: boolean;
    zomatoGold?: boolean;
    eatClub?: boolean;
  };
}

export interface NormalizedOffer {
  provider: ProviderId;
  restaurant: string;
  currency: "INR";
  menuPrice: number;
  dineInPrice?: number;
  fees: {
    delivery: number;
    packaging: number;
    platform: number;
    tax: number;
    surge: number;
  };
  discount?: {
    label: string;
    amount: number;
    source: "coupon" | "membership" | "provider";
  };
  etaMinutes?: number;
  kitchenLoad?: "Low Load" | "Moderate" | "Peak Rush";
  rating?: number;
  portion?: string;
  packaging?: string;
  orderUrl?: string;
  fetchedAt: string;
  expiresAt?: string;
  sourceStatus: "live" | "cached" | "unavailable";
}

export interface CompareResponse {
  requestId: string;
  offers: NormalizedOffer[];
  warnings: string[];
  generatedAt: string;
}
```

The browser should calculate presentation-only sorting and display values from this normalized contract. Provider-specific fields should remain inside the adapter or a server-side audit record.

## Adapter design

Create one adapter per provider behind a common interface:

```ts
export interface ProviderAdapter {
  id: ProviderId;
  compare(request: CompareRequest, context: RequestContext): Promise<NormalizedOffer | null>;
}
```

Each adapter should:

1. Validate and normalize the incoming dish and location.
2. Resolve the provider's restaurant or catalog identifier.
3. Send the provider-approved request with a server-side timeout.
4. Validate the response against a runtime schema such as Zod or Valibot.
5. Convert money from paise or provider-specific units into integer paise internally.
6. Map provider fees, discounts, ETA, and availability into `NormalizedOffer`.
7. Return `sourceStatus: "unavailable"` or a cached result when the provider is temporarily down.
8. Attach freshness metadata so the UI can distinguish live and cached values.

Example adapter skeleton:

```ts
export async function compareWithProvider(
  request: CompareRequest,
  context: RequestContext,
): Promise<NormalizedOffer | null> {
  const response = await context.http.fetch(`${env.SWIGGY_API_BASE_URL}/offers`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.SWIGGY_API_TOKEN}`,
      "Content-Type": "application/json",
      "X-Request-ID": context.requestId,
    },
    body: JSON.stringify({ query: request.dish, location: request.location }),
    signal: AbortSignal.timeout(4_000),
  });

  if (!response.ok) {
    context.logger.warn({ status: response.status }, "provider request failed");
    return null;
  }

  const payload = await response.json();
  return normalizeSwiggyPayload(payload, context.clock.now());
}
```

The example is intentionally provider-neutral. Replace the path, request shape, authentication, and normalization logic only with details from an approved provider specification.

## API endpoint shape

A minimal backend endpoint can expose:

```text
GET /api/compare?dish=Margherita%20Pizza&location=HSR%20Layout%2C%20Bengaluru
```

Recommended behavior:

- Validate `dish` and `location` length and character limits.
- Accept membership selections as validated query parameters or a JSON POST body.
- Generate a request ID and include it in logs and upstream correlation headers.
- Execute adapters concurrently with a bounded timeout.
- Return partial results when one provider is unavailable.
- Apply a short cache keyed by normalized dish, location, and membership state.
- Return `Cache-Control` headers that reflect freshness and provider restrictions.
- Avoid returning raw upstream errors, tokens, internal URLs, or personal data.

Example response status policy:

- `200`: at least one normalized offer is available.
- `206`: partial comparison; one or more providers are unavailable.
- `400`: invalid dish, location, or membership input.
- `429`: YumMatrix or provider rate limit exceeded.
- `503`: no provider returned usable data.

## Connecting the React app

Introduce a small client API module rather than calling `fetch` throughout components:

```ts
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "";

export async function fetchComparison(request: CompareRequest) {
  const params = new URLSearchParams({
    dish: request.dish,
    location: request.location,
  });

  const response = await fetch(`${apiBaseUrl}/api/compare?${params}`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Comparison request failed (${response.status})`);
  }

  return (await response.json()) as CompareResponse;
}
```

Keep the existing deterministic generator as a development fallback. The UI can show a source badge such as `Live`, `Cached`, or `Demo` and continue rendering available offers when the API is incomplete.

## Security and reliability checklist

- Keep provider credentials only in server-side environment variables or a managed secret store.
- Use least-privilege tokens and rotate them on a schedule.
- Never log authorization headers, full upstream payloads containing personal data, or precise user location unless required and consented.
- Apply request validation, per-user throttling, upstream timeouts, retries with jitter, and circuit breakers.
- Cache only data that the provider contract permits you to cache.
- Encrypt traffic in transit and use secure, same-site session cookies if authentication is introduced.
- Add provider contract tests using sanitized fixtures; do not run tests against live customer accounts.
- Record freshness and attribution metadata with every offer.
- Provide a clear stale-data and provider-unavailable state in the UI.
- Obtain legal and provider approval before displaying brand marks, prices, ratings, or order links.

## Deployment notes

For Vercel, place the backend route in a framework-supported serverless function or deploy the API separately; the static Vite bundle alone cannot safely hold provider secrets. For Netlify, use Netlify Functions or a separate API service and set the provider variables in the site's environment settings. Point `VITE_API_BASE_URL` at that server-side API origin and configure CORS only for the deployed YumMatrix origin.

See the root `vercel.json`, `netlify.toml`, `.env.example`, and `scripts/deploy.ps1` for the static frontend deployment defaults.
