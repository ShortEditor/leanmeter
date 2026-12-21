import { z } from "zod";
import type { TaskType } from "@/lib/workload/types";
import { MODELS } from "@/lib/pricing/data";
import { QUALITY_REQUIREMENTS, TASK_TYPES, type WorkloadLine } from "@/lib/workload/types";
import type { IntakeDraft } from "@/lib/intake/types";

/**
 * What the model is allowed to return, and how it becomes form state.
 *
 * The model never returns a price, a cost or a recommendation: it returns the
 * fields a person would have typed into the form. Anything that does not fit
 * this schema is rejected outright rather than repaired, because a repaired
 * number is a number nobody typed and nobody checked.
 */

export const llmLineSchema = z.object({
  label: z.string().trim().min(1).max(80),
  modelId: z.string().min(1),
  requestsPerMonth: z.number().min(0).max(500_000_000),
  avgInputTokens: z.number().min(0).max(2_000_000),
  avgOutputTokens: z.number().min(0).max(2_000_000),
  taskType: z.enum(TASK_TYPES),
  quality: z.enum(QUALITY_REQUIREMENTS),
  cacheablePrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
  inferred: z.array(z.string()).max(12).optional(),
});

export const llmResponseSchema = z.object({
  lines: z.array(llmLineSchema).min(1).max(6),
});

export type LlmLine = z.infer<typeof llmLineSchema>;

const KNOWN_MODEL_IDS = new Set(MODELS.map((model) => model.id));

/** The model ids the prompt is allowed to choose from, as a compact list. */
export function allowedModelList(): string {
  return MODELS.map((model) => `${model.id} (${model.name})`).join(", ");
}

/**
 * Token counts the model did not give us.
 *
 * A plain-English description often has the request count and nothing about
 * tokens, and a line with zero tokens prices at zero, which makes the whole
 * report look broken. These are typical shapes for each kind of line, applied
 * only when the model left the field empty, and marked as inferred so the
 * visitor sees that they are a starting point rather than something they said.
 */
const TOKEN_DEFAULTS: Record<TaskType, { input: number; output: number }> = {
  chat: { input: 1200, output: 350 },
  classification: { input: 900, output: 40 },
  summarization: { input: 3000, output: 400 },
  code: { input: 2000, output: 700 },
  rag: { input: 4000, output: 400 },
  agentic: { input: 2500, output: 800 },
};

export type MapResult =
  | { ok: true; drafts: IntakeDraft[] }
  | { ok: false; reason: "invalid_output"; detail: string };

/**
 * Validate a parsed model reply and turn it into drafts.
 *
 * A model id we do not price is a hard failure, not a silent substitution: the
 * whole point of the closed list is that an invented model cannot reach the
 * pricing table.
 */
export function toDrafts(parsed: unknown): MapResult {
  const result = llmResponseSchema.safeParse(parsed);
  if (!result.success) {
    return { ok: false, reason: "invalid_output", detail: result.error.issues[0]?.message ?? "schema" };
  }

  const drafts: IntakeDraft[] = [];
  for (const [index, line] of result.data.lines.entries()) {
    if (!KNOWN_MODEL_IDS.has(line.modelId)) {
      return { ok: false, reason: "invalid_output", detail: `unknown model ${line.modelId}` };
    }
    const fallback = TOKEN_DEFAULTS[line.taskType as TaskType] ?? TOKEN_DEFAULTS.chat;
    const inputTokens = Math.round(line.avgInputTokens) > 0 ? Math.round(line.avgInputTokens) : fallback.input;
    const outputTokens = Math.round(line.avgOutputTokens) > 0 ? Math.round(line.avgOutputTokens) : fallback.output;
    const inferred = new Set(line.inferred ?? []);
    if (Math.round(line.avgInputTokens) === 0) inferred.add("avgInputTokens");
    if (Math.round(line.avgOutputTokens) === 0) inferred.add("avgOutputTokens");

    const draft: IntakeDraft = {
      id: `intake-${index + 1}`,
      label: line.label,
      modelId: line.modelId,
      requestsPerMonth: Math.round(line.requestsPerMonth),
      avgInputTokens: inputTokens,
      avgOutputTokens: outputTokens,
      taskType: line.taskType,
      quality: line.quality,
      cacheablePrefixShare: line.cacheablePrefixShare,
      batchableShare: line.batchableShare,
      inferred: [...inferred],
    };
    drafts.push(draft);
  }

  return { ok: true, drafts };
}

export function toWorkloadLines(drafts: readonly IntakeDraft[]): WorkloadLine[] {
  return drafts.map((draft, index) => {
    const { inferred: _inferred, ...line } = draft;
    return { ...line, id: `line-intake-${index + 1}` };
  });
}
