/**
 * The shape of a workload the visitor describes.
 *
 * Everything the cost engine needs lives here, and nothing that only the UI
 * needs does. That keeps the engine testable without React.
 */

export const TASK_TYPES = [
  "chat",
  "classification",
  "summarization",
  "code",
  "rag",
  "agentic",
] as const;

export type TaskType = (typeof TASK_TYPES)[number];

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  chat: "Chat / assistant",
  classification: "Classification or extraction",
  summarization: "Summarisation",
  code: "Code generation",
  rag: "RAG / question answering",
  agentic: "Agentic / multi-step",
};

/**
 * How much quality the visitor needs on a line. This is the only input that
 * moves a line between quality tiers, so it has to be a plain statement the
 * visitor can make about their own product.
 */
export const QUALITY_REQUIREMENTS = [
  "frontier",
  "good-enough",
  "cheapest",
] as const;

export type QualityRequirement = (typeof QUALITY_REQUIREMENTS)[number];

export const QUALITY_LABELS: Record<QualityRequirement, string> = {
  frontier: "Must stay frontier",
  "good-enough": "Good enough is fine",
  cheapest: "Cheapest that works",
};

export interface WorkloadLine {
  /** Stable id, used as the React key and as the report's line reference. */
  id: string;
  /** What this line does, in the visitor's own words. */
  label: string;
  /** Model id from the pricing table, e.g. "openai:gpt-6.2-sol". */
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  quality: QualityRequirement;
  /** 0..1 share of input tokens that repeat on every request (system prompt, shared context). */
  cacheablePrefixShare: number;
  /** 0..1 share of requests that could wait up to 24 hours for a batch result. */
  batchableShare: number;
}

export interface Workload {
  lines: WorkloadLine[];
}
