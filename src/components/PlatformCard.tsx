import type { PlatformMeta, PlatformOffer, PriceBreakdown } from "../types";
import { formatRupee } from "../lib/pricing";
import { useAnimatedNumber } from "../lib/flip";

interface PlatformCardProps {
  meta: PlatformMeta;
  offer: PlatformOffer;
  row: PriceBreakdown;
  rank: number;
  isCheapest: boolean;
  isFastest: boolean;
  isBestValue: boolean;
  worstTotal: number;
}

export function PlatformCard({
  meta,
  offer,
  row,
  rank,
  isCheapest,
  isFastest,
  isBestValue,
  worstTotal,
}: PlatformCardProps) {
  const total = useAnimatedNumber(row.total);
  const markup = row.markupPct;
  const inflated = markup >= 5;
  const savings = worstTotal - row.total;
  const isBest = isCheapest || isBestValue;

  return (
    <article
      className={`card ${isBest ? "card-best" : ""}`}
      data-flip-id={meta.id}
      style={{ ["--tint" as string]: meta.tint }}
      aria-label={`${meta.label} offer`}
    >
      <header className="card-head">
        <div className="card-identity">
          <span className="card-glyph">{meta.glyph}</span>
          <div>
            <h3>{meta.label}</h3>
            <p>{offer.restaurant}</p>
          </div>
        </div>
        <span className="rank">#{rank}</span>
      </header>

      <div className="card-flags">
        {isCheapest && <span className="flag flag-emerald">Cheapest</span>}
        {isFastest && <span className="flag flag-orange">Fastest</span>}
        {isBestValue && !isCheapest && <span className="flag flag-violet">Best value</span>}
        {inflated && (
          <span className="flag flag-red" title="Aggregator menu is priced above the counter">
            Menu Markup +{markup}%
          </span>
        )}
      </div>

      <div className="card-price">
        <div>
          <span className="price-label">Net payable</span>
          <strong className="price-value">{formatRupee(total)}</strong>
          <span className="price-was">
            {row.total < row.menuPrice ? (
              <>
                <s>{formatRupee(row.menuPrice)}</s> menu base
              </>
            ) : (
              <>menu base {formatRupee(row.menuPrice)}</>
            )}
          </span>
        </div>
        <div className="price-save">
          {savings > 0 ? (
            <>
              <span>Save</span>
              <strong>{formatRupee(savings)}</strong>
            </>
          ) : (
            <span className="price-costliest">Most expensive</span>
          )}
        </div>
      </div>

      <div className="dinein">
        <div className="dinein-row">
          <span>
            Menu <b>{formatRupee(row.menuPrice)}</b>
          </span>
          <span className="arrow">→</span>
          <span>
            True dine-in <b>{formatRupee(row.dineInPrice)}</b>
          </span>
        </div>
        <div className="markup-bar" aria-hidden="true">
          <span
            className={`markup-fill ${inflated ? "hot" : "cool"}`}
            style={{ width: `${Math.min(100, Math.max(6, markup * 3))}%` }}
          />
        </div>
      </div>

      <ul className="fees">
        <li>
          <span>Base price</span>
          <b>{formatRupee(row.menuPrice)}</b>
        </li>
        <li className="good">
          <span>
            Coupon <code>{offer.coupon.code}</code>
          </span>
          <b>{row.couponDiscount > 0 ? `−${formatRupee(row.couponDiscount)}` : "—"}</b>
        </li>
        <li className="good">
          <span>
            Membership
            {row.membershipApplied && (
              <em className="mini">{offer.membership?.key === "swiggyOne" ? "One" : offer.membership?.key === "zomatoGold" ? "Gold" : "Cheesy"}</em>
            )}
          </span>
          <b>
            {row.membershipDiscount > 0
              ? `−${formatRupee(row.membershipDiscount)}`
              : offer.membership
                ? "—"
                : "N/A"}
          </b>
        </li>
        <li>
          <span>Delivery fee</span>
          <b>
            {row.freeDeliveryApplied ? (
              <>
                <s>{formatRupee(Math.round(offer.deliveryFee))}</s>{" "}
                <span className="free">FREE</span>
              </>
            ) : (
              formatRupee(row.deliveryFee)
            )}
          </b>
        </li>
        <li>
          <span>Packaging</span>
          <b>{formatRupee(row.packagingFee)}</b>
        </li>
        <li>
          <span>Platform fee</span>
          <b>{row.platformFee === 0 ? "₹0" : formatRupee(row.platformFee)}</b>
        </li>
        <li>
          <span>GST ({offer.gstRate}%)</span>
          <b>{formatRupee(row.gst)}</b>
        </li>
        {row.surge > 0 && (
          <li className="bad">
            <span>{offer.surge?.label}</span>
            <b>+{formatRupee(row.surge)}</b>
          </li>
        )}
      </ul>

      <div className="eta-block">
        <div className="eta-main">
          <span className="eta-dot" />
          <strong>{row.etaMinutes} min</strong>
          <span className="eta-label">live ETA</span>
        </div>
        <span className={`load ${row.load === "Peak Rush" ? "rush" : row.load === "Moderate" ? "moderate" : "low"}`}>
          {row.load}
        </span>
      </div>

      <div className="quality">
        <span className="star">{offer.rating.toFixed(1)}★</span>
        <span>{offer.portion} Portion</span>
        <span>{offer.packaging}</span>
      </div>

      <a className={`order-btn ${isBest ? "primary" : ""}`} href={offer.url} target="_blank" rel="noreferrer">
        Order Best Deal <span aria-hidden="true">→</span>
      </a>
    </article>
  );
}
