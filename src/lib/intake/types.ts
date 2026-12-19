import type { WorkloadLine } from "@/lib/workload/types";

/** A workload line the model proposed, plus which of its fields were inferred. */
export type IntakeDraft = WorkloadLine & { inferred: string[] };

export type IntakeFailureReason =
  | "no_key"
  | "too_long"
  | "rate_limited"
  | "cap_reached"
  | "provider_error"
  | "invalid_output";

export interface IntakeSuccess {
  ok: true;
  drafts: IntakeDraft[];
  provider: string;
  model: string;
  costUsd: number;
  /** Set when the answer came from the mock rather than a real model. */
  mock: boolean;
}

export interface IntakeFailure {
  ok: false;
  reason: IntakeFailureReason;
  /** The sentence the visitor sees. Written once, here, so the API and the UI agree. */
  message: string;
}

export type IntakeResult = IntakeSuccess | IntakeFailure;

export const INTAKE_FAILURE_MESSAGES: Record<IntakeFailureReason, string> = {
  no_key: "The plain-English reader is switched off in this deployment. The manual form below does everything it does.",
  too_long:
    "That description is too long to read in one go. Trim it to a few sentences, or fill the form in directly.",
  rate_limited: "That is a lot of tries in a short time. Give it a few minutes, or use the manual form.",
  cap_reached:
    "The daily limit for the plain-English reader has been reached, so it is off until midnight UTC. Everything else still works: fill the form in and the report is identical.",
  provider_error: "The plain-English reader did not answer. The manual form below is the same tool without it.",
  invalid_output:
    "The plain-English reader came back with something that did not fit the form. Rather than guess, it stopped. Use the manual form below.",
};

export function failure(reason: IntakeFailureReason): IntakeFailure {
  return { ok: false, reason, message: INTAKE_FAILURE_MESSAGES[reason] };
}
