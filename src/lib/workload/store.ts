import { DEFAULT_MODEL_ID } from "@/lib/pricing/data";
import { parseWorkload } from "@/lib/workload/schema";
import type { WorkloadLine } from "@/lib/workload/types";

/**
 * The form's state, kept in localStorage and exposed as an external store.
 *
 * This is a store rather than component state plus a save effect on purpose:
 * the browser is the source of truth across reloads, and `useSyncExternalStore`
 * is the one way to read it that neither breaks server rendering nor cascades
 * renders on mount.
 */

export const STORAGE_KEY = "leanmeter.workload.v1";

export type SaveState = "idle" | "saved" | "unavailable";

export interface WorkloadSnapshot {
  lines: WorkloadLine[];
  saveState: SaveState;
}

const FIRST_LINE: WorkloadLine = {
  id: "line-1",
  label: "Chat assistant",
  modelId: DEFAULT_MODEL_ID,
  requestsPerMonth: 0,
  avgInputTokens: 0,
  avgOutputTokens: 0,
  taskType: "chat",
  quality: "good-enough",
  cacheablePrefixShare: 0,
  batchableShare: 0,
};

const SERVER_SNAPSHOT: WorkloadSnapshot = { lines: [FIRST_LINE], saveState: "idle" };

let snapshot: WorkloadSnapshot | null = null;
const listeners = new Set<() => void>();

function readStored(): WorkloadLine[] | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const result = parseWorkload(JSON.parse(raw) as unknown);
    return result.ok && result.data.lines.length > 0 ? result.data.lines : null;
  } catch {
    return null;
  }
}

function write(lines: WorkloadLine[]): SaveState {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ lines }));
    return "saved";
  } catch {
    return "unavailable";
  }
}

function emit() {
  for (const listener of listeners) listener();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The browser snapshot. Cached, because React compares snapshots by identity. */
export function getSnapshot(): WorkloadSnapshot {
  if (snapshot === null) {
    const stored = readStored();
    snapshot = stored ? { lines: stored, saveState: "idle" } : SERVER_SNAPSHOT;
  }
  return snapshot;
}

/** What the server and the first hydration pass render: no storage, one blank line. */
export function getServerSnapshot(): WorkloadSnapshot {
  return SERVER_SNAPSHOT;
}

export function setLines(next: WorkloadLine[]): void {
  snapshot = { lines: next, saveState: write(next) };
  emit();
}

let lineCounter = 1;

export function createLine(): WorkloadLine {
  lineCounter += 1;
  return { ...FIRST_LINE, id: `line-${lineCounter}` };
}

export function resetWorkload(): void {
  lineCounter += 1;
  setLines([{ ...FIRST_LINE, id: `line-${lineCounter}` }]);
}

export { FIRST_LINE };
