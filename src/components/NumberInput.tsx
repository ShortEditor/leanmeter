"use client";

interface NumberInputProps {
  id: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  describedBy?: string;
  suffix?: string;
}

/**
 * A numeric field that treats an empty box as 0 instead of NaN.
 *
 * Type "number" keeps mobile keyboards numeric and keeps the browser's own
 * validation working, which is why this is not a text input with parsing.
 */
export function NumberInput({
  id,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  describedBy,
  suffix,
}: NumberInputProps) {
  return (
    <div className="relative">
      <input
        id={id}
        type="number"
        inputMode="numeric"
        className="w-full rounded-lg border border-line bg-white px-3 py-2 text-base text-ink tabular-nums shadow-sm focus:border-accent focus:ring-1 focus:ring-accent"
        value={Number.isFinite(value) ? value : 0}
        min={min}
        max={max}
        step={step}
        aria-describedby={describedBy}
        onChange={(event) => {
          const next = Number.parseFloat(event.target.value);
          onChange(Number.isFinite(next) ? next : 0);
        }}
      />
      {suffix ? (
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted">
          {suffix}
        </span>
      ) : null}
    </div>
  );
}
