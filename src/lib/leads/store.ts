import { randomUUID } from "node:crypto";

/**
 * Storing a lead.
 *
 * The brief asks for lead capture with real backend storage, so the address a
 * visitor types is written down somewhere that survives the request, and the
 * store says whether it is durable or not. A table that is not configured is
 * reported as not configured rather than silently pretending to keep anything.
 *
 * No IP address and no user agent are stored. The address and the report it
 * belongs to are all the product needs.
 */

export interface Lead {
  id: string;
  email: string;
  reportUrl: string;
  savingsPerMonth: number | null;
  source: "report" | "shared-report";
  createdAt: string;
}

export interface NewLead {
  email: string;
  reportUrl: string;
  savingsPerMonth?: number | null;
  source?: Lead["source"];
}

export interface LeadStore {
  readonly durable: boolean;
  save(lead: NewLead): Promise<Lead>;
}

export class InMemoryLeadStore implements LeadStore {
  readonly durable = false;
  private readonly leads: Lead[] = [];

  async save(input: NewLead): Promise<Lead> {
    const lead: Lead = {
      id: randomUUID(),
      email: input.email.trim().toLowerCase(),
      reportUrl: input.reportUrl,
      savingsPerMonth: input.savingsPerMonth ?? null,
      source: input.source ?? "report",
      createdAt: new Date().toISOString(),
    };
    this.leads.push(lead);
    return lead;
  }

  /** Only used by the tests, so a suite can see what was written. */
  all(): Lead[] {
    return [...this.leads];
  }
}

export class SupabaseLeadStore implements LeadStore {
  readonly durable = true;

  constructor(
    private readonly url: string,
    private readonly key: string,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  async save(input: NewLead): Promise<Lead> {
    const lead: Lead = {
      id: randomUUID(),
      email: input.email.trim().toLowerCase(),
      reportUrl: input.reportUrl,
      savingsPerMonth: input.savingsPerMonth ?? null,
      source: input.source ?? "report",
      createdAt: new Date().toISOString(),
    };

    const response = await this.fetchImpl(`${this.url}/rest/v1/leads`, {
      method: "POST",
      headers: {
        apikey: this.key,
        Authorization: `Bearer ${this.key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        id: lead.id,
        email: lead.email,
        report_url: lead.reportUrl,
        savings_per_month: lead.savingsPerMonth,
        source: lead.source,
        created_at: lead.createdAt,
      }),
    });

    if (!response.ok) throw new Error(`lead store responded ${response.status}`);
    return lead;
  }
}

let memoryStore: InMemoryLeadStore | null = null;

export function createLeadStore(env: Record<string, string | undefined> = process.env): LeadStore {
  const url = env.SUPABASE_URL?.trim();
  const key = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (url && key) return new SupabaseLeadStore(url, key);
  memoryStore ??= new InMemoryLeadStore();
  return memoryStore;
}

/** The SQL that has to exist before the durable store will accept a write. */
export const LEADS_TABLE_SQL = `create table if not exists public.leads (
  id uuid primary key,
  email text not null,
  report_url text not null,
  savings_per_month numeric,
  source text not null,
  created_at timestamptz not null default now()
);
alter table public.leads enable row level security;`;
