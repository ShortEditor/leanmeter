import { NextResponse } from "next/server";
import { createIntakeProvider } from "@/lib/intake";
import { failure } from "@/lib/intake/types";
import { intakeLimiter } from "@/lib/limits/rate";
import { DAILY_CAP_USD, checkCap, createSpendStore } from "@/lib/limits/spend";

/**
 * The only route that spends money.
 *
 * Order of checks matters: rate limit, then input length, then the daily cap,
 * and only then the model. A request that cannot be served costs nothing.
 */

export const runtime = "nodejs";

export const MAX_INPUT_CHARS = 1_200;

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return first && first.length > 0 ? first : "unknown";
}

export async function POST(request: Request) {
  const rate = intakeLimiter.check(clientKey(request));
  if (!rate.allowed) {
    return NextResponse.json(failure("rate_limited"), {
      status: 429,
      headers: { "Retry-After": String(rate.retryAfterSeconds) },
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(failure("too_long"), { status: 400 });
  }

  const text = typeof (body as { text?: unknown })?.text === "string" ? (body as { text: string }).text.trim() : "";
  if (text.length === 0) {
    return NextResponse.json(failure("invalid_output"), { status: 400 });
  }
  if (text.length > MAX_INPUT_CHARS) {
    return NextResponse.json(failure("too_long"), { status: 413 });
  }

  const provider = createIntakeProvider();
  const store = createSpendStore();

  const estimate = provider.estimateCostUsd(text.length);
  const spent = await store.spentTodayUsd();
  const cap = checkCap(spent, estimate, DAILY_CAP_USD);
  if (!cap.allowed) {
    return NextResponse.json(
      { ...failure("cap_reached"), spentUsd: cap.spentUsd, capUsd: DAILY_CAP_USD, durable: store.durable },
      { status: 429 },
    );
  }

  const result = await provider.run(text);

  if (result.ok) {
    if (result.costUsd > 0) await store.record(result.costUsd);
    return NextResponse.json({ ...result, durable: store.durable }, { status: 200 });
  }

  const status = result.reason === "invalid_output" ? 422 : 502;
  return NextResponse.json(result, { status });
}
