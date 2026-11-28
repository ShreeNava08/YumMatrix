import { useEffect, useMemo, useRef, useState } from "react";
import { TopBar } from "./components/TopBar";
import { KpiStrip } from "./components/KpiStrip";
import { PlatformCard } from "./components/PlatformCard";
import { CartOptimizer } from "./components/CartOptimizer";
import type { CartMode } from "./components/CartOptimizer";
import { DISHES } from "./data/dishes";
import { CATALOG } from "./data/catalog";
import {
  bestValue,
  cheapest,
  fastest,
  priceDish,
  sortRows,
  splitCartSavings,
  valueScorePct,
  formatRupee,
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
type Flash = "sky" | "mint" | null;

export default function App() {
  const [location, setLocation] = useState(DEFAULT_LOCATION);
  const [gpsState, setGpsState] = useState<GpsState>("idle");
  const [dish, setDish] = useState<Dish>(DISHES[0]);
  const [memberships, setMemberships] = useState<Memberships>({
    swiggyOne: false,
    zomatoGold: false,
    eatClub: false,
  });
  const [sortMode, setSortMode] = useState<SortMode>("cheapest");
  const [cartMode, setCartMode] = useState<CartMode>("single");
  const [ordersPerMonth, setOrdersPerMonth] = useState(12);
  const [flash, setFlash] = useState<Flash>(null);
  const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));
  const [active, setActive] = useState(false);
  const [savedToday, setSavedToday] = useState(1450);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const profile = useMemo(() => locationProfile(location), [location]);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    let timer = 0;
    const onActivity = () => {
      setActive(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setActive(false), 2600);
    };
    window.addEventListener("pointerdown", onActivity);
    window.addEventListener("keydown", onActivity);
    return () => {
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("keydown", onActivity);
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!flash) return;
    const timer = window.setTimeout(() => setFlash(null), 3400);
    return () => window.clearTimeout(timer);
  }, [flash]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const membershipsOn = memberships.swiggyOne || memberships.zomatoGold || memberships.eatClub;
  const ambientMode = flash ?? (membershipsOn ? "mint" : "warm");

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

  const handleLocationChange = (value: string) => {
    setLocation(value);
    setGpsState("idle");
    setFlash("sky");
  };

  const handleDishSelect = (next: Dish) => {
    setDish(next);
    setFlash("sky");
  };

  const toggleMembership = (key: MembershipKey) => {
    setMemberships((prev) => ({ ...prev, [key]: !prev[key] }));
    setFlash("mint");
  };

  const detectLocation = () => {
    const fallback = () => {
      setLocation(GPS_FALLBACK);
      setGpsState("fallback");
      setFlash("sky");
    };
    if (!("geolocation" in navigator)) {
      fallback();
      return;
    }
    setGpsState("locating");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLocation(`Detected · ${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E, Bengaluru`);
        setGpsState("detected");
        setFlash("sky");
      },
      fallback,
      { timeout: 6000, maximumAge: 60000 },
    );
  };

  const cheapestUrl =
    effectiveDish.offers[cheapestRow.platform]?.url ?? "https://www.swiggy.com/";

  const shareText = useMemo(() => {
    const label =
      PLATFORM_META.find((item) => item.id === cheapestRow.platform)?.label ?? cheapestRow.platform;
    const save = worstTotal - cheapestRow.total;
    const coupon = effectiveDish.offers[cheapestRow.platform]?.coupon.code ?? "";
    return [
      `*YumMatrix* — ${dish.name} in ${profile.label}`,
      `🏆 ${label}: ${formatRupee(cheapestRow.total)} final payable${save > 0 ? ` · save ${formatRupee(save)}` : ""}`,
      `Coupon ${coupon} · ETA ${cheapestRow.etaMinutes} min · ${cheapestRow.rating.toFixed(1)}★`,
      `Menu markup +${Math.max(...rows.map((row) => row.markupPct))}% on aggregators — YumMatrix compares all 4.`,
      `Compare yours: https://cravecheck-vxfdoaiz.manus.space`,
    ].join("\n");
  }, [cheapestRow, dish.name, effectiveDish, profile.label, rows, worstTotal]);

  const handleOrder = (saving: number) => {
    setSavedToday((prev) => prev + Math.max(Math.round(saving), 10));
  };

  const handleCopied = () => setToast({ id: Date.now(), text: "Deal Copied!" });

  return (
    <div className="shell">
      <div className={`ambient ambient-${ambientMode}`} aria-hidden="true">
        <span className="blob blob-1" />
        <span className="blob blob-2" />
        <span className="blob blob-3" />
      </div>

      <TopBar
        location={location}
        gpsState={gpsState}
        onLocationChange={handleLocationChange}
        onDetectLocation={detectLocation}
        catalog={CATALOG}
        dish={dish}
        onDishSelect={handleDishSelect}
        memberships={memberships}
        onToggleMembership={toggleMembership}
        online={online}
        active={active}
        savedToday={savedToday}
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

        <KpiStrip
          rows={rows}
          cheapestRow={cheapestRow}
          fastestRow={fastestRow}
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
                valuePct={valueScorePct(rows, row)}
                shareText={row.platform === cheapestRow.platform ? shareText : undefined}
                onOrder={() => handleOrder(worstTotal - row.total)}
                onCopied={handleCopied}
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
            YumMatrix · {profile.label} · pricing snapshot modelled on Swiggy, Zomato, brand apps
            and ONDC/Magicpin listings.
          </span>
          <span>Demo data for evaluation · not affiliated with the platforms shown.</span>
        </footer>
      </main>

      {toast && (
        <div className="toast" role="status" aria-live="polite" key={toast.id}>
          <span className="toast-tick" aria-hidden="true">
            ✓
          </span>
          {toast.text}
        </div>
      )}
    </div>
  );
}
