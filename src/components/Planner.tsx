"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { IntakeBox } from "@/components/IntakeBox";
import { LineCard } from "@/components/LineCard";
import { BASE_CONFIG, monthlyCost } from "@/lib/cost/engine";
import { formatUsd } from "@/lib/format";
import { findModel, toPriceCard } from "@/lib/pricing";
import { MODELS } from "@/lib/pricing/data";
import { toWorkloadLines } from "@/lib/intake/schema";
import {
  createLine,
  getServerSnapshot,
  getSnapshot,
  resetWorkload,
  setLines,
  subscribe,
} from "@/lib/workload/store";
import type { WorkloadLine } from "@/lib/workload/types";

export function Planner() {
  const { lines, saveState } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const totalMonthlyCost = useMemo(() => {
    return lines.reduce((total, line) => {
      const model = findModel(MODELS, line.modelId);
      if (!model) return total;
      return total + monthlyCost(line, toPriceCard(model), BASE_CONFIG);
    }, 0);
  }, [lines]);

  function updateLine(id: string, patch: Partial<WorkloadLine>) {
    setLines(lines.map((line) => (line.id === id ? { ...line, ...patch } : line)));
  }

  function addLine() {
    setLines([...lines, createLine()]);
  }

  function duplicateLine(id: string) {
    const source = lines.find((line) => line.id === id);
    if (!source) return;
    const copy: WorkloadLine = { ...source, id: createLine().id, label: `${source.label} (copy)`.slice(0, 80) };
    setLines([...lines, copy]);
  }

  function removeLine(id: string) {
    if (lines.length <= 1) return;
    setLines(lines.filter((line) => line.id !== id));
  }

  const statusText =
    saveState === "saved"
      ? "Saved on this device"
      : saveState === "unavailable"
        ? "This browser blocked storage, so the form will not survive a reload"
        : "";

  return (
    <section aria-labelledby="workload-heading" className="mt-10">
      <div className="mb-8">
        <IntakeBox onApply={(drafts) => setLines(toWorkloadLines(drafts))} />
      </div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="workload-heading" className="text-xl font-semibold tracking-tight sm:text-2xl">
            Your workload
          </h2>
          <p className="mt-1 text-sm text-muted">One line per thing you send to a model. Add as many as you have.</p>
        </div>
        <p aria-live="polite" className="text-sm text-muted">
          {statusText}
        </p>
      </div>

      <ul className="space-y-4">
        {lines.map((line, index) => {
          const model = findModel(MODELS, line.modelId);
          return (
            <LineCard
              key={line.id}
              line={line}
              index={index}
              canRemove={lines.length > 1}
              baselineMonthlyCost={model ? monthlyCost(line, toPriceCard(model), BASE_CONFIG) : null}
              onChange={(patch) => updateLine(line.id, patch)}
              onRemove={() => removeLine(line.id)}
              onDuplicate={() => duplicateLine(line.id)}
            />
          );
        })}
      </ul>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={addLine}
          className="rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90"
        >
          Add another line
        </button>
        <Link
          href="/report"
          className="rounded-lg border border-accent px-4 py-2.5 text-sm font-semibold text-accent hover:bg-accent-soft"
        >
          See the report
        </Link>
        <button
          type="button"
          onClick={resetWorkload}
          className="rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-ink hover:bg-white"
        >
          Start over
        </button>
      </div>

      <div className="mt-6 rounded-xl border border-line bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">What you spend today</h3>
          <p className="text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">
            {formatUsd(totalMonthlyCost)}
            <span className="ml-1 text-base font-normal text-muted">/ month</span>
          </p>
        </div>
        <p className="mt-2 text-sm text-muted">
          List prices, no discounts. The optimised number, the levers and the annual saving come next.
        </p>
      </div>
    </section>
  );
}
