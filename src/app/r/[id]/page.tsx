import Link from "next/link";
import { notFound } from "next/navigation";
import { formatUsd } from "@/lib/format";
import { buildReport } from "@/lib/cost/report";
import { MODELS } from "@/lib/pricing/data";
import { decodeWorkload } from "@/lib/reports/encode";
import { createReportStore, isReportId } from "@/lib/reports/store";
import { tierLookup } from "@/lib/tiers/data";

export const dynamic = "force-dynamic";

/**
 * The public report.
 *
 * It shows the workload, the models and the savings, and nothing about the
 * person who made it: no email, no company, no account. That is the deal that
 * makes the link worth sharing.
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
  const totals = buildReport(workload, { models: MODELS, tiers: tierLookup }).totals;

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:py-14">
      <p className="text-sm font-semibold uppercase tracking-widest text-accent">Leanmeter report</p>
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

      <section aria-labelledby="workload" className="mt-10">
        <h2 id="workload" className="text-lg font-semibold tracking-tight">
          The workload
        </h2>
        <table className="mt-3 w-full border-collapse text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-muted">
              <th scope="col" className="pb-2 font-medium">Line</th>
              <th scope="col" className="pb-2 font-medium">Model</th>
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
      </section>

      <p className="mt-10 border-t border-line pt-6 text-sm text-muted">
        Prices are each provider&apos;s published list rate, dated in the repository. The arithmetic is deterministic
        code. <Link href="/" className="text-accent underline">Run your own</Link>.
      </p>
    </main>
  );
}
