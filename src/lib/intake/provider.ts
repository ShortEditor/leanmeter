import type { IntakeResult } from "@/lib/intake/types";

/**
 * The one seam between the app and a model provider.
 *
 * Everything above this interface is our code, tested against the mock. Swapping
 * Groq for anything else, or turning the feature off entirely, is a change here
 * and nowhere else. That is what makes "the tool still works with the AI turned
 * off" a property of the design rather than a hope.
 */
export interface IntakeProvider {
  readonly name: string;
  readonly model: string;
  /** True when no real model is called. */
  readonly mock: boolean;
  /** Estimated USD for the last call, used by the spend cap. */
  estimateCostUsd(inputChars: number): number;
  run(text: string): Promise<IntakeResult>;
}

export type ProviderName = "groq" | "mock";

export function resolveProviderName(env: Record<string, string | undefined> = process.env): ProviderName {
  const configured = (env.INTAKE_PROVIDER ?? "").trim().toLowerCase();
  if (configured === "groq") return "groq";
  if (configured === "mock") return "mock";
  // No explicit choice: use the real provider only when there is a key for it.
  return env.GROQ_API_KEY ? "groq" : "mock";
}
