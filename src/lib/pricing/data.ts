import type { ModelPricing, Provider } from "@/lib/pricing/types";

/**
 * The pricing table.
 *
 * Every number below was read from the provider's own pricing page on
 * `checkedAt` and is quoted in USD per 1M tokens at the Standard (list) rate.
 * PRICING_SOURCES.md carries the same numbers with the URLs, so a reviewer can
 * spot-check any line without reading this file.
 *
 * Rules this file follows:
 * - One row per model, standard rates only. Batch and cache are expressed as
 *   multipliers and cache prices, not as extra rows, so the engine has a single
 *   source for each number.
 * - `null` means the provider does not publish that rate. It never means zero.
 * - Where a provider has a peak/off-peak or promotional rate, the *higher*
 *   standard rate is used, so the tool under-promises savings rather than
 *   inventing them.
 */

export const PRICING_CHECKED_AT = "2026-12-17";

export const PROVIDERS: readonly Provider[] = [
  {
    id: "openai",
    name: "OpenAI",
    pricingUrl: "https://platform.openai.com/docs/pricing",
  },
  {
    id: "anthropic",
    name: "Anthropic",
    pricingUrl: "https://docs.claude.com/en/docs/about-claude/pricing",
  },
  {
    id: "google",
    name: "Google (Gemini)",
    pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing",
  },
  {
    id: "mistral",
    name: "Mistral",
    pricingUrl: "https://docs.mistral.ai/inference/pricing",
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing",
  },
  {
    id: "together",
    name: "Together AI (open-weight)",
    pricingUrl: "https://www.together.ai/pricing",
  },
];

