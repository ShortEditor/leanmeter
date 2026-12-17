import type { PriceCard } from "@/lib/cost/engine";
import type { ModelPricing, ProviderId } from "@/lib/pricing/types";

export * from "@/lib/pricing/types";

/**
 * Lookup helpers over the pricing table.
 *
 * Kept separate from the data so the data file stays a plain list of sourced
 * numbers that a reviewer can read top to bottom.
 */

export function toPriceCard(model: ModelPricing): PriceCard {
  return {
    inputPerMTok: model.inputPerMTok,
    outputPerMTok: model.outputPerMTok,
    cachedInputPerMTok: model.cachedInputPerMTok,
    cacheWritePerMTok: model.cacheWritePerMTok,
    batchMultiplier: model.batchMultiplier,
  };
}

export function findModel(models: readonly ModelPricing[], id: string): ModelPricing | undefined {
  return models.find((model) => model.id === id);
}

export function modelsByProvider(
  models: readonly ModelPricing[],
  providerId: ProviderId,
): ModelPricing[] {
  return models.filter((model) => model.providerId === providerId);
}
