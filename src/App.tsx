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
import { PLATFORM_META } from "./types";
import type { Memberships, MembershipKey } from "./types";
import { useFlip } from "./lib/flip";

const AREAS = [
  { name: "HSR Layout, Bengaluru", factor: 1 },
  { name: "Koramangala, Bengaluru", factor: 1.08 },
  { name: "Indiranagar, Bengaluru", factor: 1.12 },
  { name: "Jayanagar, Bengaluru", factor: 1.05 },
  { name: "Whitefield, Bengaluru", factor: 1.25 },
];

const SORT_OPTIONS: { id: SortMode; label: string; hint: string }[] = [
  { id: "cheapest", label: "Cheapest first", hint: "Net payable" },
  { id: "fastest", label: "Fastest first", hint: "Live ETA" },
  { id: "value", label: "Best value", hint: "Price + ETA + rating" },
];

export default function App() {
  const [area, setArea] = useState(AREAS[0].name);
  const [dishId, setDishId] = useState(DISHES[0].id);
  const [memberships, setMemberships] = useState<Memberships>({
    swiggyOne: false,
    zomatoGold: false,
    cheesyRewards: false,
  });
  const [sortMode, setSortMode] = useState<SortMode>("cheapest");
  const [cartMode, setCartMode] = useState<CartMode>("single");
  const [ordersPerMonth, setOrdersPerMonth] = useState(12);
  const gridRef = useRef<HTMLDivElement>(null);

  const dish = DISHES.find((item) => item.id === dishId) ?? DISHES[0];
  const areaFactor = AREAS.find((item) => item.name === area)?.factor ?? 1;

  const rows = useMemo(
    () => priceDish(dish, memberships, areaFactor),
    [dish, memberships, areaFactor],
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

  useFlip(gridRef, `${sortMode}-${dish.id}-${area}`);

  const membershipTip = useMemo(() => {
    const options: { key: MembershipKey; label: string }[] = [
      { key: "swiggyOne", label: "Swiggy One" },
      { key: "zomatoGold", label: "Zomato Gold" },
      { key: "cheesyRewards", label: "Domino's Cheesy Rewards" },
    ];
    let best: { label: string; saving: number } | null = null;
    options.forEach((option) => {
      if (memberships[option.key]) return;
      const trial = priceDish(dish, { ...memberships, [option.key]: true }, areaFactor);
      const saving = cheapestRow.total - cheapest(trial).total;
      if (saving > 0 && (!best || saving > best.saving)) {
        best = { label: option.label, saving };
      }
    });
    return best;
  }, [dish, memberships, areaFactor, cheapestRow.total]);

  const toggleMembership = (key: MembershipKey) =>
    setMemberships((prev) => ({ ...prev, [key]: !prev[key] }));

  const selectDish = (id: string) => setDishId(id);

  const cheapestUrl =
    dish.offers[cheapestRow.platform]?.url ?? "https://www.swiggy.com/";

  return (
    <div className="shell">
      <div className="ambient" aria-hidden="true" />
      <TopBar
        areas={AREAS.map((item) => item.name)}
        area={area}
        onAreaChange={setArea}
        dishes={DISHES}
        dish={dish}
        onDishSelect={selectDish}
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
              <strong>
                +{Math.max(...rows.map((row) => row.markupPct))}%
              </strong>
            </div>
            <div>
              <span>Spread between deals</span>
              <strong>
                ₹{worstTotal - Math.min(...rows.map((row) => row.total))}
              </strong>
            </div>
          </div>
        </section>

        <VerdictBanner
          rows={rows}
          cheapestRow={cheapestRow}
          fastestRow={fastestRow}
          membershipTip={membershipTip}
        />

        <div className="grid-toolbar">
          <div className="sort">
            <span className="sort-label">Sort</span>
            {SORT_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={sortMode === option.id ? "active" : ""}
                onClick={() => setSortMode(option.id)}
                title={option.hint}
              >
                {option.label}
              </button>
            ))}
          </div>
          <span className="toolbar-note">
            {PLATFORM_META.length} platforms · prices include GST · sample snapshot for {area.split(",")[0]}
          </span>
        </div>

        <div className="grid" ref={gridRef}>
          {sorted.map((row, index) => {
            const meta = PLATFORM_META.find((item) => item.id === row.platform);
            const offer = dish.offers[row.platform];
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
            CraveCheck · HSR Layout pilot · pricing snapshot modelled on Swiggy, Zomato, brand apps
            and ONDC/Magicpin listings.
          </span>
          <span>Demo data for evaluation · not affiliated with the platforms shown.</span>
        </footer>
      </main>
    </div>
  );
}
