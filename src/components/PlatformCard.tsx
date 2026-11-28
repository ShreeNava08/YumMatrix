import type { PlatformMeta, PlatformOffer, PriceBreakdown } from "../types";
import { formatRupee } from "../lib/pricing";
import { useAnimatedNumber } from "../lib/flip";
import { copyText } from "../lib/clipboard";

interface PlatformCardProps {
  meta: PlatformMeta;
  offer: PlatformOffer;
  row: PriceBreakdown;
  rank: number;
  isCheapest: boolean;
  isFastest: boolean;
  isBestValue: boolean;
  worstTotal: number;
  valuePct: number;
  shareText?: string;
  onOrder: () => void;
  onCopied: () => void;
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
  valuePct,
  shareText,
  onOrder,
  onCopied,
}: PlatformCardProps) {
  const total = useAnimatedNumber(row.total);
  const markup = row.markupPct;
  const inflated = markup >= 5;
  const savings = worstTotal - row.total;
  const isBest = isCheapest || isBestValue;

  const handleShare = async () => {
    if (!shareText) return;
    const ok = await copyText(shareText);
    if (ok) onCopied();
  };

  return (
    <article
      className={`card ${isCheapest ? "card-best" : ""}`}
      data-flip-id={meta.id}
      style={{ ["--tint" as string]: meta.tint }}
      aria-label={`${meta.label} offer`}
    >
      <span className="card-accent" aria-hidden="true" />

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
        {isCheapest && <span className="flag flag-emerald">🏆 Best deal</span>}
        {isFastest && <span className="flag flag-orange">⚡ Fastest</span>}
        {isBestValue && !isCheapest && <span className="flag flag-violet">Best value</span>}
        {inflated && <span className="flag flag-coral">Menu Markup +{markup}%</span>}
      </div>

      <div className="card-price">
        <span className="price-label">Final payable</span>
        <strong className="price-value">{formatRupee(total)}</strong>
        <span className="price-save">
          {savings > 0 ? (
            <>
              Save <b>{formatRupee(savings)}</b> vs priciest platform
            </>
          ) : (
            <span className="price-costliest">Most expensive today</span>
          )}
        </span>
      </div>

      <div className="dinein">
        <div className="dinein-row">
          <span>
            Menu <b>{formatRupee(row.menuPrice)}</b>
          </span>
          <span className="dinein-tag">Dine-in {formatRupee(row.dineInPrice)}</span>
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
        {row.membershipDiscount > 0 && (
          <li className="good">
            <span>Membership</span>
            <b>−{formatRupee(row.membershipDiscount)}</b>
          </li>
        )}
        <li>
          <span>Delivery</span>
          <b>
            {row.freeDeliveryApplied ? (
              <>
                <s>{formatRupee(Math.round(offer.deliveryFee))}</s> <span className="free">FREE</span>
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
          <b>{formatRupee(row.platformFee)}</b>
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
        <li className="total">
          <span>Net payable</span>
          <b>{formatRupee(row.total)}</b>
        </li>
      </ul>

      <div className="value-score">
        <div className="value-head">
          <span>Value score</span>
          <b>{valuePct}/100</b>
        </div>
        <div className="value-track">
          <span className="value-fill" style={{ width: `${valuePct}%` }} />
        </div>
      </div>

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

      {shareText && (
        <button type="button" className="share-btn" onClick={handleShare}>
          <span aria-hidden="true">📲</span> Copy Deal to Share
        </button>
      )}

      <a
        className={`order-btn ${isBest ? "primary" : ""}`}
        href={offer.url}
        target="_blank"
        rel="noreferrer"
        onClick={onOrder}
      >
        Order Best Deal <span aria-hidden="true">→</span>
      </a>
    </article>
  );
}
