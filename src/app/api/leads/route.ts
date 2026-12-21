import { NextResponse } from "next/server";
import { isDeliveryLimited } from "@/lib/email/config";
import { sendReportEmail } from "@/lib/email/resend";
import { leadLimiter, parseLead } from "@/lib/leads/capture";
import { createLeadStore } from "@/lib/leads/store";

export const runtime = "nodejs";

/**
 * Capture a lead.
 *
 * Order matters: validate, then rate-limit, then store, then send. Storing
 * before sending means a provider outage never loses the address, and sending
 * last means a failed message does not have to be rolled back.
 *
 * The reply says exactly what happened, including the deployment's own limit:
 * when the sending domain is not verified, `deliveryLimited` is true and the
 * visitor is told the link is on their screen rather than in their inbox.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, reason: "bad_json" }, { status: 400 });
  }

  const parsed = parseLead(body);
  if (!parsed.ok) {
    if (parsed.reason === "bot") {
      // Same shape as success, so a script learns nothing from the reply.
      return NextResponse.json({ ok: true, stored: true, emailed: false, deliveryLimited: true }, { status: 201 });
    }
    return NextResponse.json({ ok: false, reason: parsed.reason }, { status: 422 });
  }

  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const address = forwarded.split(",")[0]?.trim() || "unknown";
  const limit = leadLimiter.check(address);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, reason: "rate_limited", retryAfterSeconds: limit.retryAfterSeconds },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  const store = createLeadStore();
  try {
    await store.save(parsed.lead);
  } catch {
    return NextResponse.json({ ok: false, reason: "store_error" }, { status: 503 });
  }

  const sent = await sendReportEmail({
    to: parsed.lead.email,
    reportUrl: parsed.lead.reportUrl,
    savingsPerMonth: parsed.lead.savingsPerMonth ?? undefined,
  });

  return NextResponse.json(
    {
      ok: true,
      stored: true,
      durable: store.durable,
      emailed: sent.ok,
      emailReason: sent.ok ? null : sent.reason,
      deliveryLimited: isDeliveryLimited(),
    },
    { status: 201 },
  );
}
