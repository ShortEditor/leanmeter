import { formatUsd } from "@/lib/format";
import type { LeverId } from "@/lib/cost/engine";

const LEVER_LABELS: Record<LeverId, string> = {
  caching: "Prompt caching",
  batch: "Batch pricing",
  downgrade: "Cheaper model",
  routing: "Routing",
  committed: "Meterline capacity",
};

export interface LeverTotal {
  lever: LeverId;
  monthlySavings: number;
}

/**
 * Where the savings come from.
 *
 * A table rather than a canvas chart: the numbers are the point, every row is
 * readable by a screen reader, and the bar is decoration on top of a real value.
 */
export function LeverChart({ totals }: { totals: LeverTotal[] }) {
  const positive = totals.filter((total) => total.monthlySavings > 0);
  const max = Math.max(...positive.map((total) => total.monthlySavings), 1);
  const sum = totals.reduce((total, item) => total + item.monthlySavings, 0);

  if (sum <= 0) {
    return (
      <p className="text-sm text-muted">
        No lever has anything to take on this workload yet. That is a real answer, not a missing one.
      </p>
    );
  }

  return (
    <table className="w-full border-collapse text-sm">
      <caption className="sr-only">Monthly savings contributed by each lever</caption>
      <thead>
        <tr className="text-left text-xs uppercase tracking-wide text-muted">
          <th scope="col" className="pb-2 font-medium">
            Lever
          </th>
          <th scope="col" className="pb-2 text-right font-medium">
            Per month
          </th>
          <th scope="col" className="hidden pb-2 pl-4 font-medium sm:table-cell">
            <span className="sr-only">Share of savings</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {totals.map((total) => {
          const share = total.monthlySavings / max;
          return (
            <tr key={total.lever} className="border-t border-line">
              <th scope="row" className="py-2 text-left font-normal text-ink">
                {LEVER_LABELS[total.lever]}
              </th>
              <td className="py-2 text-right tabular-nums text-ink">{formatUsd(total.monthlySavings)}</td>
              <td className="hidden py-2 pl-4 sm:table-cell">
                <span aria-hidden="true" className="block h-2 w-full max-w-48 rounded-full bg-accent-soft">
                  <span
                    className="block h-2 rounded-full bg-accent"
                    style={{ width: `${Math.max(2, Math.round(share * 100))}%` }}
                  />
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
