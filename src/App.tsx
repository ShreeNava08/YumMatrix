import { useMemo, useRef, useState } from "react";
import { TopBar } from "./components/TopBar";
import { VerdictBanner } from "./components/VerdictBanner";
import { PlatformCard } from "./components/PlatformCard";
import { CartOptimizer } from "./components/CartOptimizer";
import type { CartMode } from "./components/CartOptimizer";
import { DISHES } from "./data/dishes";
import {
  bestValue,
  cheapest,
  fastest,
  priceDish,
  sortRows,
  splitCartSavings,
} from "./lib/pricing";
import type { SortMode } from "./lib/pricing";
import { locationProfile } from "./lib/generate";
import { PLATFORM_META } from "./types";
import type { Dish, Memberships, MembershipKey } from "./types";
import { useFlip } from "./lib/flip";

const DEFAULT_LOCATION = "HSR Layout, Bengaluru";
const GPS_FALLBACK = "27th Main, HSR Layout, Bengaluru";

const SORT_OPTIONS: { id: SortMode; label: string; hint: string }[] = [
  { id: "cheapest", label: "Lowest Final Price", hint: "Net payable after fees" },
  { id: "fastest", label: "Fastest Delivery", hint: "Live ETA" },
  { id: "quality", label: "Highest Quality Score", hint: "Ratings and packaging" },
];

export type GpsState = "idle" | "locating" | "detected" | "fallback";

