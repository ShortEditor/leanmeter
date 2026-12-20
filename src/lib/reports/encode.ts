import { parseWorkload } from "@/lib/workload/schema";
import type { WorkloadLine } from "@/lib/workload/types";

/**
 * A report that lives in its own URL.
 *
 * Storing a report needs a database, and a database is one more thing that can be
 * down when someone opens a link. Encoding the workload into the link itself
 * means a shared report always works, costs nothing to keep, and stores nothing
 * about anyone. The totals are never encoded: the page recomputes them from the
 * workload, so a link cannot be edited to show a saving the engine did not
 * produce.
 */

const VERSION = 1;

function toBase64Url(value: string): string {
  return Buffer.from(value, "utf8").toString("base64url");
}

function fromBase64Url(value: string): string {
  return Buffer.from(value, "base64url").toString("utf8");
}

export function encodeWorkload(lines: readonly WorkloadLine[]): string {
  const payload = { v: VERSION, w: lines.map((line) => ({ ...line })) };
  return toBase64Url(JSON.stringify(payload));
}

export function decodeWorkload(token: string): WorkloadLine[] | null {
  // A long, url-safe token only; anything else is not ours.
  if (!/^[A-Za-z0-9_-]{20,4000}$/.test(token)) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(fromBase64Url(token));
  } catch {
    return null;
  }

  if (typeof parsed !== "object" || parsed === null) return null;
  const payload = parsed as { v?: unknown; w?: unknown };
  if (payload.v !== VERSION) return null;

  const result = parseWorkload({ lines: payload.w });
  return result.ok ? result.data.lines : null;
}
