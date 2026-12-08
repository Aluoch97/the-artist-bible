import { ArrowUpRight, Calculator, CircleDollarSign, ClipboardCheck, FileSearch, FileSignature, ImageOff, ListChecks, Mic2, Music, Newspaper, PiggyBank, UserX, Wallet } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLocalProgress } from '../hooks/useLocalProgress';

/** Pastel gradients with dark text (same recipe as the Home cards), so contrast holds in both themes. */
const GRADIENTS = {
  orange: 'linear-gradient(135deg, #f59a45 0%, #f8c46a 100%)',
  green: 'linear-gradient(135deg, #4fdc9a 0%, #a6ecd0 100%)',
  pink: 'linear-gradient(135deg, #ff8fb4 0%, #ffc3a6 100%)',
  lilac: 'linear-gradient(135deg, #b9a3ff 0%, #e0d4ff 100%)',
  sky: 'linear-gradient(135deg, #6ec5ff 0%, #bfe8ff 100%)',
  sun: 'linear-gradient(135deg, #f6d04d 0%, #fbe9a6 100%)',
} as const;

type Gradient = keyof typeof GRADIENTS;
type ChipKey = 'songs' | 'shows' | 'budget' | 'income';

interface ToolItem {
  to: string;
  title: string;
  description: string;
  icon: LucideIcon;
  gradient: Gradient;
  /** A short fixed badge, or the key of a live badge worked out from what the artist has saved. */
  chip: string | ChipKey;
}

interface ToolGroup {
  id: string;
  title: string;
  blurb: string;
  tools: ToolItem[];
}

// Add new tools here and they show up on the Tools tab.
const GROUPS: ToolGroup[] = [
  {
    id: 'protect',
    title: 'Protect yourself',
    blurb: 'Before you sign, split or switch.',
    tools: [
      { to: '/split-sheet', title: 'Split sheet', description: 'Write down who owns what before anyone leaves the studio. Download a PDF or copy a text summary.', icon: FileSignature, gradient: 'pink', chip: 'PDF and text' },
      { to: '/contract', title: 'Contract check', description: 'Spot the risky parts of a contract before you sign.', icon: FileSearch, gradient: 'lilac', chip: 'Instant scan on your device' },
      { to: '/photo-scrubber', title: 'Photo scrubber', description: 'Strip GPS and camera tags from a photo before you share it.', icon: ImageOff, gradient: 'green', chip: 'Stays on your device' },
      { to: '/data-brokers', title: 'Data broker opt-outs', description: 'Build the links to get your address off people-search sites.', icon: UserX, gradient: 'sun', chip: 'Free' },
      { to: '/opsec-checklist', title: 'OpSec checklist', description: 'Lock down your accounts, address and search results.', icon: ListChecks, gradient: 'orange', chip: 'Checklist' },
    ],
  },
  {
    id: 'upload',
    title: 'Before you upload',
    blurb: 'Catch mistakes before they cost you.',
    tools: [
      { to: '/release-check', title: 'Release check', description: 'Check your cover art, ISRC or UPC codes and artist name spelling.', icon: ClipboardCheck, gradient: 'sky', chip: 'Stays on your device' },
      { to: '/distributors', title: 'Distributor cost compare', description: 'What different distributors really cost over a few years.', icon: Wallet, gradient: 'lilac', chip: 'Compare' },
    ],
  },
  {
    id: 'track',
    title: 'Keep track',
    blurb: 'So no money goes unclaimed.',
    tools: [
      { to: '/songs', title: 'My songs', description: 'Track where each song is registered.', icon: Music, gradient: 'green', chip: 'songs' },
      { to: '/shows', title: 'Live show log', description: 'Log shows and copy the setlist to report for live royalties.', icon: Mic2, gradient: 'sun', chip: 'shows' },
    ],
  },
  {
    id: 'money',
    title: 'Know your numbers',
    blurb: 'What it costs, and what it can earn.',
    tools: [
      { to: '/income', title: 'Income', description: 'Log what you earn, see your profit, and set some aside for taxes.', icon: CircleDollarSign, gradient: 'green', chip: 'income' },
      { to: '/budget', title: 'Release budget', description: 'Add up what a release costs and see how many streams earn it back.', icon: PiggyBank, gradient: 'orange', chip: 'budget' },
      { to: '/streams', title: 'Streaming earnings', description: 'Estimate what your streams pay, as a range.', icon: Calculator, gradient: 'green', chip: 'Estimate' },
    ],
  },
  {
    id: 'promote',
    title: 'Get noticed',
    blurb: 'Pitch yourself with something polished.',
    tools: [
      { to: '/epk', title: 'Press kit and pitch', description: 'Build a one-page press kit PDF and write a short playlist pitch.', icon: Newspaper, gradient: 'pink', chip: 'PDF' },
    ],
  },
];

/** Every tool, flat (kept for anything that needs the plain list). */
export const TOOLS = GROUPS.flatMap((g) => g.tools);