export default function App() {
  const [location, setLocation] = useState(DEFAULT_LOCATION);
  const [gpsState, setGpsState] = useState<GpsState>("idle");
  const [dish, setDish] = useState<Dish>(DISHES[0]);
  const [memberships, setMemberships] = useState<Memberships>({
    swiggyOne: false,
    zomatoGold: false,
    cheesyRewards: false,
  });
  const [sortMode, setSortMode] = useState<SortMode>("cheapest");
  const [cartMode, setCartMode] = useState<CartMode>("single");
  const [ordersPerMonth, setOrdersPerMonth] = useState(12);
  const gridRef = useRef<HTMLDivElement>(null);

  const profile = useMemo(() => locationProfile(location), [location]);

  const effectiveDish = useMemo<Dish>(() => {
    const zomato = dish.offers.zomato;
    return {
      ...dish,
      offers: {
        ...dish.offers,
        zomato: {
          ...zomato,
          surge: profile.surgeActive
            ? { label: profile.surgeLabel, amount: profile.surgeAmount }
            : undefined,
        },
      },
    };
  }, [dish, profile]);

  const rows = useMemo(
    () => priceDish(effectiveDish, memberships, profile.factor),
    [effectiveDish, memberships, profile.factor],
  );
  const cheapestRow = useMemo(() => cheapest(rows), [rows]);
  const fastestRow = useMemo(() => fastest(rows), [rows]);
  const bestValueRow = useMemo(() => bestValue(rows), [rows]);
  const sorted = useMemo(() => sortRows(rows, sortMode), [rows, sortMode]);
  const worstTotal = useMemo(
    () => rows.reduce((max, row) => Math.max(max, row.total), 0),
    [rows],
  );
  const split = useMemo(() => splitCartSavings(rows), [rows]);

  useFlip(gridRef, `${sortMode}-${dish.id}-${location}`);

  const membershipTip = useMemo(() => {
    const options: { key: MembershipKey; label: string }[] = [
      { key: "swiggyOne", label: "Swiggy One" },
      { key: "zomatoGold", label: "Zomato Gold" },
      { key: "cheesyRewards", label: "Domino's Cheesy Rewards" },
    ];
    let best: { label: string; saving: number } | null = null;
    options.forEach((option) => {
      if (memberships[option.key]) return;
      const trial = priceDish(effectiveDish, { ...memberships, [option.key]: true }, profile.factor);
      const saving = cheapestRow.total - cheapest(trial).total;
      if (saving > 0 && (!best || saving > best.saving)) {
        best = { label: option.label, saving };
      }
    });
    return best;
  }, [effectiveDish, memberships, profile.factor, cheapestRow.total]);

  const toggleMembership = (key: MembershipKey) =>
    setMemberships((prev) => ({ ...prev, [key]: !prev[key] }));

  const handleLocationChange = (value: string) => {
    setLocation(value);
    setGpsState("idle");
  };

  const detectLocation = () => {
    const fallback = () => {
      setLocation(GPS_FALLBACK);
      setGpsState("fallback");
    };
    if (!("geolocation" in navigator)) {
      fallback();
      return;
    }
    setGpsState("locating");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLocation(
          `Detected · ${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E, Bengaluru`,
        );
        setGpsState("detected");
      },
      fallback,
      { timeout: 6000, maximumAge: 60000 },
    );
  };

  const cheapestUrl =
    effectiveDish.offers[cheapestRow.platform]?.url ?? "https://www.swiggy.com/";

  return (
    <div className="shell">
      <div className="ambient" aria-hidden="true" />
      <TopBar
        location={location}
        gpsState={gpsState}
        onLocationChange={handleLocationChange}
        onDetectLocation={detectLocation}
        presets={DISHES}
        dish={dish}
        onDishSelect={setDish}
        memberships={memberships}
        onToggleMembership={toggleMembership}
      />

      <main>
        <section className="dish-head">
          <div className="dish-title">
            <span className="dish-emoji" style={{ ["--accent" as string]: dish.accent }}>
              {dish.emoji}
            </span>
            <div>
              <h1>{dish.name}</h1>
              <p>{dish.cuisine}</p>
            </div>
          </div>
          <div className="dish-stats">
            <div>
              <span>Platforms compared</span>
              <strong>4</strong>
            </div>
            <div>
              <span>Menu markup</span>
              <strong>+{Math.max(...rows.map((row) => row.markupPct))}%</strong>
            </div>
            <div>
              <span>Spread between deals</span>
              <strong>₹{worstTotal - Math.min(...rows.map((row) => row.total))}</strong>
            </div>
          </div>
        </section>

        <VerdictBanner
          rows={rows}
          cheapestRow={cheapestRow}
          fastestRow={fastestRow}
          membershipTip={membershipTip}
          location={profile.label}
        />

        <div className="grid-toolbar">
          <div className="sort" role="tablist" aria-label="Sort platforms">
            {SORT_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={sortMode === option.id}
                className={sortMode === option.id ? "active" : ""}
                onClick={() => setSortMode(option.id)}
                title={option.hint}
              >
                {option.label}
              </button>
            ))}
          </div>
          <span className="toolbar-note">
            {PLATFORM_META.length} platforms · prices include GST · ETAs scaled for{" "}
            {profile.label.split(",")[0]}
          </span>
        </div>

        <div className="grid" ref={gridRef}>
          {sorted.map((row, index) => {
            const meta = PLATFORM_META.find((item) => item.id === row.platform);
            const offer = effectiveDish.offers[row.platform];
            if (!meta) return null;
            return (
              <PlatformCard
                key={row.platform}
                meta={meta}
                offer={offer}
                row={row}
                rank={index + 1}
                isCheapest={row.platform === cheapestRow.platform}
                isFastest={row.platform === fastestRow.platform}
                isBestValue={row.platform === bestValueRow.platform}
                worstTotal={worstTotal}
              />
            );
          })}
        </div>

        <CartOptimizer
          rows={rows}
          cheapestRow={cheapestRow}
          split={split}
          mode={cartMode}
          onModeChange={setCartMode}
          ordersPerMonth={ordersPerMonth}
          onOrdersChange={setOrdersPerMonth}
          orderUrl={cheapestUrl}
        />

        <footer className="foot">
          <span>
            CraveCheck · {profile.label} · pricing snapshot modelled on Swiggy, Zomato, brand apps
            and ONDC/Magicpin listings.
          </span>
          <span>Demo data for evaluation · not affiliated with the platforms shown.</span>
        </footer>
      </main>
    </div>
  );
}
