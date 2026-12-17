import { describe, expect, it } from "vitest";
import { MODELS, PROVIDERS, providerOf } from "@/lib/pricing/data";
import { PROVIDER_IDS, findModel, modelsByProvider, toPriceCard } from "@/lib/pricing";

describe("pricing table", () => {
  it("covers the six providers the brief asks for", () => {
    expect(PROVIDERS.length).toBeGreaterThanOrEqual(6);
    expect(PROVIDER_IDS).toContain("openai");
    expect(PROVIDER_IDS).toContain("anthropic");
    expect(PROVIDER_IDS).toContain("google");
    expect(PROVIDER_IDS).toContain("mistral");
    expect(PROVIDER_IDS).toContain("deepseek");
    // The open-weight provider the brief asks for, served by a hosted provider.
    expect(PROVIDER_IDS).toContain("together");
  });

  it("has flagship, mid and smallest models for every provider except the documented exception", () => {
    for (const provider of PROVIDERS) {
      const tiers = new Set(modelsByProvider(MODELS, provider.id).map((model) => model.tier));
      if (provider.id === "deepseek") {
        // DeepSeek publishes two tiers. PRICING_SOURCES.md records that.
        expect(tiers.size).toBeGreaterThanOrEqual(2);
        continue;
      }
      expect(tiers).toEqual(new Set(["flagship", "mid", "small"]));
    }
  });

  it("dates every price and points every price at an https source", () => {
    for (const model of MODELS) {
      expect(model.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(providerOf(model).pricingUrl).toMatch(/^https:\/\//);
    }
  });

  it("has positive rates and no cached rate above the list input rate", () => {
    for (const model of MODELS) {
      expect(model.inputPerMTok).toBeGreaterThan(0);
      expect(model.outputPerMTok).toBeGreaterThan(0);
      if (model.cachedInputPerMTok !== null) {
        expect(model.cachedInputPerMTok).toBeGreaterThan(0);
        expect(model.cachedInputPerMTok).toBeLessThanOrEqual(model.inputPerMTok);
      }
      if (model.batchMultiplier !== null) {
        expect(model.batchMultiplier).toBeGreaterThan(0);
        expect(model.batchMultiplier).toBeLessThan(1);
      }
    }
  });

  it("keeps model ids unique and resolvable", () => {
    const ids = MODELS.map((model) => model.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const model of MODELS) {
      expect(findModel(MODELS, model.id)).toBe(model);
      expect(model.id.startsWith(`${model.providerId}:`)).toBe(true);
    }
  });

  it("converts a model to a price card without losing a published rate", () => {
    const model = findModel(MODELS, "openai:gpt-6.2-sol");
    expect(model).toBeDefined();
    const card = toPriceCard(model!);
    expect(card).toEqual({
      inputPerMTok: 2,
      outputPerMTok: 10,
      cachedInputPerMTok: 0.1,
      cacheWritePerMTok: 2.5,
      batchMultiplier: 0.5,
    });
  });
});
