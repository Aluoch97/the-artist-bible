import { Search } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { chapters } from '../content';
import { redFlags } from '../data';
import { glossary } from '../components/ui/Term';
import { Input } from '../components/ui/input';
import { ToolHeader } from '../components/ui/ToolHeader';
import { rank, type SearchEntry, type SearchKind } from '../lib/search';
import { TOOLS } from './ToolsPage';

const PAGES: SearchEntry[] = [
  { id: 'page-release', kind: 'Page', title: 'Release planner', blurb: 'Pick your release day and get a dated checklist.', keywords: 'timeline calendar drop date', to: '/release' },
  { id: 'page-audit', kind: 'Page', title: 'Get Paid checklist', blurb: 'The free sign-ups that collect your royalties.', keywords: 'royalties pro mlc soundexchange money', to: '/audit' },
];

/** Extra words that should find a page even when its title and summary don't say them. */
const EXTRA: Record<string, string> = {
  '/shows': 'bandsintown concerts gigs tour dates events setlist bmi live ascap onstage spotify google apple music',
  '/guides/first-song-is-live': 'after release released out now claim artist profile page picture photo image spotify for artists apple music for artists shazam youtube music official artist channel oac topic google knowledge panel verified checkmark amazon tidal deezer pandora canvas',
  '/guides/marketing-rollout': 'bandsintown tour dates shows playlist pitch epk teaser',
  '/epk': 'epk electronic press kit bio one sheet pitch',
  '/songs': 'catalog registration isrc iswc',
  '/guides/show-up-and-cook-up': 'creativity creative habits routine writers block burnout motivation consistency practice morning pages artist date artists way',
  '/guides/artist-opsec': 'privacy security doxxing data broker exif two factor 2fa password stalker address',
  '/income': 'income money earnings profit tax taxes set aside revenue payout log',
  '/release-check': 'cover art artwork size 3000 isrc upc ean iswc code barcode artist name spelling metadata',
  '/photo-scrubber': 'exif metadata gps location privacy photo image',
  '/data-brokers': 'privacy doxxing whitepages spokeo people search opt out address',
  '/opsec-checklist': 'security privacy two factor 2fa password',
  '/distributors': 'distrokid tunecore cd baby fees compare cost',
  '/streams': 'spotify per stream payout rate earnings',
};

function buildIndex(): SearchEntry[] {
  return [
    ...PAGES,
    ...chapters.map<SearchEntry>((c) => ({ id: `g-${c.slug}`, kind: 'Guide', title: c.title, blurb: c.summary, keywords: EXTRA[`/guides/${c.slug}`], to: `/guides/${c.slug}` })),
    ...TOOLS.map<SearchEntry>((t) => ({ id: `t-${t.to}`, kind: 'Tool', title: t.title, blurb: t.description, keywords: EXTRA[t.to], to: t.to })),
    ...redFlags.map<SearchEntry>((f) => ({
      id: `r-${f.id}`, kind: 'Red flag', title: f.term, blurb: f.plainEnglish, keywords: `${f.aliases.join(' ')} ${f.category}`,
      to: `/red-flags?q=${encodeURIComponent(f.term)}`,
    })),
    ...glossary.map<SearchEntry>((w) => ({ id: `w-${w.id}`, kind: 'Word', title: w.term, blurb: w.meaning, to: `/words#word-${w.id}` })),
  ];
}

const ORDER: SearchKind[] = ['Guide', 'Tool', 'Page', 'Red flag', 'Word'];

/** One search box for guides, tools, red flags and words. Searches titles and short descriptions, not the full guide text. */
export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const index = useMemo(buildIndex, []);
  const ready = q.trim().length >= 2;
  const results = useMemo(() => (ready ? rank(index, q) : []), [index, q, ready]);

  return (
    <section>
      <ToolHeader title="Search" description="Find a guide, tool, red flag or music word." />
      <div className="relative mb-4">
        <label htmlFor="site-search" className="sr-only">Search the app</label>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
        <Input
          id="site-search"
          type="search"
          autoFocus
          value={q}
          placeholder="Try: splits, 360, ISRC, Bandsintown"
          className="rounded-full pl-11"
          onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })}
        />
      </div>

      <p className="mb-3 text-sm text-muted" role="status">
        {!ready ? 'Type at least two letters.' : `${results.length} ${results.length === 1 ? 'result' : 'results'}`}
      </p>

      {ready && results.length === 0 && (
        <p className="rounded-2xl border border-border bg-surface p-5 text-[0.9375rem] text-muted">
          Nothing found. Try a shorter word, or browse the <Link className="font-semibold text-accent underline" to="/guides">guides</Link> and <Link className="font-semibold text-accent underline" to="/tools">tools</Link>.
        </p>
      )}

      {ORDER.map((kind) => {
        const items = results.filter((r) => r.kind === kind);
        if (!items.length) return null;
        return (
          <div key={kind} className="mb-5">
            <h2 className="mb-2 font-display text-lg font-bold">{kind === 'Page' ? 'Pages' : `${kind}s`} <span className="text-muted">({items.length})</span></h2>
            <ul className="space-y-2">
              {items.map((r) => (
                <li key={r.id}>
                  <Link to={r.to} className="block rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-accent">
                    <span className="block font-display text-base font-bold">{r.title}</span>
                    <span className="mt-0.5 line-clamp-2 block text-[0.9375rem] text-muted">{r.blurb}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
