/** Display helpers. Pure functions so the tests and the page agree. */

export function formatUsd(amount: number, options: { compact?: boolean } = {}): string {
  const safe = Number.isFinite(amount) ? amount : 0;

  if (options.compact && Math.abs(safe) >= 10_000) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(safe);
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Math.abs(safe) < 100 ? 2 : 0,
    maximumFractionDigits: Math.abs(safe) < 100 ? 2 : 0,
  }).format(safe);
}

export function formatNumber(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-US").format(safe);
}

export function formatPercent(fraction: number): string {
  const safe = Number.isFinite(fraction) ? fraction : 0;
  return `${Math.round(safe * 100)}%`;
}
