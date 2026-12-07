/** Plain search over a short list of entries. No React, so it can be tested on its own. */
export type SearchKind = 'Guide' | 'Tool' | 'Red flag' | 'Word' | 'Page';

export interface SearchEntry {
  id: string;
  kind: SearchKind;
  title: string;
  /** One line shown under the title. */
  blurb: string;
  /** Extra words that should find this entry (other names, categories). Not shown. */
  keywords?: string;
  to: string;
}

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

/** Every word typed must be found somewhere in the entry. Title matches rank first. */
export function rank(entries: SearchEntry[], query: string, limit = 40): SearchEntry[] {
  const terms = norm(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const scored: { e: SearchEntry; score: number }[] = [];
  for (const e of entries) {
    const title = norm(e.title);
    const kw = norm(e.keywords ?? '');
    const blurb = norm(e.blurb);
    let score = 0;
    let all = true;
    for (const t of terms) {
      if (title.startsWith(t)) score += 100;
      else if (title.includes(t)) score += 60;
      else if (kw.includes(t)) score += 40;
      else if (blurb.includes(t)) score += 10;
      else { all = false; break; }
    }
    if (all) scored.push({ e, score });
  }
  return scored
    .sort((a, b) => b.score - a.score || a.e.title.localeCompare(b.e.title))
    .slice(0, limit)
    .map((s) => s.e);
}