function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

function useChips(): Record<ChipKey, string> {
  const { state } = useLocalProgress();
  const total = state.budget.reduce((sum, item) => sum + (Number.isFinite(item.amount) ? item.amount : 0), 0);
  return {
    songs: state.catalog.length ? plural(state.catalog.length, 'song') : 'No songs yet',
    shows: state.shows.length ? plural(state.shows.length, 'show') : 'No shows yet',
    income: state.income.entries.length ? plural(state.income.entries.length, 'payment') : 'Nothing logged',
    budget: total > 0 ? `$${Math.round(total).toLocaleString('en-US')} planned` : 'Not started',
  };
}

function ToolTile({ tool, chip }: { tool: ToolItem; chip: string }) {
  const { to, title, description, icon: Icon, gradient } = tool;
  return (
    <Link
      to={to}
      style={{ background: GRADIENTS[gradient] }}
      className="lift group relative flex min-h-[15.5rem] flex-col overflow-hidden rounded-[28px] p-5 text-[#2a1308] shadow-[var(--shadow-pop)] transition-transform active:scale-[0.985] sm:p-6"
    >
      <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-white/30 blur-2xl" />
      <Icon aria-hidden="true" className="pointer-events-none absolute -bottom-6 -right-5 h-40 w-40 -rotate-12 text-white/30" strokeWidth={1.25} />
      <span className="relative flex items-start justify-between">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/55">
          <Icon className="h-7 w-7" aria-hidden="true" />
        </span>
        <span className="grid h-10 w-10 place-items-center rounded-full bg-white/55 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
          <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
        </span>
      </span>
      <h3 className="relative mt-5 font-display text-2xl font-extrabold leading-tight">{title}</h3>
      <p className="relative mt-1.5 flex-1 pr-10 text-[0.9375rem] leading-snug text-[#43260f]">{description}</p>
      <span className="relative mt-4 self-start rounded-full bg-white/65 px-3.5 py-1.5 text-xs font-bold">{chip}</span>
    </Link>
  );
}

/** The Tools tab: every interactive helper, grouped by what you are trying to do. */
export function ToolsPage() {
  const chips = useChips();
  return (
    <section>
      <header
        style={{ background: 'linear-gradient(135deg, #f59a45 0%, #f6b95c 55%, #f8d9a8 100%)' }}
        className="relative mb-7 min-h-[170px] overflow-hidden rounded-[30px] p-5 pr-[38%] text-[#2a1308] shadow-[var(--shadow-pop)] sm:min-h-[200px] sm:p-8 sm:pr-[42%]"
      >
        <span aria-hidden="true" className="pointer-events-none absolute -left-10 -top-16 h-48 w-48 rounded-full bg-white/30 blur-3xl" />
        <h1 className="relative font-display text-[1.7rem] font-bold leading-[1.1] tracking-tight sm:text-5xl">
          Your <span className="text-[#7a2f04]">toolkit</span>
        </h1>
        <p className="relative mt-2 text-[0.9375rem] font-medium text-[#43260f] sm:text-lg">Small helpers for the business side of your music. Everything runs on your device.</p>
        <img
          src="/hero-art.webp"
          alt=""
          aria-hidden="true"
          width="320"
          height="320"
          className="float pointer-events-none absolute -bottom-3 -right-4 w-[40%] max-w-[240px] -rotate-[6deg] drop-shadow-[0_14px_16px_rgba(70,30,5,0.38)]"
        />
      </header>

      <nav aria-label="Jump to a group" className="no-print -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 shelf">
        {GROUPS.map((g) => (
          <a key={g.id} href={`#tools-${g.id}`} className="inline-flex h-11 shrink-0 items-center rounded-full border border-border bg-surface px-4 text-sm font-bold text-fg transition-colors hover:border-accent">
            {g.title}
          </a>
        ))}
      </nav>

      <div className="space-y-10">
        {GROUPS.map((group) => (
          <section key={group.id} aria-labelledby={`tools-${group.id}`} className="scroll-mt-24">
            <div className="mb-3">
              <h2 id={`tools-${group.id}`} className="font-display text-2xl font-bold">{group.title}</h2>
              <p className="mt-0.5 text-sm text-muted">{group.blurb}</p>
            </div>
            <div className="relative">
              <div className="shelf stagger -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-3 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-4 lg:overflow-visible lg:px-0">
                {group.tools.map((tool) => (
                  <div key={tool.to} className={`flex shrink-0 snap-start basis-[82%] flex-col sm:basis-[46%] lg:basis-auto ${group.tools.length === 1 ? 'basis-full sm:basis-full' : ''}`}>
                    <ToolTile tool={tool} chip={tool.chip in chips ? chips[tool.chip as ChipKey] : tool.chip} />
                  </div>
                ))}
              </div>
              {group.tools.length > 1 && <p className="mt-1 text-xs font-semibold text-muted lg:hidden" aria-hidden="true">Swipe for more →</p>}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
