import { describe, expect, it } from "vitest";
import { TEST_SENDER, getSenderAddress, isDeliveryLimited } from "@/lib/email/config";
import { isValidEmail, reportEmailBody, sendReportEmail } from "@/lib/email/resend";

describe("sender identity", () => {
  it("falls back to the provider test sender when nothing is configured", () => {
    expect(getSenderAddress({})).toBe(TEST_SENDER);
    expect(isDeliveryLimited({})).toBe(true);
  });

  it("uses a verified sending domain the moment one is configured, with no code change", () => {
    const env = { EMAIL_FROM: "Leanmeter <reports@send.palzy.website>" };
    expect(getSenderAddress(env)).toBe("Leanmeter <reports@send.palzy.website>");
    expect(isDeliveryLimited(env)).toBe(false);
  });

  it("ignores an empty setting rather than sending from an empty address", () => {
    expect(getSenderAddress({ EMAIL_FROM: "   " })).toBe(TEST_SENDER);
  });
});

describe("report email", () => {
  it("carries the report link in both the html and the text part", () => {
    const body = reportEmailBody({ to: "a@b.co", reportUrl: "https://example.com/r/abc", savingsPerMonth: 1200 });
    expect(body.html).toContain("https://example.com/r/abc");
    expect(body.text).toContain("https://example.com/r/abc");
    expect(body.text).toContain("1,200");
  });

  it("rejects an address that is not one, before spending a request", () => {
    expect(isValidEmail("not-an-email")).toBe(false);
    expect(isValidEmail("someone@example.com")).toBe(true);
  });
});

describe("sending", () => {
  it("reports a missing key instead of throwing", async () => {
    const result = await sendReportEmail({ to: "a@b.co", reportUrl: "https://example.com/r/abc" }, { apiKey: "" });
    expect(result).toEqual({ ok: false, reason: "no_key" });
  });

  it("never calls the provider for an invalid address", async () => {
    let called = false;
    const result = await sendReportEmail(
      { to: "nope", reportUrl: "https://example.com/r/abc" },
      {
        apiKey: "test-key",
        fetchImpl: (async () => {
          called = true;
          return new Response("{}", { status: 200 });
        }) as unknown as typeof fetch,
      },
    );
    expect(result).toEqual({ ok: false, reason: "bad_address" });
    expect(called).toBe(false);
  });

  it("returns the provider id on success and a reason on failure", async () => {
    const ok = await sendReportEmail(
      { to: "a@b.co", reportUrl: "https://example.com/r/abc" },
      {
        apiKey: "test-key",
        fetchImpl: (async () =>
          new Response(JSON.stringify({ id: "em_123" }), { status: 200 })) as unknown as typeof fetch,
      },
    );
    expect(ok).toEqual({ ok: true, id: "em_123" });

    const failed = await sendReportEmail(
      { to: "a@b.co", reportUrl: "https://example.com/r/abc" },
      {
        apiKey: "test-key",
        fetchImpl: (async () => new Response("nope", { status: 422 })) as unknown as typeof fetch,
      },
    );
    expect(failed).toEqual({ ok: false, reason: "provider_error", detail: "HTTP 422" });
  });
});
