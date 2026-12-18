import type { TaskType } from "@/lib/workload/types";

/**
 * Routing: sending the easy share of a line's traffic to a small model and
 * leaving the rest where it is.
 *
 * The split is the whole argument, so it is a table rather than a constant. The
 * share is the proportion of requests a task type can plausibly answer with a
 * small model without the user noticing:
 *
 * - Classification and extraction: the task is narrow and the answer is easy to
 *   spot-check, so most of it routes. This is also the one case where a provider
 *   explicitly positions a small model for the job (Anthropic's Haiku line).
 * - Summarisation and RAG: roughly half. Short or routine documents route; long
 *   or ambiguous ones need the bigger model.
 * - Chat: a third. Greetings, acknowledgements and status questions are common,
 *   but a third is a guess and it is meant to be argued with.
 * - Code generation and agentic work: very little. A wrong step is expensive and
 *   hard to detect after the fact, so routing is limited to the trivial tail.
 *
 * A line that must stay frontier routes nothing: if every request has to meet
 * that bar, no request is allowed to drop below it.
 */
export const ROUTING_EASY_SHARE: Record<TaskType, number> = {
  classification: 0.85,
  summarization: 0.5,
  rag: 0.4,
  chat: 0.3,
  code: 0.15,
  agentic: 0.05,
};

export const ROUTING_RATIONALE =
  "Share of requests a small model can answer without the user noticing, by task type. Conservative on purpose: a wrong routed request costs more than the tokens it saved.";

export function routingShareFor(line: { taskType: TaskType; quality: string }): number {
  if (line.quality === "frontier") return 0;
  return ROUTING_EASY_SHARE[line.taskType];
}
