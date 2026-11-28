import { PLATFORM_META } from "../types";
import type { PlatformId, PriceBreakdown } from "../types";
import { formatRupee } from "../lib/pricing";

const labelOf = (id: PlatformId) =>
  PLATFORM_META.find((meta) => meta.id === id)?.label ?? id;

interface VerdictBannerProps {
  rows: PriceBreakdown[];
  cheapestRow: PriceBreakdown;
  fastestRow: PriceBreakdown;
  membershipTip?: { label: string; saving: number } | null;
}

export function VerdictBanner({
  rows,
  cheapestRow,
  fastestRow,
  membershipTip,
}: VerdictBannerProps) {
  const worst = rows.reduce((a, b) => (a.total > b.total ? a : b));
  const saving = worst.total - cheapestRow.total;
  const surgeRow = rows.find((row) => row.surge > 0);
  const surges = rows.filter((row) => row.surge > 0);
  const totalSurge = surges.reduce((sum, row) => sum + row.surge, 0);

  const advisor = surgeRow
    ? {
        tone: "danger" as const,
        title: `${surgeRow.platform === "zomato" ? "Rain" : "Surge"} surge active on ${labelOf(
          surgeRow.platform,
        )}`,
        line: `+${formatRupee(surgeRow.surge)} added right now. Order ${
          labelOf(cheapestRow.platform)
        } instead to save ${formatRupee(worst.total - cheapestRow.total)}.`,
      }
    : {
        tone: "calm" as const,
        title: "No surge detected",
        line: `${labelOf(cheapestRow.platform)} is ${formatRupee(
          saving,
        )} cheaper than ${labelOf(worst.platform)} — lock the price before the next rush.`,
      };

  return (
    <section className="verdict" aria-label="Smart order verdict">
      <div className="verdict-head">
        <span className="verdict-badge">
          <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
            <path
              d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"
              fill="currentColor"
            />
          </svg>
          Smart Order Verdict
        </span>
        <p className="verdict-sentence">
          Order from <strong>{labelOf(cheapestRow.platform)}</strong> —{" "}
          <strong className="money">{formatRupee(cheapestRow.total)}</strong>,{" "}
          {formatRupee(saving)} less than {labelOf(worst.platform)}, arriving in{" "}
          {cheapestRow.etaMinutes} min.
        </p>
        <span className="verdict-live">
          <span className="pulse" /> Live · recalculated
        </span>
      </div>

      <div className="verdict-tiles">
        <article className="tile tile-cheap">
          <span className="tile-label">Cheapest option</span>
          <div className="tile-main">
            <strong>{labelOf(cheapestRow.platform)}</strong>
            <span className="tile-price">{formatRupee(cheapestRow.total)}</span>
          </div>
          <span className="tile-sub">
            You save {formatRupee(saving)} vs {labelOf(worst.platform)}
            {cheapestRow.markupPct >= 5 ? ` · menu markup +${cheapestRow.markupPct}%` : ""}
          </span>
        </article>

        <article className="tile tile-fast">
          <span className="tile-label">Fastest delivery</span>
          <div className="tile-main">
            <strong>{labelOf(fastestRow.platform)}</strong>
            <span className="tile-price">{fastestRow.etaMinutes} min</span>
          </div>
          <span className="tile-sub">
            {fastestRow.load} · {formatRupee(fastestRow.total)} net payable
          </span>
        </article>

        <article className={`tile tile-advisor ${advisor.tone}`}>
          <span className="tile-label">
            Surge / wait advisor
            {surges.length > 0 && (
              <span className="tile-flag">+{formatRupee(totalSurge)} surge in market</span>
            )}
          </span>
          <div className="tile-main">
            <strong>{advisor.title}</strong>
          </div>
          <span className="tile-sub">{advisor.line}</span>
        </article>

        {membershipTip && (
          <article className="tile tile-tip">
            <span className="tile-label">Membership tip</span>
            <div className="tile-main">
              <strong>{membershipTip.label}</strong>
              <span className="tile-price">{formatRupee(membershipTip.saving)}</span>
            </div>
            <span className="tile-sub">Switch it on in the top bar to shave this off.</span>
          </article>
        )}
      </div>
    </section>
  );
}
