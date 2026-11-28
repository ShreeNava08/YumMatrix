import { PLATFORM_META } from "../types";
import type { PlatformId, PriceBreakdown } from "../types";
import { formatRupee } from "../lib/pricing";

const labelOf = (id: PlatformId) =>
  PLATFORM_META.find((meta) => meta.id === id)?.label ?? id;

interface KpiStripProps {
  rows: PriceBreakdown[];
  cheapestRow: PriceBreakdown;
  fastestRow: PriceBreakdown;
  location: string;
}

export function KpiStrip({ rows, cheapestRow, fastestRow, location }: KpiStripProps) {
  const worst = rows.reduce((a, b) => (a.total > b.total ? a : b));
  const saving = worst.total - cheapestRow.total;
  const surgeRow = rows.find((row) => row.surge > 0);

  const inflated = rows
    .filter((row) => row.markupPct >= 5)
    .sort((a, b) => b.markupPct - a.markupPct);
  const topMarkup = inflated[0]?.markupPct ?? 0;
  const inflatedNames = inflated
    .filter((row) => row.markupPct === topMarkup)
    .map((row) => labelOf(row.platform))
    .join(" & ");

  const advisor = surgeRow
    ? `${surgeRow.surgeLabel ?? "Surge active"} on ${labelOf(surgeRow.platform)} (+${formatRupee(
        surgeRow.surge,
      )}) — ${labelOf(cheapestRow.platform)} is ${formatRupee(saving)} cheaper right now.`
    : `No surge detected — ${labelOf(cheapestRow.platform)} is ${formatRupee(
        saving,
      )} cheaper than ${labelOf(worst.platform)}.`;

  return (
    <section className="summary" aria-label="Executive summary">
      <div className="summary-head">
        <div>
          <span className="eyebrow">Executive summary</span>
          <h2>Order from {labelOf(cheapestRow.platform)} today.</h2>
        </div>
        <p className="summary-line">
          <span className="pulse-dot" /> {advisor}
        </p>
      </div>

      <div className="kpi-grid">
        <article className="kpi kpi-deal">
          <span className="kpi-icon" aria-hidden="true">
            🏆
          </span>
          <div className="kpi-body">
            <span className="kpi-label">Best overall deal</span>
            <strong className="kpi-value">{labelOf(cheapestRow.platform)}</strong>
            <span className="kpi-sub">
              You save <b>{formatRupee(saving)}</b> vs {labelOf(worst.platform)}
            </span>
          </div>
          <span className="kpi-badge emerald">WINNER</span>
        </article>

        <article className="kpi kpi-fast">
          <span className="kpi-icon" aria-hidden="true">
            ⚡
          </span>
          <div className="kpi-body">
            <span className="kpi-label">Fastest delivery</span>
            <strong className="kpi-value">
              {fastestRow.etaMinutes} <small>min</small>
            </strong>
            <span className="kpi-sub">
              {labelOf(fastestRow.platform)} ·{" "}
              <span className={`load ${fastestRow.load === "Peak Rush" ? "rush" : fastestRow.load === "Moderate" ? "moderate" : "low"}`}>
                {fastestRow.load}
              </span>
            </span>
          </div>
          <span className="kpi-badge orange">LIVE ETA</span>
        </article>

        <article className={`kpi ${topMarkup > 0 ? "kpi-alert" : ""}`}>
          <span className="kpi-icon" aria-hidden="true">
            🛡️
          </span>
          <div className="kpi-body">
            <span className="kpi-label">Fake discount alert</span>
            <strong className="kpi-value">
              {topMarkup > 0 ? `${inflatedNames} +${topMarkup}%` : "No markup today"}
            </strong>
            <span className="kpi-sub">
              {topMarkup > 0
                ? "Menu prices inflated above the true dine-in price"
                : "Every platform is pricing at dine-in level"}
            </span>
          </div>
          <span className={`kpi-badge ${topMarkup > 0 ? "coral" : "emerald"}`}>
            {topMarkup > 0 ? "MENU MARKUP" : "CLEAN"}
          </span>
        </article>
      </div>

      <p className="summary-location">
        Live for <b>{location}</b> · {rows.length} platforms compared · fees include GST
      </p>
    </section>
  );
}
