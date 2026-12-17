/** Providers the pricing table covers. */
export const PROVIDER_IDS = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "together",
] as const;

export type ProviderId = (typeof PROVIDER_IDS)[number];

export interface Provider {
  id: ProviderId;
  name: string;
  /** The page every price for this provider was read from. */
  pricingUrl: string;
}

/**
 * Where a model sits on the quality ladder. The brief asks for a flagship, a
 * mid-tier and a smallest model per provider; the tier is the cheapest honest
 * label for that, and MODEL_TIERS.md carries the per-task reasoning.
 */
export type ModelTier = "flagship" | "mid" | "small";

export const TIER_LABELS: Record<ModelTier, string> = {
  flagship: "Flagship",
  mid: "Mid-tier",
  small: "Smallest",
};

/**
 * One model's published prices, in USD per 1M tokens.
 *
 * Every field except the two input/output rates may be null, because providers
 * genuinely differ: DeepSeek publishes a cache-hit price but no separate write
 * charge, Together publishes no batch rate we could verify, and so on. A null
 * means "this provider does not publish it", and the engine treats that as "no
 * saving available", never as zero cost.
 */
export interface ModelPricing {
  /** Stable key used in workload lines: "<provider>:<model>". */
  id: string;
  name: string;
  providerId: ProviderId;
  tier: ModelTier;
  /** Standard (non-batch, non-priority) input price. */
  inputPerMTok: number;
  outputPerMTok: number;
  cachedInputPerMTok: number | null;
  cacheWritePerMTok: number | null;
  /** Multiplier applied to both input and output for batch traffic, e.g. 0.5. */
  batchMultiplier: number | null;
  /** ISO date the prices above were read from the source page. */
  checkedAt: string;
  /** Anything a reader needs to interpret the number correctly. */
  notes?: string;
}
