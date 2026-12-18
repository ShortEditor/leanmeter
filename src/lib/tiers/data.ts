import { TASK_TYPES, type TaskType } from "@/lib/workload/types";
import type { Tier, TierLookup, TierPlacement } from "@/lib/tiers/types";

/**
 * Where each model sits, per task type, and what says so.
 *
 * Method, applied the same way to every row:
 *
 * - Base tier comes from the Artificial Analysis intelligence index
 *   (https://artificialanalysis.ai/leaderboards/models): 57 and above is tier 1,
 *   30 to 56 is tier 2, below 30 is tier 3. Those thresholds are a judgment; they
 *   are chosen so the tier-1 line lands where the frontier models cluster.
 * - Coding and agentic work get their own placement from the LiveBench 2.0
 *   suite for that task (https://livebench.ai/, release 2026-12-16), because
 *   those two suites separate models that the general index puts close together.
 *   Coding: 80 and above is tier 1, 65 to 79 is tier 2, below 65 is tier 3.
 *   Agentic: 80 and above is tier 1, 60 to 79 is tier 2, below 60 is tier 3.
 * - Chat, classification, summarisation and RAG have no public per-model suite
 *   worth trusting, so they use the base tier, corroborated by what the provider
 *   says the model is for. That is the biggest judgment call in this file and it
 *   is marked as such in MODEL_TIERS.md.
 *
 * A model that the benchmark does not measure is placed by its family and marked
 * `judgment` rather than given a number it does not have.
 */

const AA = "https://artificialanalysis.ai/leaderboards/models";
const LB = "https://livebench.ai/";
const ANTHROPIC = "https://docs.claude.com/en/docs/about-claude/pricing";
const GOOGLE = "https://ai.google.dev/gemini-api/docs/pricing";

export const TIER_PLACEMENTS: readonly TierPlacement[] = [
  {
    modelId: "anthropic:claude-fable-5.2",
    base: 1,
    overrides: { code: 2 },
    evidence:
      "AA intelligence index 65, the highest measured. LiveBench coding 79.2 puts it in the second coding band.",
    sourceUrl: AA,
  },
  {
    modelId: "openai:gpt-6.3-astra",
    base: 1,
    overrides: { agentic: 2 },
    evidence:
      "AA index 64. LiveBench coding 88.6 is the best measured, but LiveBench agentic 74.4 sits a band below the leaders.",
    sourceUrl: LB,
  },
  {
    modelId: "google:gemini-4-neon",
    base: 1,
    overrides: { code: 2 },
    evidence:
      "AA index 62 and LiveBench overall 85.7, the top overall score. Coding 79.0 is the second band.",
    sourceUrl: LB,
  },
  {
    modelId: "google:gemini-4-carbon",
    base: 1,
    overrides: { code: 1, agentic: 2 },
    evidence:
      "AA index 60. LiveBench coding 83.3 clears the frontier coding band, agentic 71.8 does not.",
    sourceUrl: LB,
  },
  {
    modelId: "openai:gpt-6.2-sol",
    base: 1,
    overrides: { agentic: 2 },
    evidence:
      "AA index 57, the bottom of the frontier band. LiveBench agentic 63.6 puts it in the second agentic band.",
    sourceUrl: AA,
  },
  {
    modelId: "anthropic:claude-sonnet-5.5",
    base: 2,
    overrides: { agentic: 2 },
    evidence: "AA index 55. LiveBench agentic 62.5 and coding 68.7: both second band.",
    sourceUrl: AA,
  },
  {
    modelId: "deepseek:deepseek-flash",
    base: 2,
    overrides: { agentic: 3 },
    evidence:
      "This is DeepSeek-V4.1-Flash-1214. AA index 41, LiveBench overall 70.2, but agentic 45.8 is the bottom band.",
    sourceUrl: AA,
  },
  {
    modelId: "anthropic:claude-haiku-5.5",
    base: 2,
    overrides: { agentic: 3 },
    evidence:
      "AA index 37. Anthropic describes it as being for high-volume, latency-sensitive tasks such as classification, extraction and routing.",
    sourceUrl: ANTHROPIC,
  },
  {
    modelId: "together:glm-5.3",
    base: 2,
    overrides: {},
    evidence:
      "GLM-5.3 is not measured directly. Its family brackets it: GLM-5.4 scores 42 and GLM-5.3 Flash 28 on the AA index.",
    sourceUrl: AA,
    judgment: "Placed on family interpolation rather than its own measurement.",
  },
  {
    modelId: "openai:gpt-6-luna",
    base: 3,
    overrides: {},
    evidence: "AA index 28, below the mid-tier floor.",
    sourceUrl: AA,
  },
  {
    modelId: "mistral:mistral-large-4",
    base: 3,
    overrides: {},
    evidence:
      "AA index 26. Mistral's flagship is priced like a flagship but measured below the mid-tier floor.",
    sourceUrl: AA,
  },
  {
    modelId: "together:muse-spark-open-816b",
    base: 3,
    overrides: {},
    evidence: "AA index 25 for Muse Spark Open.",
    sourceUrl: AA,
  },
  {
    modelId: "deepseek:deepseek-v4-pro",
    base: 3,
    overrides: {},
    evidence: "AA index 23, below DeepSeek's own cheaper Flash model at 41.",
    sourceUrl: AA,
  },
  {
    modelId: "google:gemini-3.5-flash-lite",
    base: 3,
    overrides: {},
    evidence: "AA index 12. Google positions it for cost-efficient high-volume data processing.",
    sourceUrl: GOOGLE,
  },
  {
    modelId: "mistral:mistral-small-4",
    base: 3,
    overrides: {},
    evidence: "AA index 4, the lowest measured model in the table.",
    sourceUrl: AA,
  },
  {
    modelId: "together:qwen3.5-9b",
    base: 3,
    overrides: {},
    evidence:
      "Qwen3.5 9B has no measured intelligence index; a 9B open-weight model is the small class by construction.",
    sourceUrl: AA,
    judgment: "Placed by parameter count and open-weight class, not by a measured score.",
  },
  {
    modelId: "mistral:ministral-3-3b",
    base: 3,
    overrides: {},
    evidence: "Ministral 3 (3B) is unmeasured; a 3B edge model is the small class by construction.",
    sourceUrl: AA,
    judgment: "Placed by parameter count, not by a measured score.",
  },
];

export function createTierLookup(placements: readonly TierPlacement[] = TIER_PLACEMENTS): TierLookup {
  const byModel = new Map(placements.map((placement) => [placement.modelId, placement]));

  return {
    placementFor(modelId: string): TierPlacement | undefined {
      return byModel.get(modelId);
    },
    tierFor(modelId: string, taskType: TaskType): Tier {
      const placement = byModel.get(modelId);
      if (!placement) {
        // A model with no placement is treated as the most conservative case:
        // it cannot be recommended for anything above "cheapest that works".
        return 3;
      }
      return placement.overrides[taskType] ?? placement.base;
    },
  };
}

export const tierLookup = createTierLookup();

/** Every model id that has a placement, for the integrity test. */
export const PLACED_MODEL_IDS = TIER_PLACEMENTS.map((placement) => placement.modelId);

/** Task types whose tier comes from a task-specific suite rather than the base index. */
export const TASK_SPECIFIC_SUITES: readonly TaskType[] = TASK_TYPES.filter(
  (taskType) => taskType === "code" || taskType === "agentic",
);
