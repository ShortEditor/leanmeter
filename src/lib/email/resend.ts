import { getSenderAddress } from "@/lib/email/config";

/**
 * Sending the report link.
 *
 * Plain fetch rather than the provider SDK: one POST, no dependency, and the
 * request is small enough to read in full. Everything that can fail returns a
 * reason instead of throwing, because the caller's job is to show the user a
 * working link either way.
 */

export interface EmailMessage {
  to: string;
  reportUrl: string;
  savingsPerMonth?: number;
}

export type EmailResult =
  | { ok: true; id: string }
  | { ok: false; reason: "no_key" | "bad_address" | "provider_error"; detail?: string };

export interface EmailDeps {
  apiKey?: string;
  fetchImpl?: typeof fetch;
  env?: Record<string, string | undefined>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(address: string): boolean {
  return EMAIL_PATTERN.test(address.trim());
}

export function reportEmailBody(message: EmailMessage): { subject: string; html: string; text: string } {
  const savings =
    typeof message.savingsPerMonth === "number"
      ? `Your report shows ${Math.round(message.savingsPerMonth).toLocaleString("en-US")} dollars a month on the table.`
      : "Your report is ready.";

  return {
    subject: "Your Leanmeter report",
    text: `${savings}\n\n${message.reportUrl}\n\nThis link works for anyone you share it with.`,
    html: `<p>${savings}</p><p><a href="${message.reportUrl}">Open your report</a></p><p>This link works for anyone you share it with.</p>`,
  };
}

export async function sendReportEmail(message: EmailMessage, deps: EmailDeps = {}): Promise<EmailResult> {
  const apiKey = deps.apiKey ?? deps.env?.RESEND_API_KEY ?? process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, reason: "no_key" };
  if (!isValidEmail(message.to)) return { ok: false, reason: "bad_address" };

  const doFetch = deps.fetchImpl ?? fetch;
  const body = reportEmailBody(message);

  try {
    const response = await doFetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: getSenderAddress(deps.env),
        to: [message.to.trim()],
        subject: body.subject,
        html: body.html,
        text: body.text,
      }),
    });

    if (!response.ok) {
      return { ok: false, reason: "provider_error", detail: `HTTP ${response.status}` };
    }

    const payload = (await response.json()) as { id?: string };
    return payload.id ? { ok: true, id: payload.id } : { ok: false, reason: "provider_error", detail: "no id" };
  } catch (error) {
    return { ok: false, reason: "provider_error", detail: error instanceof Error ? error.message : "unknown" };
  }
}
