import { randomUUID } from "node:crypto";
import type { Report } from "@/lib/cost/report";
import type { WorkloadLine } from "@/lib/workload/types";

/**
 * Storing a report so it has a URL someone else can open.
 *
 * The public version carries the workload and the numbers, never an email or a
 * company name, because the whole growth loop depends on people being willing to
 * share the link. Rows are written with the service key from a server route, so
 * the anon key is never able to read them directly.
 */

export interface StoredReport {
  id: string;
  createdAt: string;
  workload: WorkloadLine[];
  totals: Report["totals"];
}

export interface ReportStore {
  readonly durable: boolean;
  create(workload: WorkloadLine[], totals: Report["totals"]): Promise<StoredReport>;
  get(id: string): Promise<StoredReport | null>;
}

const ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isReportId(value: string): boolean {
  return ID_PATTERN.test(value);
}

export class InMemoryReportStore implements ReportStore {
  readonly durable = false;
  private readonly reports = new Map<string, StoredReport>();

  async create(workload: WorkloadLine[], totals: Report["totals"]): Promise<StoredReport> {
    const stored: StoredReport = {
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      workload,
      totals,
    };
    this.reports.set(stored.id, stored);
    return stored;
  }

  async get(id: string): Promise<StoredReport | null> {
    return this.reports.get(id) ?? null;
  }
}

interface ReportRow {
  id: string;
  created_at: string;
  workload: WorkloadLine[];
  totals: Report["totals"];
}

export class SupabaseReportStore implements ReportStore {
  readonly durable = true;

  constructor(
    private readonly url: string,
    private readonly key: string,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  private headers(): Record<string, string> {
    return {
      apikey: this.key,
      Authorization: `Bearer ${this.key}`,
      "Content-Type": "application/json",
    };
  }

  async create(workload: WorkloadLine[], totals: Report["totals"]): Promise<StoredReport> {
    const response = await this.fetchImpl(`${this.url}/rest/v1/reports`, {
      method: "POST",
      headers: { ...this.headers(), Prefer: "return=representation" },
      body: JSON.stringify({ workload, totals }),
    });

    if (!response.ok) {
      throw new Error(`report insert failed: HTTP ${response.status}`);
    }

    const rows = (await response.json()) as ReportRow[];
    const row = rows[0];
    if (!row) throw new Error("report insert returned no row");

    return { id: row.id, createdAt: row.created_at, workload: row.workload, totals: row.totals };
  }

  async get(id: string): Promise<StoredReport | null> {
    if (!isReportId(id)) return null;
    const response = await this.fetchImpl(`${this.url}/rest/v1/reports?id=eq.${id}&select=*`, {
      headers: this.headers(),
    });
    if (!response.ok) return null;
    const rows = (await response.json()) as ReportRow[];
    const row = rows[0];
    if (!row) return null;
    return { id: row.id, createdAt: row.created_at, workload: row.workload, totals: row.totals };
  }
}

const memoryStore = new InMemoryReportStore();

export function createReportStore(env: Record<string, string | undefined> = process.env): ReportStore {
  const url = env.SUPABASE_URL?.trim();
  const key = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (url && key) return new SupabaseReportStore(url, key);
  return memoryStore;
}
