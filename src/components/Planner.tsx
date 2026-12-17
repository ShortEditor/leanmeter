"use client";

import { useEffect, useMemo, useState } from "react";
import { LineCard } from "@/components/LineCard";
import { BASE_CONFIG, monthlyCost } from "@/lib/cost/engine";
import { formatUsd } from "@/lib/format";
import { findModel, toPriceCard } from "@/lib/pricing";
import { DEFAULT_MODEL_ID, MODELS } from "@/lib/pricing/data";
import { clearWorkload, loadWorkload, saveWorkload } from "@/lib/workload/storage";
import type { WorkloadLine } from "@/lib/workload/types";

const SAVE_DEBOUNCE_MS = 300;

type SaveState = "idle" | "saving" | "saved" | "unavailable";

let lineCounter = 1;

function nextLineId(): string {
  lineCounter += 1;
  return `line-${lineCounter}`;
}

function createLine(): WorkloadLine {
  return {
    id: nextLineId(),
    label: "Chat assistant",
    modelId: DEFAULT_MODEL_ID,
    requestsPerMonth: 0,
    avgInputTokens: 0,
    avgOutputTokens: 0,
    taskType: "chat",
    quality: "good-enough",
    cacheablePrefixShare: 0,
    batchableShare: 0,
  };
}

const FIRST_LINE: WorkloadLine = {
  id: "line-1",
  label: "Chat assistant",
  modelId: DEFAULT_MODEL_ID,
  requestsPerMonth: 0,
  avgInputTokens: 0,
  avgOutputTokens: 0,
  taskType: "chat",
  quality: "good-enough",
  cacheablePrefixShare: 0,
  batchableShare: 0,
};

export function Planner() {
  const [lines, setLines] = useState<WorkloadLine[]>([FIRST_LINE]);
  const [hydrated, setHydrated] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");

  // Read stored work after mount, never during render: the server has no
  // localStorage, and reading it during render would break hydration.
  useEffect(() => {
    const stored = loadWorkload(window.localStorage);
    if (stored && stored.lines.length > 0) {
      setLines(stored.lines);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    setSaveState("saving");
    const timer = window.setTimeout(() => {
      const ok = saveWorkload(window.localStorage, { lines });
      setSaveState(ok ? "saved" : "unavailable");
    }, SAVE_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [lines, hydrated]);

  const totalMonthlyCost = useMemo(() => {
    return lines.reduce((total, line) => {
      const model = findModel(MODELS, line.modelId);
      if (!model) return total;
      return total + monthlyCost(line, toPriceCard(model), BASE_CONFIG);
    }, 0);
  }, [lines]);

  function updateLine(id: string, patch: Partial<WorkloadLine>) {
    setLines((current) => current.map((line) => (line.id === id ? { ...line, ...patch } : line)));
  }

  function addLine() {
    setLines((current) => [...current, createLine()]);
  }

  function duplicateLine(id: string) {
    setLines((current) => {
      const source = current.find((line) => line.id === id);
      if (!source) return current;
      const copy: WorkloadLine = { ...source, id: nextLineId(), label: `${source.label} (copy)`.slice(0, 80) };
      return [...current, copy];
    });
  }

  function removeLine(id: string) {
    setLines((current) => (current.length <= 1 ? current : current.filter((line) => line.id !== id)));
  }

  function startOver() {
    clearWorkload(window.localStorage);
    setLines([{ ...FIRST_LINE, id: nextLineId() }]);
  }

  const statusText =
    saveState === "saved"
      ? "Saved on this device"
      : saveState === "saving"
        ? "Saving…"
        : saveState === "unavailable"
          ? "This browser blocked storage, so the form will not survive a reload"
          : "";

  return (
    <section aria-labelledby="workload-heading" className="mt-10">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="workload-heading" className="text-xl font-semibold tracking-tight sm:text-2xl">
            Your workload
          </h2>
          <p className="mt-1 text-sm text-muted">
            One line per thing you send to a model. Add as many as you have.
          </p>
        </div>
        <p aria-live="polite" className="text-sm text-muted">
          {statusText}
        </p>
      </div>

      <ul className="space-y-4">
        {lines.map((line, index) => (
          <LineCard
            key={line.id}
            line={line}
            index={index}
            canRemove={lines.length > 1}
            baselineMonthlyCost={
              findModel(MODELS, line.modelId)
                ? monthlyCost(line, toPriceCard(findModel(MODELS, line.modelId)!), BASE_CONFIG)
                : null
            }
            onChange={(patch) => updateLine(line.id, patch)}
            onRemove={() => removeLine(line.id)}
            onDuplicate={() => duplicateLine(line.id)}
          />
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={addLine}
          className="rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90"
        >
          Add another line
        </button>
        <button
          type="button"
          onClick={startOver}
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
