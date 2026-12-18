import { describe, expect, it } from "vitest";
import { COMMITTED_DISCOUNT, buildReport } from "@/lib/cost/report";
import { MODELS } from "@/lib/pricing/data";
import { tierLookup } from "@/lib/tiers/data";
import type { WorkloadLine } from "@/lib/workload/types";

function line(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "line-1",
    label: "Support chat",
    modelId: "openai:gpt-6.3-astra",
    requestsPerMonth: 100_000,
    avgInputTokens: 1_500,
    avgOutputTokens: 400,
    taskType: "chat",
    quality: "good-enough",
    cacheablePrefixShare: 0.6,
    batchableShare: 0.2,
    ...overrides,
  };
}

const options = { models: MODELS, tiers: tierLookup };

describe("report", () => {
  it("only recommends a model whose tier meets the line's requirement", () => {
    const report = buildReport([line({ quality: "frontier" })], options);
    const result = report.lines[0]!;
    expect(result.recommendedTier).toBe(1);
    for (const option of result.options) {
      expect(option.tier).toBe(1);
    }
  });

  it("recommends the cheapest qualifying model, not the cheapest model overall", () => {
    const report = buildReport([line({ quality: "good-enough" })], options);
    const result = report.lines[0]!;
    const cheapestOption = result.options[0]!;
    expect(result.recommendedModel.id).toBe(cheapestOption.model.id);
    expect(result.recommendedTier).toBeLessThanOrEqual(2);
  });

  it("leaves a line alone when it is already the cheapest model that qualifies", () => {
    const cheapestForCheapest = buildReport([line({ quality: "cheapest", modelId: "mistral:ministral-3-3b" })], options)
      .lines[0]!;
    expect(cheapestForCheapest.alreadyOptimal).toBe(true);
    expect(cheapestForCheapest.recommendedModel.id).toBe("mistral:ministral-3-3b");
  });

  it("does not route a line that must stay frontier", () => {
    const report = buildReport([line({ quality: "frontier" })], options);
    const levers = report.lines[0]!.steps.map((step) => step.lever);
    expect(levers).not.toContain("routing");
  });

  it("routes the easy share of a classification line to a small model", () => {
    // A line that already sits on the cheapest qualifying model has nothing to
    // route to, so this uses a good-enough line: it lands on a mid-tier model and
    // the easy share can still drop to a small one.
    const report = buildReport(
      [line({ quality: "good-enough", taskType: "classification", modelId: "anthropic:claude-fable-5.2" })],
      options,
    );
    const routing = report.lines[0]!.steps.find((step) => step.lever === "routing");
    expect(routing).toBeDefined();
    expect(routing!.monthlySavings).toBeGreaterThan(0);
    expect(routing!.monthlyCostAfter).toBeGreaterThan(0);
  });

  it("takes exactly Meterline's discount off the running total, last", () => {
    const result = buildReport([line()], options).lines[0]!;
    const committed = result.steps.find((step) => step.lever === "committed");
    expect(committed).toBeDefined();
    expect(committed!.monthlySavings).toBeCloseTo(committed!.monthlyCostBefore * COMMITTED_DISCOUNT, 9);
    expect(result.steps.at(-1)!.lever).toBe("committed");
  });

  it("keeps the levers additive: the steps sum to the line's total saving", () => {
    const result = buildReport([line()], options).lines[0]!;
    const summed = result.steps.reduce((total, step) => total + step.monthlySavings, 0);
    expect(summed).toBeCloseTo(result.monthlySavings, 6);
    expect(result.annualSavings).toBeCloseTo(result.monthlySavings * 12, 6);
  });

  it("adds the lines up into the headline totals", () => {
    const report = buildReport(
      [line({ id: "a" }), line({ id: "b", taskType: "code", modelId: "google:gemini-4-carbon" })],
      options,
    );
    const sum = (pick: (lineReport: (typeof report.lines)[number]) => number) =>
      report.lines.reduce((total, lineReport) => total + pick(lineReport), 0);

    expect(report.totals.currentMonthly).toBeCloseTo(sum((l) => l.baselineMonthlyCost), 6);
    expect(report.totals.optimisedMonthly).toBeCloseTo(sum((l) => l.optimisedMonthlyCost), 6);
    expect(report.totals.annualSavings).toBeCloseTo(report.totals.monthlySavings * 12, 6);
  });

  it("reports zero savings for a line with no traffic instead of NaN", () => {
    const result = buildReport([line({ requestsPerMonth: 0 })], options).lines[0]!;
    expect(result.monthlySavings).toBe(0);
    expect(Number.isNaN(result.optimisedMonthlyCost)).toBe(false);
  });
});
