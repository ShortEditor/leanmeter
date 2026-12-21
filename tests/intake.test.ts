import { describe, expect, it } from "vitest";
import { createGroqProvider } from "@/lib/intake/groq";
import { createMockProvider } from "@/lib/intake/mock";
import { toDrafts, toWorkloadLines } from "@/lib/intake/schema";
import { INTAKE_FAILURE_MESSAGES } from "@/lib/intake/types";
import { SlidingWindowLimiter } from "@/lib/limits/rate";
import { DAILY_CAP_USD, InMemorySpendStore, checkCap } from "@/lib/limits/spend";

const validLine = {
  label: "Support chat",
  modelId: "openai:gpt-6.2-sol",
  requestsPerMonth: 40000,
  avgInputTokens: 1500,
  avgOutputTokens: 400,
  taskType: "chat",
  quality: "good-enough",
  cacheablePrefixShare: 0.6,
  batchableShare: 0,
  inferred: ["avgInputTokens", "avgOutputTokens"],
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function groqReply(content: string, usage = { prompt_tokens: 400, completion_tokens: 200 }): Response {
  return jsonResponse({ choices: [{ message: { content } }], usage });
}

describe("reading a description into drafts", () => {
  it("accepts a well-formed reply and keeps the inferred markers", () => {
    const mapped = toDrafts({ lines: [validLine] });
    expect(mapped.ok).toBe(true);
    if (!mapped.ok) return;
    expect(mapped.drafts[0]!.inferred).toEqual(["avgInputTokens", "avgOutputTokens"]);
    expect(toWorkloadLines(mapped.drafts)[0]!.id).toBe("line-intake-1");
  });

  it("rejects a model id that is not in the priced list", () => {
    const mapped = toDrafts({ lines: [{ ...validLine, modelId: "openai:gpt-9-imaginary" }] });
    expect(mapped.ok).toBe(false);
    if (mapped.ok) return;
    expect(mapped.detail).toContain("unknown model");
  });

  it("rejects a share outside 0 to 1 rather than clamping it", () => {
    const mapped = toDrafts({ lines: [{ ...validLine, cacheablePrefixShare: 4 }] });
    expect(mapped.ok).toBe(false);
  });

  it("rejects a reply with no lines", () => {
    expect(toDrafts({ lines: [] }).ok).toBe(false);
    expect(toDrafts({ nonsense: true }).ok).toBe(false);
  });
});

describe("the mock provider", () => {
  it("produces a draft with no network and marks the fields it guessed", async () => {
    const result = await createMockProvider().run("about 40k chats a month");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.mock).toBe(true);
    expect(result.drafts[0]!.requestsPerMonth).toBe(40000);
    expect(result.drafts[0]!.inferred).toContain("requestsPerMonth");
  });
});

describe("the groq provider", () => {
  const okFetch = async () => groqReply(JSON.stringify({ lines: [validLine] }));

  it("returns drafts and a non-zero cost on a good reply", async () => {
    const provider = createGroqProvider({ apiKey: "k", fetchImpl: okFetch as unknown as typeof fetch });
    const result = await provider.run("support bot, 40k chats");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.costUsd).toBeGreaterThan(0);
    expect(result.mock).toBe(false);
  });

  it("treats prose where JSON should be as invalid output, not as a crash", async () => {
    const provider = createGroqProvider({
      apiKey: "k",
      fetchImpl: (async () => groqReply("Sure! Here is your workload:")) as unknown as typeof fetch,
    });
    const result = await provider.run("x");
    expect(result).toEqual({ ok: false, reason: "invalid_output", message: INTAKE_FAILURE_MESSAGES.invalid_output });
  });

  it("reports a provider error on a non-200 and on a thrown request", async () => {
    const failing = createGroqProvider({
      apiKey: "k",
      fetchImpl: (async () => jsonResponse({ error: "nope" }, 500)) as unknown as typeof fetch,
    });
    expect((await failing.run("x")).ok).toBe(false);

    const throwing = createGroqProvider({
      apiKey: "k",
      fetchImpl: (async () => {
        throw new Error("network");
      }) as unknown as typeof fetch,
    });
    const result = await throwing.run("x");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toBe("provider_error");
  });
});

describe("limits", () => {
  it("allows the budget then refuses with a retry time", () => {
    const limiter = new SlidingWindowLimiter(2, 60_000);
    expect(limiter.check("ip", 0).allowed).toBe(true);
    expect(limiter.check("ip", 1).allowed).toBe(true);
    const blocked = limiter.check("ip", 2);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    expect(limiter.check("other-ip", 2).allowed).toBe(true);
  });

  it("refuses a call that would take the day past the cap", () => {
    expect(checkCap(0, 0.01).allowed).toBe(true);
    expect(checkCap(DAILY_CAP_USD - 0.001, 0.01).allowed).toBe(false);
    expect(checkCap(DAILY_CAP_USD, 0).allowed).toBe(true);
  });

  it("keeps a day's spend and starts fresh the next day", async () => {
    const store = new InMemorySpendStore();
    const day = new Date("2026-12-19T10:00:00Z");
    await store.record(1.5, day);
    expect(await store.spentTodayUsd(day)).toBeCloseTo(1.5, 9);
    expect(await store.spentTodayUsd(new Date("2026-12-20T00:01:00Z"))).toBe(0);
  });
});

describe("token defaults when the description gives none", () => {
  it("fills typical token counts instead of pricing the line at zero", () => {
    const result = toDrafts({
      lines: [
        {
          label: "support bot",
          modelId: "openai:gpt-6.3-astra",
          requestsPerMonth: 60000,
          avgInputTokens: 0,
          avgOutputTokens: 0,
          taskType: "chat",
          quality: "good-enough",
          cacheablePrefixShare: 0,
          batchableShare: 0,
          inferred: [],
        },
      ],
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.drafts[0]!.avgInputTokens).toBe(1200);
      expect(result.drafts[0]!.avgOutputTokens).toBe(350);
      expect(result.drafts[0]!.inferred).toContain("avgInputTokens");
      expect(result.drafts[0]!.inferred).toContain("avgOutputTokens");
    }
  });

  it("keeps the model's own numbers when it gave them", () => {
    const result = toDrafts({
      lines: [
        {
          label: "tagger",
          modelId: "openai:gpt-6.3-astra",
          requestsPerMonth: 1000,
          avgInputTokens: 900,
          avgOutputTokens: 40,
          taskType: "classification",
          quality: "cheapest",
          cacheablePrefixShare: 0.5,
          batchableShare: 1,
          inferred: ["cacheablePrefixShare"],
        },
      ],
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.drafts[0]!.avgInputTokens).toBe(900);
      expect(result.drafts[0]!.inferred).toEqual(["cacheablePrefixShare"]);
    }
  });
});
