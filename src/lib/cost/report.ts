import {
  BASE_CONFIG,
  monthlyCost,
  runLeverSequence,
  type CostConfig,
  type LeverStep,
  type LeverTransition,
  type PriceCard,
} from "@/lib/cost/engine";
import { routingShareFor } from "@/lib/cost/routing";
import { toPriceCard } from "@/lib/pricing";
import type { ModelPricing } from "@/lib/pricing/types";
import { maxTierFor, type Tier, type TierLookup } from "@/lib/tiers/types";
import type { WorkloadLine } from "@/lib/workload/types";

/**
 * Turns a workload into a report.
 *
 * Every number here comes from `monthlyCost`, and every recommendation comes
 * from the tier table. Nothing in this file is a model call, and nothing in it
 * is allowed to invent a saving: if a lever has nothing to take, it reports zero.
 */

/** Meterline's committed-use discount, as the brief specifies it. */
export const COMMITTED_DISCOUNT = 0.2;

export interface ModelOption {
  model: ModelPricing;
  tier: Tier;
  meetsRequirement: boolean;
  monthlyCost: number;
  monthlySavingsVsCurrent: number;
}

export interface LineReport {
  line: WorkloadLine;
  currentModel: ModelPricing;
  recommendedModel: ModelPricing;
  currentTier: Tier;
  recommendedTier: Tier;
  currentMeetsRequirement: boolean;
  alreadyOptimal: boolean;
  baselineMonthlyCost: number;
  optimisedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  steps: LeverStep[];
  options: ModelOption[];
}

export interface ReportTotals {
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
}

export interface Report {
  lines: LineReport[];
  totals: ReportTotals;
}

export interface BuildReportOptions {
  models: readonly ModelPricing[];
  tiers: TierLookup;
  /** How many alternative models to show per line. */
  optionCount?: number;
}

function configFor(line: WorkloadLine): CostConfig {
  return { cachePrefixShare: line.cacheablePrefixShare, batchShare: line.batchableShare };
}

/** Cost of a line on one model, after the caching and batch treatment the line allows. */
export function lineCostOn(line: WorkloadLine, model: ModelPricing): number {
  return monthlyCost(line, toPriceCard(model), configFor(line));
}

function candidateOptions(
  line: WorkloadLine,
  models: readonly ModelPricing[],
  tiers: TierLookup,
): ModelOption[] {
  const currentCost = lineCostOn(line, models.find((model) => model.id === line.modelId) ?? models[0]!);
  const maxTier = maxTierFor(line.quality);

  return models
    .map((model) => {
      const tier = tiers.tierFor(model.id, line.taskType);
      const cost = lineCostOn(line, model);
      return {
        model,
        tier,
        meetsRequirement: tier <= maxTier,
        monthlyCost: cost,
        monthlySavingsVsCurrent: currentCost - cost,
      };
    })
    .filter((option) => option.meetsRequirement)
    .sort((a, b) => a.monthlyCost - b.monthlyCost);
}

function leverSequence(
  line: WorkloadLine,
  recommended: ModelPricing,
  smallModel: ModelPricing | undefined,
): LeverTransition[] {
  const cached: CostConfig = { cachePrefixShare: line.cacheablePrefixShare, batchShare: 0 };
  const batched: CostConfig = { cachePrefixShare: line.cacheablePrefixShare, batchShare: line.batchableShare };

  const transitions: LeverTransition[] = [
    {
      lever: "caching",
      note:
        line.cacheablePrefixShare > 0
          ? `Cache the ${Math.round(line.cacheablePrefixShare * 100)}% of input that repeats on every call.`
          : "No repeated prefix to cache.",
      config: cached,
    },
    {
      lever: "batch",
      note:
        line.batchableShare > 0
          ? `Send the ${Math.round(line.batchableShare * 100)}% of traffic that can wait to the batch tier.`
          : "No traffic that can wait for a batch result.",
      config: batched,
    },
    {
      lever: "downgrade",
      note: `Move to ${recommended.name}, the cheapest model whose quality tier meets this line's requirement.`,
      card: toPriceCard(recommended),
    },
  ];

  const easyShare = routingShareFor(line);
  if (easyShare > 0 && smallModel && smallModel.id !== recommended.id) {
    const smallCard = toPriceCard(smallModel);
    transitions.push({
      lever: "routing",
      note: `Route ${Math.round(easyShare * 100)}% of requests to ${smallModel.name} and keep the rest on ${recommended.name}.`,
      compute: (workloadLine, _card, config, runningCost) => {
        // The hard share stays exactly where the previous lever left it; only the
        // easy share moves, and it moves to the small model's price.
        const easy = monthlyCost(workloadLine, smallCard, config);
        return runningCost * (1 - easyShare) + easy * easyShare;
      },
    });
  }

  transitions.push({
    lever: "committed",
    note: `Meterline committed capacity takes ${Math.round(COMMITTED_DISCOUNT * 100)}% off list on the rest.`,
    totalMultiplier: 1 - COMMITTED_DISCOUNT,
  });

  return transitions;
}

export function buildReport(
  lines: readonly WorkloadLine[],
  options: BuildReportOptions,
): Report {
  const { models, tiers, optionCount = 3 } = options;

  const lineReports = lines.map((line) => {
    const currentModel = models.find((model) => model.id === line.modelId) ?? models[0]!;
    const candidates = candidateOptions(line, models, tiers);
    const cheapest = candidates[0];

    const currentTier = tiers.tierFor(currentModel.id, line.taskType);
    const currentCost = lineCostOn(line, currentModel);
    const currentMeetsRequirement = currentTier <= maxTierFor(line.quality);

    // The recommendation is the cheapest model that meets the bar. If the model
    // already on the line is cheaper than everything that qualifies, it stays,
    // and the report says so instead of inventing a switch.
    const recommended = cheapest && cheapest.monthlyCost < currentCost ? cheapest.model : currentModel;
    const recommendedTier = tiers.tierFor(recommended.id, line.taskType);

    const smallModel = models
      .filter((model) => tiers.tierFor(model.id, line.taskType) === 3)
      .map((model) => ({ model, cost: lineCostOn(line, model) }))
      .sort((a, b) => a.cost - b.cost)[0]?.model;

    const result = runLeverSequence(line, toPriceCard(currentModel), leverSequence(line, recommended, smallModel));

    return {
      line,
      currentModel,
      recommendedModel: recommended,
      currentTier,
      recommendedTier,
      currentMeetsRequirement,
      alreadyOptimal: recommended.id === currentModel.id,
      baselineMonthlyCost: result.baselineMonthlyCost,
      optimisedMonthlyCost: result.optimisedMonthlyCost,
      monthlySavings: result.monthlySavings,
      annualSavings: result.annualSavings,
      steps: result.steps,
      options: candidates.slice(0, optionCount),
    } satisfies LineReport;
  });

  const totals = lineReports.reduce<ReportTotals>(
    (sum, line) => ({
      currentMonthly: sum.currentMonthly + line.baselineMonthlyCost,
      optimisedMonthly: sum.optimisedMonthly + line.optimisedMonthlyCost,
      monthlySavings: sum.monthlySavings + line.monthlySavings,
      annualSavings: sum.annualSavings + line.annualSavings,
    }),
    { currentMonthly: 0, optimisedMonthly: 0, monthlySavings: 0, annualSavings: 0 },
  );

  return { lines: lineReports, totals };
}

export { BASE_CONFIG };
export type { PriceCard };