export const MODELS: readonly ModelPricing[] = [
  // ---------------------------------------------------------------- OpenAI
  {
    id: "openai:gpt-6.3-astra",
    name: "GPT-6.3 Astra",
    providerId: "openai",
    tier: "flagship",
    inputPerMTok: 8,
    outputPerMTok: 40,
    cachedInputPerMTok: 0.4,
    cacheWritePerMTok: 10,
    batchMultiplier: 0.5,
    checkedAt: PRICING_CHECKED_AT,
    notes: "Short-context (up to 272k input tokens) Standard rate. Cache write shown is the 30-minute tier.",
  },
  {
    id: "openai:gpt-6.2-sol",
    name: "GPT-6.2 Sol",
    providerId: "openai",
    tier: "mid",
    inputPerMTok: 2,
    outputPerMTok: 10,
    cachedInputPerMTok: 0.1,
    cacheWritePerMTok: 2.5,
    batchMultiplier: 0.5,
    checkedAt: PRICING_CHECKED_AT,
    notes: "Short-context Standard rate. Cache write shown is the 30-minute tier.",
  },
  {
    id: "openai:gpt-6-luna",
    name: "GPT-6 Luna",
    providerId: "openai",
    tier: "small",
    inputPerMTok: 0.1,
    outputPerMTok: 0.5,
    cachedInputPerMTok: 0.01,
    cacheWritePerMTok: 0.125,
    batchMultiplier: 0.5,
    checkedAt: PRICING_CHECKED_AT,
  },

  // ------------------------------------------------------------- Anthropic
  {
    id: "anthropic:claude-fable-5.2",
    name: "Claude Fable 5.2",
    providerId: "anthropic",
    tier: "flagship",
    inputPerMTok: 8,
    outputPerMTok: 40,
    cachedInputPerMTok: 0.2,
    cacheWritePerMTok: 10,
    batchMultiplier: 0.5,
    checkedAt: PRICING_CHECKED_AT,
    notes: "Cache write shown is the 5-minute tier; the 1-hour tier costs $16 per 1M.",
  },
  {
    id: "anthropic:claude-sonnet-5.5",
    name: "Claude Sonnet 5.5",
    providerId: "anthropic",
    tier: "mid",
    inputPerMTok: 2,
    outputPerMTok: 10,
    cachedInputPerMTok: 0.1,
    cacheWritePerMTok: 2.5,
    batchMultiplier: 0.5,
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    id: "anthropic:claude-haiku-5.5",
    name: "Claude Haiku 5.5",
    providerId: "anthropic",
    tier: "small",
    inputPerMTok: 0.1,
    outputPerMTok: 0.5,
    cachedInputPerMTok: 0.01,
    cacheWritePerMTok: 0.125,
    batchMultiplier: 0.5,
    checkedAt: PRICING_CHECKED_AT,
    notes: "Prompts up to 100k tokens. A prompt over 100k pays $0.50 in / $2.50 out per 1M.",
  },

  // ---------------------------------------------------------------- Google
  {
    id: "google:gemini-4-carbon",
    name: "Gemini 4 Carbon",
    providerId: "google",
    tier: "flagship",
    inputPerMTok: 4,
    outputPerMTok: 20,
    cachedInputPerMTok: 0.2,
    cacheWritePerMTok: null,
    batchMultiplier: 0.5,
    checkedAt: PRICING_CHECKED_AT,
    notes: "Implicit caching only; Google publishes a read price and no separate write charge before 2027-01-12.",
  },
  {
    id: "google:gemini-4-neon",
    name: "Gemini 4 Neon",
    providerId: "google",
    tier: "mid",
    inputPerMTok: 3,
    outputPerMTok: 15,
    cachedInputPerMTok: 0.15,
    cacheWritePerMTok: null,
    batchMultiplier: 0.5,
    checkedAt: PRICING_CHECKED_AT,
    notes: "Implicit caching only.",
  },
  {
    id: "google:gemini-3.5-flash-lite",
    name: "Gemini 3.5 Flash-Lite",
    providerId: "google",
    tier: "small",
    inputPerMTok: 0.3,
    outputPerMTok: 2.5,
    cachedInputPerMTok: 0.03,
    cacheWritePerMTok: null,
    batchMultiplier: 0.5,
    checkedAt: PRICING_CHECKED_AT,
  },

  // --------------------------------------------------------------- Mistral
  {
    id: "mistral:mistral-large-4",
    name: "Mistral Large 4",
    providerId: "mistral",
    tier: "flagship",
    inputPerMTok: 0.7,
    outputPerMTok: 2.1,
    cachedInputPerMTok: 0.07,
    cacheWritePerMTok: null,
    batchMultiplier: 0.5,
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    id: "mistral:mistral-small-4",
    name: "Mistral Small 4",
    providerId: "mistral",
    tier: "mid",
    inputPerMTok: 0.15,
    outputPerMTok: 0.6,
    cachedInputPerMTok: null,
    cacheWritePerMTok: null,
    batchMultiplier: 0.5,
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    id: "mistral:ministral-3-3b",
    name: "Ministral 3 (3B)",
    providerId: "mistral",
    tier: "small",
    inputPerMTok: 0.1,
    outputPerMTok: 0.1,
    cachedInputPerMTok: null,
    cacheWritePerMTok: null,
    batchMultiplier: 0.5,
    checkedAt: PRICING_CHECKED_AT,
  },

  // -------------------------------------------------------------- DeepSeek
  {
    id: "deepseek:deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    providerId: "deepseek",
    tier: "flagship",
    inputPerMTok: 1.32,
    outputPerMTok: 3.96,
    cachedInputPerMTok: 0.044,
    cacheWritePerMTok: null,
    batchMultiplier: null,
    checkedAt: PRICING_CHECKED_AT,
    notes: "Peak-hour rate. Off-peak is half price. No separate cache-write charge and no batch tier.",
  },
  {
    id: "deepseek:deepseek-flash",
    name: "DeepSeek Flash",
    providerId: "deepseek",
    tier: "small",
    inputPerMTok: 0.3,
    outputPerMTok: 1.2,
    cachedInputPerMTok: 0.006,
    cacheWritePerMTok: null,
    batchMultiplier: null,
    checkedAt: PRICING_CHECKED_AT,
    notes: "Peak-hour rate. Off-peak is half price. DeepSeek publishes two tiers only, so there is no mid rung.",
  },

  // -------------------------------------------------------------- Together
  {
    id: "together:glm-5.3",
    name: "GLM-5.3 (open weights)",
    providerId: "together",
    tier: "flagship",
    inputPerMTok: 1.26,
    outputPerMTok: 3.96,
    cachedInputPerMTok: 0.234,
    cacheWritePerMTok: null,
    batchMultiplier: null,
    checkedAt: PRICING_CHECKED_AT,
    notes: "Serverless rate on Together. No batch rate published on the page we read.",
  },
  {
    id: "together:muse-spark-open-816b",
    name: "Muse Spark Open 816B A42B",
    providerId: "together",
    tier: "mid",
    inputPerMTok: 1.25,
    outputPerMTok: 4.25,
    cachedInputPerMTok: 0.15,
    cacheWritePerMTok: null,
    batchMultiplier: null,
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    id: "together:qwen3.5-9b",
    name: "Qwen3.5 9B (open weights)",
    providerId: "together",
    tier: "small",
    inputPerMTok: 0.17,
    outputPerMTok: 0.25,
    cachedInputPerMTok: null,
    cacheWritePerMTok: null,
    batchMultiplier: null,
    checkedAt: PRICING_CHECKED_AT,
  },
];

/** The model a fresh workload line starts on: mid-tier, mainstream, cheap enough to be a sane default. */
export const DEFAULT_MODEL_ID = "openai:gpt-6.2-sol";

export function providerOf(model: ModelPricing): Provider {
  const provider = PROVIDERS.find((candidate) => candidate.id === model.providerId);
  if (!provider) {
    throw new Error(`Unknown provider "${model.providerId}" for model "${model.id}"`);
  }
  return provider;
}
