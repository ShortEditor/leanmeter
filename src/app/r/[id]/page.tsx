import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { LeverChart, type LeverTotal } from "@/components/LeverChart";
import { LeadCapture } from "@/components/LeadCapture";
import { LineReportCard } from "@/components/LineReportCard";
import { formatUsd } from "@/lib/format";
import { buildReport } from "@/lib/cost/report";
import type { LeverId } from "@/lib/cost/engine";
import { MODELS } from "@/lib/pricing/data";
import { decodeWorkload } from "@/lib/reports/encode";
import { createReportStore, isReportId } from "@/lib/reports/store";
import { tierLookup } from "@/lib/tiers/data";

export const dynamic = "force-dynamic";

const LEVER_ORDER: LeverId[] = ["caching", "batch", "downgrade", "routing", "committed"];

/**
 * The public report.
 *
 * It shows the workload, the models and the savings, and nothing about the
 * person who made it: no email, no company, no account. That is the deal that
 * makes the link worth sharing.
 *
 * The link carries the workload itself, so the numbers are recomputed here on
 * every request rather than trusted from the URL. A shared report cannot show a
 * saving the engine did not produce, and it cannot break because a database
 * went away.
 */
export default async function PublicReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  // Two ways in: a workload encoded in the link, which needs nothing but the
  // link, and a stored report, which needs the database. The encoded form is
  // tried first because it cannot fail.
  const encodedLines = decodeWorkload(id);
  const stored = encodedLines ? null : isReportId(id) ? await createReportStore().get(id) : null;

  const workload = encodedLines ?? stored?.workload;
  if (!workload) notFound();

  // Totals are always recomputed here, never read from the link or the row.
  const report = buildReport(workload, { models: MODELS, tiers: tierLookup });
  const { totals } = report;

  // The link that goes in the email has to be absolute, and it has to be this
  // deployment's own host rather than a hard-coded domain.
  const headerList = await headers();
  const host = headerList.get("host") ?? "leanmeter.vercel.app";
  const proto = headerList.get("x-forwarded-proto") ?? "https";
  const reportUrl = `${proto}://${host}/r/${id}`;

  const requests = workload.reduce((total, line) => total + line.requestsPerMonth, 0);
  const efficient = totals.monthlySavings < 50;
  const bigSavings = totals.monthlySavings > 1_000;

  const leverTotals: LeverTotal[] = LEVER_ORDER.map((lever) => ({
    lever,
    monthlySavings: report.lines.reduce(
      (total, line) => total + (line.steps.find((step) => step.lever === lever)?.monthlySavings ?? 0),
      0,
    ),
  }));

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:py-14">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">Leanmeter report</p>
        <p className="text-xs text-muted">
          {workload.length} {workload.length === 1 ? "line" : "lines"} ·{" "}
          {requests.toLocaleString("en-US")} requests / month
        </p>
      </div>

      <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
        {formatUsd(totals.annualSavings)} a year is on the table.
      </h1>

      <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-white p-4">
          <dt className="text-xs uppercase tracking-wide text-muted">Spend today</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">{formatUsd(totals.currentMonthly)}</dd>
        </div>
        <div className="rounded-xl border border-line bg-white p-4">
          <dt className="text-xs uppercase tracking-wide text-muted">Optimised</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">{formatUsd(totals.optimisedMonthly)}</dd>
        </div>
        <div className="rounded-xl border border-accent bg-accent-soft p-4">
          <dt className="text-xs uppercase tracking-wide text-accent">Saved per month</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums text-accent">{formatUsd(totals.monthlySavings)}</dd>
        </div>
      </dl>

      {efficient ? (
        <p className="mt-6 rounded-xl border border-line bg-white p-4 text-sm leading-relaxed">
          This workload is already close to the floor. There is no honest four-figure saving here, and inventing one
          would waste your time.
        </p>
      ) : null}

      {bigSavings ? (
        <p className="mt-6 rounded-xl border border-accent bg-white p-4 text-sm leading-relaxed">
          Above $1,000 a month the remaining savings come from capacity, not configuration. Meterline sells
          committed-use capacity at a discount, and the 20% below is what that adds on top of the other levers.
        </p>
      ) : null}

      <section aria-labelledby="levers" className="mt-10">
        <h2 id="levers" className="text-lg font-semibold tracking-tight">
          Where the savings come from
        </h2>
        <p className="mt-1 text-sm text-muted">
          Each lever is applied in this order, on what is left after the one before it, so no dollar is counted twice.
        </p>
        <div className="mt-3 rounded-xl border border-line bg-white p-4">
          <LeverChart totals={leverTotals} />
        </div>
      </section>

      <section aria-labelledby="workload" className="mt-10">
        <h2 id="workload" className="text-lg font-semibold tracking-tight">
          The workload
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-muted">
                <th scope="col" className="pb-2 font-medium">Line</th>
                <th scope="col" className="pb-2 font-medium">Model today</th>
                <th scope="col" className="pb-2 text-right font-medium">Requests / month</th>
              </tr>
            </thead>
            <tbody>
              {workload.map((line) => (
                <tr key={line.id} className="border-t border-line">
                  <th scope="row" className="py-2 text-left font-normal">{line.label}</th>
                  <td className="py-2 text-muted">{line.modelId}</td>
                  <td className="py-2 text-right tabular-nums">{line.requestsPerMonth.toLocaleString("en-US")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="lines" className="mt-10">
        <h2 id="lines" className="text-lg font-semibold tracking-tight">
          Line by line
        </h2>
        <ul className="mt-3 space-y-4">
          {report.lines.map((result) => (
            <LineReportCard key={result.line.id} result={result} />
          ))}
        </ul>
      </section>

      <section className="mt-10 rounded-xl border border-accent bg-accent-soft p-5">
        <h2 className="text-lg font-semibold tracking-tight">Run this on your own bill</h2>
        <p className="mt-1 text-sm leading-relaxed text-ink">
          Describe the workload in plain English, or type the numbers in yourself. Six providers, published list
          prices, the same arithmetic that produced this page.
        </p>
        <Link
          href="/"
          className="mt-4 inline-block rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-90"
        >
          Open Leanmeter
        </Link>
      </section>

      <LeadCapture reportUrl={reportUrl} savingsPerMonth={totals.monthlySavings} />

      <p className="mt-10 border-t border-line pt-6 text-sm leading-relaxed text-muted">
        Prices are each provider&apos;s published list rate, dated and sourced in the repository. The arithmetic is
        deterministic code, and this page recomputed it from the workload rather than trusting the link. The link
        carries the workload and nothing about the person who made it.
      </p>
    </main>
  );
}
