"use client";

import { useState } from "react";
import { formatNumber } from "@/lib/format";
import { toWorkloadLines } from "@/lib/intake/schema";
import type { IntakeDraft, IntakeResult } from "@/lib/intake/types";
import { TASK_TYPE_LABELS } from "@/lib/workload/types";

const MAX_CHARS = 1_200;

interface IntakeBoxProps {
  onApply: (drafts: IntakeDraft[]) => void;
}

/**
 * The plain-English box.
 *
 * The result is never applied automatically: the visitor sees every field that
 * was inferred, marked as such, and presses a button. A reading that fails says
 * why in one sentence and leaves the manual form in front of them.
 */
export function IntakeBox({ onApply }: IntakeBoxProps) {
  const [text, setText] = useState("");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<IntakeResult | null>(null);

  async function read() {
    setPending(true);
    setResult(null);
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const payload = (await response.json()) as IntakeResult;
      setResult(payload);
    } catch {
      setResult({
        ok: false,
        reason: "provider_error",
        message: "The plain-English reader could not be reached. The manual form below is the same tool without it.",
      });
    } finally {
      setPending(false);
    }
  }

  const drafts = result?.ok ? result.drafts : [];

  return (
    <section aria-labelledby="intake-heading" className="rounded-xl border border-line bg-white p-5 shadow-sm">
      <h2 id="intake-heading" className="text-lg font-semibold tracking-tight">
        Describe it in your own words
      </h2>
      <p className="mt-1 text-sm text-muted">
        One or two sentences is enough. You will see what was understood, and can change any of it before it counts.
      </p>

      <label htmlFor="intake-text" className="sr-only">
        Your workload description
      </label>
      <textarea
        id="intake-text"
        className="mt-3 w-full rounded-lg border border-line bg-white px-3 py-2 text-base text-ink shadow-sm focus:border-accent focus:ring-1 focus:ring-accent"
        rows={3}
        maxLength={MAX_CHARS}
        value={text}
        placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."
        onChange={(event) => setText(event.target.value)}
        aria-describedby="intake-help"
      />
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
        <p id="intake-help" className="text-xs text-muted">
          {formatNumber(text.length)} of {formatNumber(MAX_CHARS)} characters
        </p>
        <button
          type="button"
          onClick={read}
          disabled={pending || text.trim().length === 0}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {pending ? "Reading…" : "Read my workload"}
        </button>
      </div>

      <div aria-live="polite">
        {result && !result.ok ? (
          <p className="mt-4 rounded-lg border border-line bg-paper p-3 text-sm text-ink">{result.message}</p>
        ) : null}
      </div>

      {result?.ok ? (
        <div className="mt-4 rounded-lg border border-line bg-paper p-4">
          {result.mock ? (
            <p className="mb-3 text-sm font-medium text-warn">
              No model key is configured here, so this is a stub reading, not a real one. Fill in the fields by hand.
            </p>
          ) : null}
          <p className="text-sm text-muted">
            Read {drafts.length} {drafts.length === 1 ? "line" : "lines"}. Fields marked inferred came from your
            sentence rather than from you.
          </p>
          <ul className="mt-3 space-y-2">
            {drafts.map((draft) => (
              <li key={draft.id} className="rounded-lg border border-line bg-white p-3 text-sm">
                <p className="font-medium text-ink">{draft.label}</p>
                <p className="mt-1 text-muted">
                  {draft.modelId} · {formatNumber(draft.requestsPerMonth)} requests/month ·{" "}
                  {TASK_TYPE_LABELS[draft.taskType]}
                </p>
                {draft.inferred.length > 0 ? (
                  <p className="mt-1 text-xs text-warn">Inferred: {draft.inferred.join(", ")}</p>
                ) : null}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => {
              onApply(drafts);
              setResult(null);
              setText("");
            }}
            className="mt-3 rounded-lg border border-accent px-4 py-2 text-sm font-semibold text-accent hover:bg-accent-soft"
          >
            Use these lines
          </button>
        </div>
      ) : null}
    </section>
  );
}
