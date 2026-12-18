import type { WorkloadLine } from "@/lib/workload/types";

/**
 * The cost engine.
 *
 * Design rule: every number here is arithmetic over published per-token prices.
 * No model calls, no heuristics, no randomness. The same workload always
 * produces the same report, which is what makes the output defensible to an
 * engineer who manages an LLM budget.
 */

export const TOKENS_PER_MILLION = 1_000_000;

/**
 * Share of requests that pay a prompt-cache *write* rather than a cache read.
 *
 * A cache entry lives for a few minutes (OpenAI 5-30 min, Anthropic 5 min-1 h,
 * DeepSeek until eviction). With any real traffic almost every request is a
 * cache read and only the first request after a window expiry pays the write.
 * One write per fifty requests is a deliberately pessimistic stand-in for that,
 * and it is visible here so a reader can disagree with it.
 */
export const CACHE_WRITE_SHARE = 0.02;

/** The prices needed to cost one line. All values are USD per 1M tokens. */
export interface PriceCard {
  inputPerMTok: number;
  outputPerMTok: number;
  /** Price of a cache read. Null when the provider does not publish cache pricing. */
  cachedInputPerMTok: number | null;
  /** Price of a cache write. Null when the provider charges no separate write. */
  cacheWritePerMTok: number | null;
  /** Multiplier on both input and output for batch traffic, e.g. 0.5. Null when there is no batch tier. */
  batchMultiplier: number | null;
}

/** How much of the traffic gets a given treatment. */
export interface CostConfig {
  /** 0..1 of input tokens that are a repeated prefix and can be cached. */
  cachePrefixShare: number;
  /** 0..1 of requests that can wait for batch processing. */
  batchShare: number;
}

export const BASE_CONFIG: CostConfig = { cachePrefixShare: 0, batchShare: 0 };

export function clampUnit(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

/**
 * Cost of a single request under one price card and one treatment config.
 *
 * Caching and batching are applied inside this function rather than as
 * independent multipliers on a total, because that is the only way to keep the
 * order of operations honest: the prefix is priced as a prefix, then the whole
 * request is discounted for batch.
 */
export function perRequestCost(
  line: Pick<WorkloadLine, "avgInputTokens" | "avgOutputTokens">,
  card: PriceCard,
  config: CostConfig = BASE_CONFIG,
): number {
  const inputTokens = Math.max(0, line.avgInputTokens);
  const outputTokens = Math.max(0, line.avgOutputTokens);

  const prefixTokens = inputTokens * clampUnit(config.cachePrefixShare);
  const freshTokens = inputTokens - prefixTokens;

  const inputPrice = card.inputPerMTok / TOKENS_PER_MILLION;
  const outputPrice = card.outputPerMTok / TOKENS_PER_MILLION;

  let inputCost = freshTokens * inputPrice;

  if (prefixTokens > 0) {
    const readPrice = (card.cachedInputPerMTok ?? card.inputPerMTok) / TOKENS_PER_MILLION;
    const writePrice = (card.cacheWritePerMTok ?? card.cachedInputPerMTok ?? card.inputPerMTok) / TOKENS_PER_MILLION;
    inputCost += prefixTokens * ((1 - CACHE_WRITE_SHARE) * readPrice + CACHE_WRITE_SHARE * writePrice);
  }

  const outputCost = outputTokens * outputPrice;
  const batchMultiplier = card.batchMultiplier ?? 1;
  const batchFactor = 1 - clampUnit(config.batchShare) * (1 - batchMultiplier);

  return (inputCost + outputCost) * batchFactor;
}

/** Cost of the whole line for a month under one price card and treatment config. */
export function monthlyCost(
  line: WorkloadLine,
  card: PriceCard,
  config: CostConfig = BASE_CONFIG,
): number {
  const requests = Math.max(0, line.requestsPerMonth);
  return requests * perRequestCost(line, card, config);
}

export const LEVERS = ["caching", "batch", "downgrade", "routing", "committed"] as const;
export type LeverId = (typeof LEVERS)[number];

/**
 * The order levers are applied in, and why.
 *
 * Each step is priced on the *running total*, so a lever only ever takes credit
 * for what is still on the table. That is what stops the report from
 * double-counting: caching savings are not claimed again after the line has
 * already moved to a cheaper model.
 */
export const LEVER_ORDER: readonly LeverId[] = LEVERS;

export interface LeverTransition {
  lever: LeverId;
  /** One sentence the results page can show verbatim. */
  note: string;
  config?: CostConfig;
  card?: PriceCard;
  /** Applied to the running total, e.g. 0.8 for a flat 20% committed-use discount. */
  totalMultiplier?: number;
  /**
   * Cost of the line after this lever, when the lever is not a simple change of
   * card or config. Routing uses it, because routing splits the traffic between
   * two models rather than moving all of it.
   */
  compute?: (
    line: WorkloadLine,
    card: PriceCard,
    config: CostConfig,
    runningCost: number,
  ) => number;
}

export interface LeverStep {
  lever: LeverId;
  note: string;
  monthlyCostBefore: number;
  monthlyCostAfter: number;
  monthlySavings: number;
}

export interface LineResult {
  lineId: string;
  baselineMonthlyCost: number;
  optimisedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  steps: LeverStep[];
}

/**
 * Apply a sequence of levers to one line and record what each one was worth.
 *
 * Because every step's saving is `before - after` on the running total, the
 * steps always sum to `baseline - optimised`. `tests/engine.test.ts` asserts
 * exactly that, so the no-double-counting rule is enforced, not just intended.
 */
export function runLeverSequence(
  line: WorkloadLine,
  baseCard: PriceCard,
  transitions: readonly LeverTransition[],
  baseConfig: CostConfig = BASE_CONFIG,
): LineResult {
  const baselineMonthlyCost = monthlyCost(line, baseCard, baseConfig);

  let card = baseCard;
  let config = baseConfig;
  let running = baselineMonthlyCost;
  const steps: LeverStep[] = [];

  for (const transition of transitions) {
    if (transition.card) card = transition.card;
    if (transition.config) config = transition.config;

    // A lever either reprices the line absolutely (a new card or a new config,
    // which is what caching, batch and downgrade do), transforms the running
    // total (routing, which splits traffic between two models), or just takes a
    // percentage off what is left (the committed-use discount). Repricing a
    // lever that only transforms the total would silently undo the lever before
    // it, which is exactly the bug the report tests pin down.
    let next: number;
    if (transition.compute) {
      next = transition.compute(line, card, config, running);
    } else if (transition.card || transition.config) {
      next = monthlyCost(line, card, config);
    } else {
      next = running;
    }

    next *= transition.totalMultiplier ?? 1;
    steps.push({
      lever: transition.lever,
      note: transition.note,
      monthlyCostBefore: running,
      monthlyCostAfter: next,
      monthlySavings: running - next,
    });
    running = next;
  }

  return {
    lineId: line.id,
    baselineMonthlyCost,
    optimisedMonthlyCost: running,
    monthlySavings: baselineMonthlyCost - running,
    annualSavings: (baselineMonthlyCost - running) * 12,
    steps,
  };
}
