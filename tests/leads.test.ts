import { describe, expect, it } from "vitest";
import { leadLimiter, parseLead } from "@/lib/leads/capture";
import { InMemoryLeadStore, SupabaseLeadStore, createLeadStore } from "@/lib/leads/store";

const good = {
  email: "engineer@example.com",
  reportUrl: "https://leanmeter.vercel.app/r/abc123",
  savingsPerMonth: 4200,
};

describe("the lead form's validation", () => {
  it("accepts a normal address and a normal report link", () => {
    const result = parseLead(good);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.lead.email).toBe("engineer@example.com");
      expect(result.lead.source).toBe("report");
    }
  });

  it("trims the address rather than storing the spaces", () => {
    const result = parseLead({ ...good, email: "  engineer@example.com  " });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.lead.email).toBe("engineer@example.com");
  });

  it("refuses something that is not an address, before any row is written", () => {
    for (const email of ["", "nope", "a@b", "two@@example.com", "no spaces@example.com"]) {
      const result = parseLead({ ...good, email });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.reason).toBe("bad_email");
    }
  });

  it("refuses an address longer than an address can be", () => {
    const result = parseLead({ ...good, email: `${"a".repeat(250)}@example.com` });
    expect(result.ok).toBe(false);
  });

  it("refuses a report link that is not a link", () => {
    const result = parseLead({ ...good, reportUrl: "javascript:alert(1)" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("bad_report_url");
  });

  it("treats a filled honeypot as a bot and says nothing useful back", () => {
    const result = parseLead({ ...good, company: "Acme" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("bot");
  });

  it("keeps a negative or missing saving as no saving, not as zero", () => {
    const missing = parseLead({ ...good, savingsPerMonth: undefined });
    expect(missing.ok).toBe(true);
    if (missing.ok) expect(missing.lead.savingsPerMonth).toBeNull();

    const negative = parseLead({ ...good, savingsPerMonth: -1 });
    expect(negative.ok).toBe(true);
    if (negative.ok) expect(negative.lead.savingsPerMonth).toBeNull();
  });
});

describe("the lead rate limit", () => {
  it("allows three an hour and then refuses with a retry time", () => {
    leadLimiter.reset();
    const now = 1_000_000;
    expect(leadLimiter.check("1.2.3.4", now).allowed).toBe(true);
    expect(leadLimiter.check("1.2.3.4", now + 1).allowed).toBe(true);
    expect(leadLimiter.check("1.2.3.4", now + 2).allowed).toBe(true);

    const fourth = leadLimiter.check("1.2.3.4", now + 3);
    expect(fourth.allowed).toBe(false);
    expect(fourth.retryAfterSeconds).toBeGreaterThan(3500);
  });

  it("counts each address separately", () => {
    leadLimiter.reset();
    for (let i = 0; i < 3; i += 1) leadLimiter.check("5.6.7.8", 1_000_000 + i);
    expect(leadLimiter.check("5.6.7.8", 1_000_001).allowed).toBe(false);
    expect(leadLimiter.check("9.9.9.9", 1_000_001).allowed).toBe(true);
  });
});

describe("storing a lead", () => {
  it("writes the address, the report and the saving", async () => {
    const store = new InMemoryLeadStore();
    const lead = await store.save({ ...good, email: " Engineer@Example.com " });
    expect(lead.email).toBe("engineer@example.com");
    expect(lead.reportUrl).toBe(good.reportUrl);
    expect(lead.savingsPerMonth).toBe(4200);
    expect(store.all()).toHaveLength(1);
  });

  it("says it is not durable when the database is not configured", () => {
    const store = createLeadStore({});
    expect(store.durable).toBe(false);
  });

  it("uses the database when it is configured, and says so", () => {
    const store = createLeadStore({ SUPABASE_URL: "https://x.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "k" });
    expect(store.durable).toBe(true);
  });

  it("reports a failed write instead of pretending the lead was kept", async () => {
    const failing = new SupabaseLeadStore(
      "https://x.supabase.co",
      "k",
      (async () => new Response("no", { status: 500 })) as unknown as typeof fetch,
    );
    await expect(failing.save(good)).rejects.toThrow(/500/);
  });
});
