import { parseWorkload } from "@/lib/workload/schema";
import type { Workload } from "@/lib/workload/types";

/**
 * Form persistence.
 *
 * The brief asks for form state to survive a reload. localStorage is the honest
 * answer for that: no account, no cookie banner, nothing sent anywhere. The
 * payload is versioned so a later shape change can be discarded instead of
 * crashing someone's half-filled form.
 */

export const STORAGE_KEY = "leanmeter.workload.v1";

export function loadWorkload(storage: Storage): Workload | null {
  let raw: string | null = null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;

  try {
    const parsed: unknown = JSON.parse(raw);
    const result = parseWorkload(parsed);
    return result.ok ? result.data : null;
  } catch {
    return null;
  }
}

export function saveWorkload(storage: Storage, workload: Workload): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(workload));
    return true;
  } catch {
    // Private mode, or the quota is full. The form still works, it just forgets.
    return false;
  }
}

export function clearWorkload(storage: Storage): void {
  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to do: the caller only wants the form blank.
  }
}
