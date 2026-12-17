import { z } from "zod";
import { QUALITY_REQUIREMENTS, TASK_TYPES, type Workload } from "@/lib/workload/types";

/**
 * The single schema every workload has to satisfy.
 *
 * The manual form validates against it, and so does anything an LLM hands back
 * in the plain-English intake. One schema means the two paths cannot drift.
 */

export const workloadLineSchema = z.object({
  id: z.string().min(1),
  label: z.string().trim().min(1, "Give this line a name").max(80),
  modelId: z.string().min(1, "Pick a model"),
  requestsPerMonth: z.number().int().min(0).max(500_000_000),
  avgInputTokens: z.number().int().min(0).max(2_000_000),
  avgOutputTokens: z.number().int().min(0).max(2_000_000),
  taskType: z.enum(TASK_TYPES),
  quality: z.enum(QUALITY_REQUIREMENTS),
  cacheablePrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
});

export const workloadSchema = z.object({
  lines: z.array(workloadLineSchema).min(1, "Add at least one workload line").max(20),
});

export type WorkloadLineInput = z.infer<typeof workloadLineSchema>;
export type WorkloadInput = z.infer<typeof workloadSchema>;

export function parseWorkload(input: unknown): { ok: true; data: Workload } | { ok: false; errors: string[] } {
  const result = workloadSchema.safeParse(input);
  if (result.success) {
    return { ok: true, data: { lines: result.data.lines } };
  }
  return {
    ok: false,
    errors: result.error.issues.map((issue) => {
      const path = issue.path.join(".");
      return path ? `${path}: ${issue.message}` : issue.message;
    }),
  };
}
