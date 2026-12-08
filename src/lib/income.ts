/** Pure money maths for the Income tool. No imports, so it can be tested on its own. */
export const INCOME_SOURCES = [
  { id: 'streaming', label: 'Streaming (distributor)' },
  { id: 'royalties', label: 'Royalties (PRO, MLC, SoundExchange)' },
  { id: 'shows', label: 'Live shows' },
  { id: 'merch', label: 'Merch and sales' },
  { id: 'licensing', label: 'Sync and licensing' },
  { id: 'other', label: 'Other' },
] as const;

export type IncomeSourceId = (typeof INCOME_SOURCES)[number]['id'];

export interface IncomeLine {
  source: string;
  release: string;
  amount: number;
}

export interface IncomeSummary {
  total: number;
  bySource: { source: string; amount: number }[];
  byRelease: { release: string; amount: number }[];
  costs: number;
  net: number;
  setAside: number;
}

const cents = (n: number) => Math.round(n * 100) / 100;

function group(lines: IncomeLine[], key: 'source' | 'release'): { name: string; amount: number }[] {
  const map = new Map<string, number>();
  for (const l of lines) {
    const k = (key === 'release' ? l.release.trim() : l.source) || (key === 'release' ? '' : 'other');
    map.set(k, (map.get(k) ?? 0) + l.amount);
  }
  return [...map.entries()].map(([name, amount]) => ({ name, amount: cents(amount) })).sort((a, b) => b.amount - a.amount);
}

/** Totals, profit after your release costs, and the amount to set aside for taxes (never below zero). */
export function summarizeIncome(lines: IncomeLine[], costs: number, setAsidePct: number): IncomeSummary {
  const clean = lines.filter((l) => Number.isFinite(l.amount) && l.amount > 0);
  const total = cents(clean.reduce((a, l) => a + l.amount, 0));
  const c = cents(Math.max(0, Number.isFinite(costs) ? costs : 0));
  const net = cents(total - c);
  const pct = Math.min(60, Math.max(0, Number.isFinite(setAsidePct) ? setAsidePct : 0));
  return {
    total,
    bySource: group(clean, 'source').map((g) => ({ source: g.name, amount: g.amount })),
    byRelease: group(clean, 'release').map((g) => ({ release: g.name, amount: g.amount })),
    costs: c,
    net,
    setAside: cents(Math.max(0, net) * (pct / 100)),
  };
}

export interface ReleaseProfit {
  release: string; // '' = costs or income not tied to a release
  income: number;
  costs: number;
  net: number;
}

const norm = (s: string) => s.trim().toLowerCase();

/** Income and costs grouped by release name (matched ignoring case and spacing), with unassigned amounts kept apart. */
export function profitByRelease(income: { release: string; amount: number }[], costs: { release?: string; amount: number }[]): ReleaseProfit[] {
  const map = new Map<string, ReleaseProfit>();
  const row = (name: string) => {
    const key = norm(name);
    let r = map.get(key);
    if (!r) {
      r = { release: name.trim(), income: 0, costs: 0, net: 0 };
      map.set(key, r);
    }
    return r;
  };
  for (const i of income) if (Number.isFinite(i.amount) && i.amount > 0) row(i.release).income += i.amount;
  for (const c of costs) if (Number.isFinite(c.amount) && c.amount > 0) row(c.release ?? '').costs += c.amount;
  return [...map.values()]
    .map((r) => ({ ...r, income: cents(r.income), costs: cents(r.costs), net: cents(r.income - r.costs) }))
    .filter((r) => r.income > 0 || r.costs > 0)
    .sort((a, b) => (a.release === '' ? 1 : 0) - (b.release === '' ? 1 : 0) || b.net - a.net);
}
