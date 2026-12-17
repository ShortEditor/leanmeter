"use client";

import { Field } from "@/components/Field";
import { NumberInput } from "@/components/NumberInput";
import { formatUsd } from "@/lib/format";
import { MODELS, PROVIDERS } from "@/lib/pricing/data";
import { TIER_LABELS } from "@/lib/pricing/types";
import {
  QUALITY_LABELS,
  QUALITY_REQUIREMENTS,
  TASK_TYPE_LABELS,
  TASK_TYPES,
  type QualityRequirement,
  type TaskType,
  type WorkloadLine,
} from "@/lib/workload/types";

const MODELS_BY_PROVIDER = PROVIDERS.map((provider) => ({
  provider,
  models: MODELS.filter((model) => model.providerId === provider.id),
}));

interface LineCardProps {
  line: WorkloadLine;
  index: number;
  canRemove: boolean;
  baselineMonthlyCost: number | null;
  onChange: (patch: Partial<WorkloadLine>) => void;
  onRemove: () => void;
  onDuplicate: () => void;
}

export function LineCard({
  line,
  index,
  canRemove,
  baselineMonthlyCost,
  onChange,
  onRemove,
  onDuplicate,
}: LineCardProps) {
  const fieldId = (name: string) => `line-${line.id}-${name}`;
  const number = index + 1;

  return (
    <li className="rounded-xl border border-line bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <label htmlFor={fieldId("label")} className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted">
            Line {number}
          </label>
          <input
            id={fieldId("label")}
            type="text"
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-base font-medium text-ink shadow-sm focus:border-accent focus:ring-1 focus:ring-accent"
            value={line.label}
            maxLength={80}
            placeholder="e.g. Support chat assistant"
            onChange={(event) => onChange({ label: event.target.value })}
          />
        </div>
        <div className="flex items-center gap-2">
          {baselineMonthlyCost !== null ? (
            <p className="whitespace-nowrap rounded-lg bg-accent-soft px-3 py-2 text-sm font-medium text-accent tabular-nums">
              {formatUsd(baselineMonthlyCost)}
              <span className="text-muted"> /mo</span>
            </p>
          ) : null}
          <button
            type="button"
            onClick={onDuplicate}
            className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink hover:bg-paper"
          >
            Duplicate
          </button>
          <button
            type="button"
            onClick={onRemove}
            disabled={!canRemove}
            className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
          >
            Remove
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={fieldId("model")} label="Provider and model" hint="Prices for every model here come from the provider's own pricing page.">
          <select
            id={fieldId("model")}
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-base text-ink shadow-sm focus:border-accent focus:ring-1 focus:ring-accent"
            value={line.modelId}
            onChange={(event) => onChange({ modelId: event.target.value })}
          >
            {MODELS_BY_PROVIDER.map(({ provider, models }) => (
              <optgroup key={provider.id} label={provider.name}>
                {models.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.name} — {TIER_LABELS[model.tier]}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>

        <Field id={fieldId("task")} label="What the requests do">
          <select
            id={fieldId("task")}
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-base text-ink shadow-sm focus:border-accent focus:ring-1 focus:ring-accent"
            value={line.taskType}
            onChange={(event) => onChange({ taskType: event.target.value as TaskType })}
          >
            {TASK_TYPES.map((taskType) => (
              <option key={taskType} value={taskType}>
                {TASK_TYPE_LABELS[taskType]}
              </option>
            ))}
          </select>
        </Field>

        <Field id={fieldId("requests")} label="Requests per month" hint="Rough is fine. One number, your best estimate.">
          <NumberInput
            id={fieldId("requests")}
            value={line.requestsPerMonth}
            min={0}
            max={500_000_000}
            describedBy={`${fieldId("requests")}-hint`}
            onChange={(value) => onChange({ requestsPerMonth: Math.round(value) })}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field id={fieldId("input")} label="Input tokens" hint="Per request.">
            <NumberInput
              id={fieldId("input")}
              value={line.avgInputTokens}
              min={0}
              max={2_000_000}
              describedBy={`${fieldId("input")}-hint`}
              onChange={(value) => onChange({ avgInputTokens: Math.round(value) })}
            />
          </Field>
          <Field id={fieldId("output")} label="Output tokens" hint="Per request.">
            <NumberInput
              id={fieldId("output")}
              value={line.avgOutputTokens}
              min={0}
              max={2_000_000}
              describedBy={`${fieldId("output")}-hint`}
              onChange={(value) => onChange({ avgOutputTokens: Math.round(value) })}
            />
          </Field>
        </div>

        <fieldset className="sm:col-span-2">
          <legend className="mb-1.5 block text-sm font-medium text-ink">How good does this have to be?</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {QUALITY_REQUIREMENTS.map((quality) => {
              const id = fieldId(`quality-${quality}`);
              const checked = line.quality === quality;
              return (
                <div key={quality}>
                  <input
                    type="radio"
                    id={id}
                    name={fieldId("quality")}
                    value={quality}
                    checked={checked}
                    className="peer sr-only"
                    onChange={() => onChange({ quality: quality as QualityRequirement })}
                  />
                  <label
                    htmlFor={id}
                    className="block cursor-pointer rounded-lg border border-line px-3 py-2 text-center text-sm font-medium text-ink peer-checked:border-accent peer-checked:bg-accent-soft peer-checked:text-accent peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-accent"
                  >
                    {QUALITY_LABELS[quality]}
                  </label>
                </div>
              );
            })}
          </div>
        </fieldset>

        <Field
          id={fieldId("prefix")}
          label="Repeated prefix"
          hint="Share of the input that is the same every call: system prompt, instructions, shared context."
        >
          <NumberInput
            id={fieldId("prefix")}
            value={Math.round(line.cacheablePrefixShare * 100)}
            min={0}
            max={100}
            suffix="%"
            describedBy={`${fieldId("prefix")}-hint`}
            onChange={(value) => onChange({ cacheablePrefixShare: clampPercent(value) })}
          />
        </Field>

        <Field
          id={fieldId("batch")}
          label="Can wait for batch"
          hint="Share of requests that would still be useful up to 24 hours later."
        >
          <NumberInput
            id={fieldId("batch")}
            value={Math.round(line.batchableShare * 100)}
            min={0}
            max={100}
            suffix="%"
            describedBy={`${fieldId("batch")}-hint`}
            onChange={(value) => onChange({ batchableShare: clampPercent(value) })}
          />
        </Field>
      </div>
    </li>
  );
}

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value))) / 100;
}
