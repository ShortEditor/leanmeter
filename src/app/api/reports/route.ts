import { NextResponse } from "next/server";
import { buildReport } from "@/lib/cost/report";
import { MODELS } from "@/lib/pricing/data";
import { createReportStore } from "@/lib/reports/store";
import { tierLookup } from "@/lib/tiers/data";
import { parseWorkload } from "@/lib/workload/schema";

export const runtime = "nodejs";

/**
 * Save a report and hand back its public id.
 *
 * The totals are recomputed here from the workload rather than trusted from the
 * client, so a shared link can never show a saving the engine did not produce.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, reason: "bad_json" }, { status: 400 });
  }

  const parsed = parseWorkload(body);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, reason: "invalid_workload", errors: parsed.errors }, { status: 422 });
  }

  const report = buildReport(parsed.data.lines, { models: MODELS, tiers: tierLookup });
  const store = createReportStore();

  try {
    const stored = await store.create(parsed.data.lines, report.totals);
    return NextResponse.json({ ok: true, id: stored.id, durable: store.durable }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, reason: "store_error" }, { status: 503 });
  }
}
