import { PLATFORM_META } from "../types";
import type { PriceBreakdown } from "../types";
import { formatRupee } from "../lib/pricing";
import { useAnimatedNumber } from "../lib/flip";

export type CartMode = "single" | "split";

interface CartOptimizerProps {
  rows: PriceBreakdown[];
  cheapestRow: PriceBreakdown;
  split: { singleTotal: number; splitTotal: number; savings: number; splitPlatform: PriceBreakdown["platform"] };
  mode: CartMode;
  onModeChange: (mode: CartMode) => void;
  ordersPerMonth: number;
  onOrdersChange: (value: number) => void;
  orderUrl: string;
}

const labelOf = (id: PriceBreakdown["platform"]) =>
  PLATFORM_META.find((meta) => meta.id === id)?.label ?? id;

export function CartOptimizer({
  rows,
  cheapestRow,
  split,
  mode,
  onModeChange,
  ordersPerMonth,
  onOrdersChange,
  orderUrl,
}: CartOptimizerProps) {
  const worst = rows.reduce((a, b) => (a.total > b.total ? a : b));
  const perOrder = worst.total - cheapestRow.total;
  const splitExtra = mode === "split" ? split.savings : 0;
  const monthly = useAnimatedNumber((perOrder + splitExtra) * ordersPerMonth);
  const yearly = useAnimatedNumber((perOrder + splitExtra) * ordersPerMonth * 12);
  const percent = Math.round(((ordersPerMonth - 1) / 39) * 100);

  return (
    <section className="optimizer" aria-label="Cart optimizer and savings calculator">
      <div className="opt-head">
        <div>
          <span className="eyebrow">Cart Optimizer</span>
          <h2>Every order, optimised.</h2>
        </div>
        <div className="mode-toggle" role="group" aria-label="Cart mode">
          <button
            type="button"
            className={mode === "single" ? "active" : ""}
            onClick={() => onModeChange("single")}
          >
            Single Order
          </button>
          <button
            type="button"
            className={mode === "split" ? "active" : ""}
            onClick={() => onModeChange("split")}
          >
            Split Cart Savings
          </button>
        </div>
      </div>

      <div className="opt-grid">
        <div className="opt-panel">
          <h3>How the saving is built</h3>
          <ul className="opt-list">
            <li>
              <span>Best platform</span>
              <b>{labelOf(cheapestRow.platform)} · {formatRupee(cheapestRow.total)}</b>
            </li>
            <li>
              <span>Priciest platform</span>
              <b>{labelOf(worst.platform)} · {formatRupee(worst.total)}</b>
            </li>
            <li className="good">
              <span>You keep per order</span>
              <b>{formatRupee(perOrder)}</b>
            </li>
            {mode === "split" ? (
              <>
                <li>
                  <span>Dish + ₹99 side on {labelOf(worst.platform)}</span>
                  <b>{formatRupee(split.singleTotal)}</b>
                </li>
                <li>
                  <span>Dish on {labelOf(cheapestRow.platform)}, side on {labelOf(split.splitPlatform)}</span>
                  <b>{formatRupee(split.splitTotal)}</b>
                </li>
                <li className="good">
                  <span>Split cart saves extra per group order</span>
                  <b>{formatRupee(split.savings)}</b>
                </li>
              </>
            ) : (
              <li className="muted">
                <span>Split cart saving available</span>
                <b>{formatRupee(split.savings)} more</b>
              </li>
            )}
          </ul>
        </div>

        <div className="opt-panel opt-slider">
          <div className="slider-top">
            <h3>Orders per month</h3>
            <span className="slider-value">{ordersPerMonth}</span>
          </div>
          <input
            type="range"
            min={1}
            max={40}
            step={1}
            value={ordersPerMonth}
            onChange={(event) => onOrdersChange(Number(event.target.value))}
            style={{ ["--fill" as string]: `${percent}%` }}
            aria-label="Orders per month"
          />
          <div className="slider-scale">
            <span>1</span>
            <span>20</span>
            <span>40</span>
          </div>
          <div className="stepper">
            <button type="button" onClick={() => onOrdersChange(Math.max(1, ordersPerMonth - 1))} aria-label="Fewer orders">
              −
            </button>
            <span>{ordersPerMonth} orders</span>
            <button type="button" onClick={() => onOrdersChange(Math.min(40, ordersPerMonth + 1))} aria-label="More orders">
              +
            </button>
          </div>
          <p className="opt-note">
            {mode === "split"
              ? `Group order: the dish goes to ${labelOf(cheapestRow.platform)} and the side to ${labelOf(split.splitPlatform)}, where the fee stack is lowest.`
              : "Switch to Split Cart to route a group order (dish + ₹99 side) to each platform's cheapest fee stack."}
          </p>
        </div>

        <div className="opt-panel opt-total">
          <span className="eyebrow">CraveCheck saves you</span>
          <strong className="big-saving">{formatRupee(monthly)}</strong>
          <span className="per-month">per month · {formatRupee(yearly)} per year</span>
          <div className="opt-chips">
            <span>{formatRupee(perOrder + splitExtra)} per order</span>
            <span>{mode === "split" ? "Split cart on" : "Single cart"}</span>
          </div>
          <a className="cta" href={orderUrl} target="_blank" rel="noreferrer">
            Order Best Deal <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
