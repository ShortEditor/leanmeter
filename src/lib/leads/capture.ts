import { isValidEmail } from "@/lib/email/resend";
import { SlidingWindowLimiter } from "@/lib/limits/rate";

/**
 * What the lead form accepts.
 *
 * Three refusals, and each one has a sentence the visitor sees:
 *
 * - an address that is not an address, because a typo is the most common way
 *   this form is filled in wrongly and a silent failure wastes the visit;
 * - the honeypot field, which is a field a browser will not fill and a script
 *   will, so a filled one is a bot and gets the same reply as success so it has
 *   nothing to tune against;
 * - more than three submissions from one address in an hour, because the
 *   endpoint writes a row and sends a message and both cost something.
 */

export interface LeadInput {
  email: string;
  reportUrl: string;
  savingsPerMonth?: number | null;
  source?: "report" | "shared-report";
  /** A field a human never sees and never fills. */
  company?: string;
}

export type LeadValidation =
  | { ok: true; lead: Required<Pick<LeadInput, "email" | "reportUrl">> & LeadInput }
  | { ok: false; reason: "bad_email" | "bad_report_url" | "bot" };

const MAX_EMAIL = 254;
const MAX_URL = 2048;

export function parseLead(body: unknown): LeadValidation {
  if (typeof body !== "object" || body === null) return { ok: false, reason: "bad_email" };
  const raw = body as Record<string, unknown>;

  // The honeypot is checked first: a bot should not learn which field gave it away.
  if (typeof raw.company === "string" && raw.company.trim().length > 0) {
    return { ok: false, reason: "bot" };
  }

  const email = typeof raw.email === "string" ? raw.email.trim() : "";
  if (email.length === 0 || email.length > MAX_EMAIL || !isValidEmail(email)) {
    return { ok: false, reason: "bad_email" };
  }

  const reportUrl = typeof raw.reportUrl === "string" ? raw.reportUrl.trim() : "";
  if (reportUrl.length === 0 || reportUrl.length > MAX_URL || !/^https?:\/\//.test(reportUrl)) {
    return { ok: false, reason: "bad_report_url" };
  }

  const savings = raw.savingsPerMonth;
  const savingsPerMonth =
    typeof savings === "number" && Number.isFinite(savings) && savings >= 0 ? savings : null;

  return {
    ok: true,
    lead: {
      email,
      reportUrl,
      savingsPerMonth,
      source: raw.source === "shared-report" ? "shared-report" : "report",
    },
  };
}

/** Three leads an hour per address: enough for a real person, useless for a script. */
export const leadLimiter = new SlidingWindowLimiter(3, 60 * 60 * 1000);
