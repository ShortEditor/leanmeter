/**
 * Who the transactional email comes from.
 *
 * One setting, read from the environment, so the sending identity is a
 * deployment decision and not a code change. Until a domain is verified with
 * the provider, the provider's own test sender is the only address it will
 * accept, and it only delivers to the account owner. `isDeliveryLimited()`
 * reports that so the UI can say so plainly instead of pretending a visitor
 * will receive anything.
 */

/** Resend's test sender. It delivers only to the account owner's own address. */
export const TEST_SENDER = "Leanmeter <onboarding@resend.dev>";

export function getSenderAddress(env: Record<string, string | undefined> = process.env): string {
  const configured = env.EMAIL_FROM?.trim();
  return configured && configured.length > 0 ? configured : TEST_SENDER;
}

export function isDeliveryLimited(env: Record<string, string | undefined> = process.env): boolean {
  return getSenderAddress(env).includes("resend.dev");
}

/** The sentence the report page shows while delivery is limited. */
export const LIMITED_DELIVERY_NOTICE =
  "Email delivery is limited in this deployment: no sending domain is verified yet, so the email only reaches the account owner. The report link works for anyone.";
