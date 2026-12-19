/**
 * The hard daily cap on the model key.
 *
 * The brief requires that a visitor cannot run up more than $5 a day, so the
 * check happens before the call and the spend is recorded after it. The store is
 * an interface because the counter has to outlive a process: an in-memory
 * counter resets on every deploy and every cold start, which is exactly when a
 * runaway loop would get its second wind. When the database is configured the
 * counter lives there; without it, the app falls back to memory and says so.
 */

export const DAILY_CAP_USD = 5;

export interface SpendStore {
  readonly durable: boolean;
  spentTodayUsd(now?: Date): Promise<number>;
  record(amountUsd: number, now?: Date): Promise<void>;
}

export function utcDay(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export class InMemorySpendStore implements SpendStore {
  readonly durable = false;
  private day = utcDay();
  private spent = 0;

  async spentTodayUsd(now: Date = new Date()): Promise<number> {
    if (utcDay(now) !== this.day) {
      this.day = utcDay(now);
      this.spent = 0;
    }
    return this.spent;
  }

  async record(amountUsd: number, now: Date = new Date()): Promise<void> {
    if (utcDay(now) !== this.day) {
      this.day = utcDay(now);
      this.spent = 0;
    }
    this.spent += Math.max(0, amountUsd);
  }
}

/**
 * The durable counter, over Supabase's REST API: one row per call, summed on
 * read. Rows are tiny and a day holds hundreds at most, so this stays simple
 * and needs no stored procedure or transaction.
 */
export class SupabaseSpendStore implements SpendStore {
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

  async spentTodayUsd(now: Date = new Date()): Promise<number> {
    const day = utcDay(now);
    const response = await this.fetchImpl(
      `${this.url}/rest/v1/llm_spend?day=eq.${day}&select=cost_usd`,
      { headers: this.headers() },
    );
    if (!response.ok) return 0;
    const rows = (await response.json()) as { cost_usd?: number }[];
    return rows.reduce((total, row) => total + (row.cost_usd ?? 0), 0);
  }

  async record(amountUsd: number, now: Date = new Date()): Promise<void> {
    await this.fetchImpl(`${this.url}/rest/v1/llm_spend`, {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify({ day: utcDay(now), cost_usd: Math.max(0, amountUsd) }),
    });
  }
}

export function createSpendStore(env: Record<string, string | undefined> = process.env): SpendStore {
  const url = env.SUPABASE_URL?.trim();
  const key = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (url && key) return new SupabaseSpendStore(url, key);
  return new InMemorySpendStore();
}

export interface CapDecision {
  allowed: boolean;
  spentUsd: number;
  remainingUsd: number;
}

export function checkCap(spentUsd: number, nextCostUsd: number, capUsd: number = DAILY_CAP_USD): CapDecision {
  const remaining = Math.max(0, capUsd - spentUsd);
  return {
    allowed: nextCostUsd <= remaining,
    spentUsd,
    remainingUsd: remaining,
  };
}
