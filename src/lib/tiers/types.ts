import type { TaskType } from "@/lib/workload/types";

/**
 * Quality tiers.
 *
 * Tier 1 is the class of model that meets a "must stay frontier" bar for that
 * task type, tier 2 is good enough for "good enough is fine", and tier 3 is the
 * small, high-volume class that "cheapest that works" accepts. A model's tier is
 * a property of the model *and* the task, because the evidence differs by task.
 */
export type Tier = 1 | 2 | 3;

export const TIER_NAMES: Record<Tier, string> = {
  1: "Frontier class",
  2: "Strong mid-tier",
  3: "Small / high-volume",
};

export const TIER_DESCRIPTIONS: Record<Tier, string> = {
  1: "Meets a frontier bar on public benchmarks for this task.",
  2: "Solid on this task; the usual target when quality is negotiable.",
  3: "Cheapest class. Fine for simple, high-volume work.",
};

export interface TierPlacement {
  modelId: string;
  /** Tier for task types with no task-specific suite: chat, classification, summarisation, RAG. */
  base: Tier;
  /** Where a public task-specific suite exists and disagrees with the base tier. */
  overrides: Partial<Record<TaskType, Tier>>;
  /** What the placement rests on, in one line. */
  evidence: string;
  /** The public benchmark, leaderboard or provider doc the placement cites. */
  sourceUrl: string;
  /** Set where the model is not measured on the benchmark and the placement is judgment. */
  judgment?: string;
}

export interface TierLookup {
  tierFor(modelId: string, taskType: TaskType): Tier;
  placementFor(modelId: string): TierPlacement | undefined;
}

/** The highest tier a quality requirement accepts. */
export function maxTierFor(requirement: "frontier" | "good-enough" | "cheapest"): Tier {
  if (requirement === "frontier") return 1;
  if (requirement === "good-enough") return 2;
  return 3;
}
