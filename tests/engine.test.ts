import { describe, expect, it } from "vitest";
import {
  BASE_CONFIG,
  CACHE_WRITE_SHARE,
  monthlyCost,
  perRequestCost,
  runLeverSequence,
  type PriceCard,
} from "@/lib/cost/engine";
import type { WorkloadLine } from "@/lib/workload/types";

/** A price card shaped like a real provider page, used for hand-checked maths. */
const card: PriceCard = {
  inputPerMTok: 2,
  outputPerMTok: 10,
  cachedInputPerMTok: 0.1,
  cacheWritePerMTok: 2.5,
  batchMultiplier: 0.5,
};

/** 1,000 requests, 1,000 input tokens, 500 output tokens each. */
function line(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "line-1",
    label: "Support chat",
    modelId: "test:model",
    requestsPerMonth: 1_000,
    avgInputTokens: 1_000,
    avgOutputTokens: 500,
    taskType: "chat",
    quality: "good-enough",
    cacheablePrefixShare: 0.5,
    batchableShare: 0.5,
    ...overrides,
  };
}

describe("baseline cost", () => {
  it("prices input and output at list rates", () => {
    // 1M input tokens at $2 = $2.00, 0.5M output tokens at $10 = $5.00.
    expect(monthlyCost(line(), card, BASE_CONFIG)).toBeCloseTo(7, 6);
  });

  it("is zero, not NaN, when a line has no traffic", () => {
    expect(monthlyCost(line({ requestsPerMonth: 0 }), card, BASE_CONFIG)).toBe(0);
    expect(monthlyCost(line({ avgInputTokens: 0, avgOutputTokens: 0 }), card, BASE_CONFIG)).toBe(0);
  });
});

describe("prompt caching", () => {
  it("only discounts the repeated prefix, and pays a write for it", () => {
    const cached = monthlyCost(line(), card, { cachePrefixShare: 0.5, batchShare: 0 });

    // Fresh half: 0.5M tokens at $2 = $1.00. Output: $5.00.
    // Prefix half: 0.5M tokens, 98% read at $0.10 and 2% written at $2.50.
    const prefixCost = 0.5 * ((1 - CACHE_WRITE_SHARE) * 0.1 + CACHE_WRITE_SHARE * 2.5);
    expect(cached).toBeCloseTo(1 + 5 + prefixCost, 6);
    expect(cached).toBeLessThan(7);
  });

  it("saves nothing when a provider publishes no cache pricing", () => {
    const noCache: PriceCard = { ...card, cachedInputPerMTok: null, cacheWritePerMTok: null };
    const result = runLeverSequence(line(), noCache, [
      {
        lever: "caching",
        note: "No cache pricing published.",
        config: { cachePrefixShare: 0.5, batchShare: 0 },
      },
    ]);
    expect(result.monthlySavings).toBeCloseTo(0, 9);
  });
});

describe("batch pricing", () => {
  it("discounts only the share of requests that can wait", () => {
    const all = monthlyCost(line(), card, { cachePrefixShare: 0, batchShare: 1 });
    const half = monthlyCost(line(), card, { cachePrefixShare: 0, batchShare: 0.5 });
    expect(all).toBeCloseTo(3.5, 6);
    expect(half).toBeCloseTo(7 * 0.75, 6);
  });
});

describe("lever accounting", () => {
  it("never double-counts: the steps add up to the total saving", () => {
    const result = runLeverSequence(line(), card, [
      {
        lever: "caching",
        note: "Cache the repeated system prompt.",
        config: { cachePrefixShare: 0.5, batchShare: 0 },
      },
      {
        lever: "batch",
        note: "Send the nightly share to the batch tier.",
        config: { cachePrefixShare: 0.5, batchShare: 0.5 },
      },
    ]);

    const summed = result.steps.reduce((total, step) => total + step.monthlySavings, 0);
    expect(summed).toBeCloseTo(result.monthlySavings, 9);
    expect(result.monthlySavings).toBeCloseTo(
      result.baselineMonthlyCost - result.optimisedMonthlyCost,
      9,
    );
    expect(result.annualSavings).toBeCloseTo(result.monthlySavings * 12, 9);
  });

  it("gives a later lever less credit once an earlier one has taken the savings", () => {
    const result = runLeverSequence(line(), card, [
      {
        lever: "caching",
        note: "Cache first.",
        config: { cachePrefixShare: 0.5, batchShare: 0 },
      },
      {
        lever: "batch",
        note: "Then batch.",
        config: { cachePrefixShare: 0.5, batchShare: 0.5 },
      },
    ]);

    const caching = result.steps[0];
    const batch = result.steps[1];
    expect(caching).toBeDefined();
    expect(batch).toBeDefined();
    // Batch is 25% of the *post-caching* bill, so it is worth less than 25% of the baseline.
    expect(batch!.monthlySavings).toBeCloseTo(caching!.monthlyCostAfter * 0.25, 6);
    expect(batch!.monthlySavings).toBeLessThan(result.baselineMonthlyCost * 0.25);
  });

  it("clamps shares outside 0..1 instead of producing nonsense", () => {
    const over = monthlyCost(line(), card, { cachePrefixShare: 4, batchShare: 4 });
    const one = monthlyCost(line(), card, { cachePrefixShare: 1, batchShare: 1 });
    expect(over).toBeCloseTo(one, 9);

    const negative = monthlyCost(line(), card, { cachePrefixShare: -3, batchShare: -1 });
    expect(negative).toBeCloseTo(7, 6);
    expect(Number.isNaN(perRequestCost(line(), card, { cachePrefixShare: Number.NaN, batchShare: 0 }))).toBe(false);
  });
});
