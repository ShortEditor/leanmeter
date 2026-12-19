import type { IntakeProvider } from "@/lib/intake/provider";
import type { IntakeResult } from "@/lib/intake/types";

/**
 * The provider used when no model is configured, and in every test.
 *
 * It is deliberately not a language model and does not pretend to be: it reads
 * the request counts and token-ish numbers it can find and produces one line, so
 * the rest of the pipeline (validation, review, apply, cost) runs end to end
 * with no network. When it runs, the UI says the reader is off.
 */
export const MOCK_MODEL = "mock:no-model";

export function createMockProvider(): IntakeProvider {
  return {
    name: "mock",
    model: MOCK_MODEL,
    mock: true,
    estimateCostUsd() {
      return 0;
    },
    async run(text: string): Promise<IntakeResult> {
      const monthly = firstNumberBefore(text, /(k|thousand)\b/i) ?? firstNumber(text);
      const requests = monthly ? monthly * 1_000 : 0;

      return {
        ok: true,
        provider: "mock",
        model: MOCK_MODEL,
        costUsd: 0,
        mock: true,
        drafts: [
          {
            id: "intake-1",
            label: "Workload from your description",
            modelId: "openai:gpt-6.2-sol",
            requestsPerMonth: requests,
            avgInputTokens: 0,
            avgOutputTokens: 0,
            taskType: "chat",
            quality: "good-enough",
            cacheablePrefixShare: 0,
            batchableShare: 0,
            inferred: ["requestsPerMonth", "modelId"],
          },
        ],
      };
    },
  };
}

function firstNumber(text: string): number | null {
  const match = text.replace(/,/g, "").match(/\d+(\.\d+)?/);
  return match ? Number.parseFloat(match[0]) : null;
}

function firstNumberBefore(text: string, suffix: RegExp): number | null {
  const match = text.replace(/,/g, "").match(/(\d+(?:\.\d+)?)\s*(k|thousand)\b/i);
  if (!match || !suffix.test(match[0])) return null;
  return Number.parseFloat(match[1] ?? "0");
}
