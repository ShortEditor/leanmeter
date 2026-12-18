import { describe, expect, it } from "vitest";
import { MODELS } from "@/lib/pricing/data";
import { PLACED_MODEL_IDS, TASK_SPECIFIC_SUITES, createTierLookup, tierLookup } from "@/lib/tiers/data";
import { maxTierFor } from "@/lib/tiers/types";

describe("tier table", () => {
  it("places every model in the pricing table", () => {
    for (const model of MODELS) {
      expect(tierLookup.placementFor(model.id), `no tier placement for ${model.id}`).toBeDefined();
    }
    expect(new Set(PLACED_MODEL_IDS).size).toBe(PLACED_MODEL_IDS.length);
  });

  it("gives every placement a public source", () => {
    for (const modelId of PLACED_MODEL_IDS) {
      const placement = tierLookup.placementFor(modelId);
      expect(placement?.sourceUrl).toMatch(/^https:\/\//);
      expect(placement?.evidence.length).toBeGreaterThan(20);
    }
  });

  it("only overrides the task types that have a task-specific suite", () => {
    const allowed = new Set<string>(TASK_SPECIFIC_SUITES);
    for (const modelId of PLACED_MODEL_IDS) {
      const placement = tierLookup.placementFor(modelId);
      for (const taskType of Object.keys(placement?.overrides ?? {})) {
        expect(allowed.has(taskType), `${modelId} overrides ${taskType}`).toBe(true);
      }
    }
  });

  it("reads the base tier for chat and the override where one exists", () => {
    expect(tierLookup.tierFor("openai:gpt-6.3-astra", "chat")).toBe(1);
    expect(tierLookup.tierFor("openai:gpt-6.3-astra", "agentic")).toBe(2);
    expect(tierLookup.tierFor("google:gemini-4-carbon", "code")).toBe(1);
    expect(tierLookup.tierFor("google:gemini-4-neon", "code")).toBe(2);
  });

  it("treats an unplaced model as the cheapest class rather than trusting it", () => {
    const lookup = createTierLookup([]);
    expect(lookup.tierFor("mystery:model", "chat")).toBe(3);
  });

  it("maps a quality requirement to the highest tier it accepts", () => {
    expect(maxTierFor("frontier")).toBe(1);
    expect(maxTierFor("good-enough")).toBe(2);
    expect(maxTierFor("cheapest")).toBe(3);
  });
});
