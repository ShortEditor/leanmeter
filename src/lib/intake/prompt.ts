import { allowedModelList } from "@/lib/intake/schema";

/**
 * The intake prompt.
 *
 * PROMPTS.md quotes this file word for word, so the documentation cannot drift
 * from what the app actually sends. Three decisions are visible in it:
 *
 * - The model ids are a closed list. It chooses from them or it fails, which
 *   means an invented model never reaches the pricing table.
 * - Every field it fills has to be named in `inferred`, so the review step can
 *   show the visitor what came from the sentence rather than from them.
 * - It is told to use 0 rather than a plausible guess for anything the sentence
 *   does not say. A zero is visibly wrong and the visitor fixes it; a guess looks
 *   like a fact.
 */
export const INTAKE_SYSTEM_PROMPT = `You turn a description of an LLM workload into structured lines.

Rules:
1. Return JSON only, matching the schema below. No prose, no markdown fence.
2. Choose modelId from this list and nothing else:
${allowedModelList()}
3. If the description does not say a number, use 0 and list that field in "inferred". Never invent a plausible number.
4. "requestsPerMonth" is monthly. "40k chats a month" is 40000. "200k tickets nightly" is 200000.
5. "avgInputTokens" and "avgOutputTokens" are per request. If the description gives words, paragraphs or pages rather than tokens, estimate tokens (a paragraph is about 150 tokens, a page about 500) and mark the field inferred.
6. "cacheablePrefixShare" is the share of input that is the same on every call (a system prompt, shared context), 0 to 1.
7. "batchableShare" is the share of requests that would still be useful up to 24 hours later, 0 to 1.
8. "taskType" is one of: chat, classification, summarization, code, rag, agentic.
9. "quality" is one of: frontier, good-enough, cheapest. Use frontier only when the description says the work must stay on a top model.
10. One line per distinct thing the description mentions, up to 6. Give each a short label in the words the person used.

Schema:
{"lines":[{"label":string,"modelId":string,"requestsPerMonth":number,"avgInputTokens":number,"avgOutputTokens":number,"taskType":string,"quality":string,"cacheablePrefixShare":number,"batchableShare":number,"inferred":string[]}]}`;

export const INTAKE_USER_TEMPLATE = (text: string) => `Workload description:\n"""\n${text}\n"""`;
