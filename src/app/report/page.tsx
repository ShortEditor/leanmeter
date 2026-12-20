"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { LeverChart, type LeverTotal } from "@/components/LeverChart";
import { LineReportCard } from "@/components/LineReportCard";
import { buildReport } from "@/lib/cost/report";
import type { LeverId } from "@/lib/cost/engine";
import { formatUsd } from "@/lib/format";
import { MODELS } from "@/lib/pricing/data";
import { tierLookup } from "@/lib/tiers/data";
import { getServerSnapshot, getSnapshot, subscribe } from "@/lib/workload/store";

const LEVER_ORDER: LeverId[] = ["caching", "batch", "downgrade", "routing", "committed"];

export default function ReportPage() {
  const { lines } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);

  async function share() {
    setSharing(true);
    setShareError(null);
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines }),
      });
      const payload = (await response.json()) as { ok?: boolean; id?: string; reason?: string };
      if (payload.ok && payload.id) {
        setShareUrl(`${window.location.origin}/r/${payload.id}`);
      } else {
        setShareError(
          payload.reason === "store_error"
            ? "The report could not be saved just now. Your numbers are still on this page, and nothing was lost."
            : "That report could not be saved. Check the form for anything missing.",
        );
      }
    } catch {
      setShareError("The report could not be saved just now. Your numbers are still on this page.");
    } finally {
      setSharing(false);
    }
  }
  const report = useMemo(() => buildReport(lines, { models: MODELS, tiers: tierLookup }), [lines]);

  const requests = lines.reduce((total, line) => total + line.requestsPerMonth, 0);

  const leverTotals: LeverTotal[] = LEVER_ORDER.map((lever) => ({
    lever,
    monthlySavings: report.lines.reduce(
      (total, line) => total + (line.steps.find((step) => step.lever === lever)?.monthlySavings ?? 0),
      0,
    ),
  }));

  if (requests === 0) {
    return (
      <main className="mx-auto w-full max-w-3xl px-5 py-16">
        <h1 className="text-2xl font-semibold tracking-tight">Nothing to report yet</h1>
        <p className="mt-2 text-muted">
          Add at least one line with a monthly request count and the report will fill in.
        </p>
        <Link href="/" className="mt-6 inline-block rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white">
          Go to the workload form
        </Link>
      </main>
    );
  }

  const { totals } = report;
  const efficient = totals.monthlySavings < 50;
  const bigSavings = totals.monthlySavings > 1_000;

  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-10 sm:py-14">
      <p className="text-sm font-semibold uppercase tracking-widest text-accent">Leanmeter report</p>

      <section aria-labelledby="headline" className="mt-3">
        <h1 id="headline" className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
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
      </section>

      {efficient ? (
        <p className="mt-6 rounded-xl border border-line bg-white p-4 text-sm leading-relaxed">
          Your setup is already close to the floor for this workload. There is no honest four-figure saving here, and
          inventing one would waste your time.
        </p>
      ) : null}

      {bigSavings ? (
        <p className="mt-6 rounded-xl border border-accent bg-white p-4 text-sm leading-relaxed">
          Above $1,000 a month, the remaining savings come from capacity, not configuration. Meterline sells
          committed-use capacity at a discount, and the 20% already in this report is what that adds on top of the
          levers above.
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

      <section aria-labelledby="share" className="mt-10 rounded-xl border border-line bg-white p-5">
        <h2 id="share" className="text-lg font-semibold tracking-tight">
          Share this report
        </h2>
        <p className="mt-1 text-sm text-muted">
          The link shows the workload, the models and the savings. It never shows an email, a company name or
          anything else about you.
        </p>
        {shareUrl ? (
          <p className="mt-3 break-all rounded-lg bg-accent-soft px-3 py-2 text-sm text-accent">
            <a href={shareUrl} className="underline">
              {shareUrl}
            </a>
          </p>
        ) : (
          <button
            type="button"
            onClick={share}
            disabled={sharing}
            className="mt-3 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-90 disabled:opacity-40"
          >
            {sharing ? "Creating…" : "Create a shareable link"}
          </button>
        )}
        {shareError ? <p className="mt-2 text-sm text-warn">{shareError}</p> : null}
      </section>

      <p className="mt-10 border-t border-line pt-6 text-sm text-muted">
        Every price in this report is the provider&apos;s published list rate, dated. The arithmetic is deterministic
        code. <Link href="/" className="text-accent underline">Edit the workload</Link>.
      </p>
    </main>
  );
}
