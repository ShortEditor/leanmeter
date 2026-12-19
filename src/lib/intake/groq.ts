import { createMockProvider } from "@/lib/intake/mock";
import { INTAKE_SYSTEM_PROMPT, INTAKE_USER_TEMPLATE } from "@/lib/intake/prompt";
import type { IntakeProvider } from "@/lib/intake/provider";
import { toDrafts } from "@/lib/intake/schema";
import { failure, type IntakeResult } from "@/lib/intake/types";

/**
 * Groq, over its OpenAI-compatible chat completions endpoint.
 *
 * A plain fetch, no SDK: one POST, a JSON body, and a parse. The price constants
 * are the published rates for the default model and are only used to keep the
 * spend counter honest, never to show the visitor a number.
 */

const ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

export const DEFAULT_GROQ_MODEL = "openai/gpt-oss-20b";

/** USD per token, from the provider's published per-1M rates for the default model. */
const PRICE_IN_PER_TOKEN = 0.17 / 1_000_000;
const PRICE_OUT_PER_TOKEN = 0.36 / 1_000_000;

/** A hard ceiling on the reply, so one request cannot run away. */
const MAX_COMPLETION_TOKENS = 900;

export interface GroqOptions {
  apiKey: string;
  model?: string;
  fetchImpl?: typeof fetch;
}

interface GroqUsage {
  prompt_tokens?: number;
  completion_tokens?: number;
}

export function createGroqProvider(options: GroqOptions): IntakeProvider {
  const model = options.model?.trim() || DEFAULT_GROQ_MODEL;
  const doFetch = options.fetchImpl ?? fetch;

  return {
    name: "groq",
    model,
    mock: false,

    estimateCostUsd(inputChars: number) {
      // Rough and deliberately pessimistic: four characters per token in, and a
      // full completion out, so the cap trips before the real spend reaches it.
      const inputTokens = Math.ceil(inputChars / 4);
      return inputTokens * PRICE_IN_PER_TOKEN + MAX_COMPLETION_TOKENS * PRICE_OUT_PER_TOKEN;
    },

    async run(text: string): Promise<IntakeResult> {
      let response: Response;
      try {
        response = await doFetch(ENDPOINT, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${options.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model,
            temperature: 0,
            max_completion_tokens: MAX_COMPLETION_TOKENS,
            // gpt-oss on Groq is a reasoning model: left at its default effort it
            // spends the whole completion budget thinking and the JSON mode
            // validator rejects the empty answer with json_validate_failed. Low
            // effort is enough for extraction and it leaves room for the JSON.
            reasoning_effort: "low",
            response_format: { type: "json_object" },
            messages: [
              { role: "system", content: INTAKE_SYSTEM_PROMPT },
              { role: "user", content: INTAKE_USER_TEMPLATE(text) },
            ],
          }),
        });
      } catch {
        return failure("provider_error");
      }

      if (!response.ok) return failure("provider_error");

      let payload: { choices?: { message?: { content?: string } }[]; usage?: GroqUsage };
      try {
        payload = (await response.json()) as typeof payload;
      } catch {
        return failure("provider_error");
      }

      const content = payload.choices?.[0]?.message?.content;
      if (!content) return failure("provider_error");

      let parsed: unknown;
      try {
        parsed = JSON.parse(content);
      } catch {
        return failure("invalid_output");
      }

      const mapped = toDrafts(parsed);
      if (!mapped.ok) return failure(mapped.reason);

      const usage = payload.usage ?? {};
      const costUsd =
        (usage.prompt_tokens ?? 0) * PRICE_IN_PER_TOKEN + (usage.completion_tokens ?? 0) * PRICE_OUT_PER_TOKEN;

      return {
        ok: true,
        drafts: mapped.drafts,
        provider: "groq",
        model,
        costUsd,
        mock: false,
      };
    },
  };
}

/** The provider the app uses when it has no key: the same pipeline, no model. */
export { createMockProvider };
