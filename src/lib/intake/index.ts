import { createGroqProvider, DEFAULT_GROQ_MODEL } from "@/lib/intake/groq";
import { createMockProvider } from "@/lib/intake/mock";
import { resolveProviderName, type IntakeProvider } from "@/lib/intake/provider";

/**
 * Choose the provider once, from the environment, and hand back something that
 * always works. A missing key is not an error state here: it is the mock.
 */
export function createIntakeProvider(env: Record<string, string | undefined> = process.env): IntakeProvider {
  const name = resolveProviderName(env);
  if (name === "groq" && env.GROQ_API_KEY) {
    return createGroqProvider({ apiKey: env.GROQ_API_KEY, model: env.INTAKE_MODEL ?? DEFAULT_GROQ_MODEL });
  }
  return createMockProvider();
}

export * from "@/lib/intake/types";
export { createMockProvider, createGroqProvider };
