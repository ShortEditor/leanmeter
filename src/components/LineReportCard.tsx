import { formatPercent, formatUsd } from "@/lib/format";
import { TIER_NAMES } from "@/lib/tiers/types";
import type { LineReport } from "@/lib/cost/report";

export function LineReportCard({ result }: { result: LineReport }) {
  const { line, currentModel, recommendedModel, steps } = result;
  const reason = result.alreadyOptimal
    ? `${currentModel.name} is already the cheapest model that clears this line's quality bar, so the saving comes from the levers below.`
    : `Move from ${currentModel.name} to ${recommendedModel.name}: same quality tier for this task, ${formatPercent(
        result.baselineMonthlyCost > 0 ? result.monthlySavings / result.baselineMonthlyCost : 0,
      )} cheaper per month.`;

  return (
    <li className="rounded-xl border border-line bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-base font-semibold text-ink">{line.label || "Untitled line"}</h3>
        <p className="text-sm text-muted">
          {formatUsd(result.baselineMonthlyCost)} → {formatUsd(result.optimisedMonthlyCost)} per month
        </p>
      </div>

      <p className="mt-2 text-sm leading-relaxed text-ink">{reason}</p>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-xs uppercase tracking-wide text-muted">Today</dt>
          <dd className="tabular-nums">{formatUsd(result.baselineMonthlyCost)}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-muted">Optimised</dt>
          <dd className="tabular-nums">{formatUsd(result.optimisedMonthlyCost)}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-muted">Saved per month</dt>
          <dd className="tabular-nums text-accent">{formatUsd(result.monthlySavings)}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-muted">Saved per year</dt>
          <dd className="tabular-nums text-accent">{formatUsd(result.annualSavings)}</dd>
        </div>
      </dl>

      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-medium text-accent">The three models worth comparing</summary>
        <table className="mt-3 w-full border-collapse text-sm">
          <caption className="sr-only">Model options for {line.label || "this line"}</caption>
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-muted">
              <th scope="col" className="pb-2 font-medium">Model</th>
              <th scope="col" className="pb-2 font-medium">Quality</th>
              <th scope="col" className="pb-2 text-right font-medium">Per month</th>
              <th scope="col" className="hidden pb-2 pl-4 font-medium sm:table-cell">Trade-off</th>
            </tr>
          </thead>
          <tbody>
            {result.options.map((option) => (
              <tr key={option.model.id} className="border-t border-line align-top">
                <th scope="row" className="py-2 text-left font-normal">
                  {option.model.name}
                  {option.model.id === currentModel.id ? <span className="text-muted"> (current)</span> : null}
                </th>
                <td className="py-2 text-muted">{TIER_NAMES[option.tier]}</td>
                <td className="py-2 text-right tabular-nums">{formatUsd(option.monthlyCost)}</td>
                <td className="hidden py-2 pl-4 text-muted sm:table-cell">
                  {option.model.id === result.recommendedModel.id ? "Recommended." : `${formatUsd(option.monthlyCost - result.options[0]!.monthlyCost)} more per month.`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>

      <ul className="mt-4 space-y-1 text-sm text-muted">
        {steps.map((step) => (
          <li key={step.lever} className="flex flex-wrap justify-between gap-2 border-t border-line pt-1">
            <span>{step.note}</span>
            <span className="tabular-nums">{step.monthlySavings > 0 ? formatUsd(step.monthlySavings) : "no saving"}</span>
          </li>
        ))}
      </ul>
    </li>
  );
}
