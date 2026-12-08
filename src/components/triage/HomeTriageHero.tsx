import { ArrowUpRight, BookOpen, Download, CalendarCheck, ChevronRight, CircleDollarSign, FileSignature, ShieldAlert, Wrench } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { OPSEC_CHECKLIST_ITEMS } from '../../data/opsec-checklist';
import { useLocalProgress } from '../../hooks/useLocalProgress';
import { todayISO } from '../../lib/dates';
import { backupDue } from '../../lib/backupDue';
import { requestBackupDialog, snoozeBackupReminder, useBackupMemo } from '../../lib/backupReminder';
import { nextMilestone, planRelease } from '../../lib/release';
import { nextSteps } from '../../lib/nextStep';
import { splitStatus } from '../../lib/splitSheet';
import { StartQuiz } from './StartQuiz';
import { useRoyaltyReadiness } from '../tools/RoyaltyAudit';

/** Colorful "course card" style: pastel gradients with dark text, so contrast holds in both themes. */
const GRADIENTS = {
  release: 'linear-gradient(135deg, #f59a45 0%, #f8c46a 100%)',
  money: 'linear-gradient(135deg, #4fdc9a 0%, #a6ecd0 100%)',
  splits: 'linear-gradient(135deg, #ff8fb4 0%, #ffc3a6 100%)',
} as const;

interface TriageCardProps {
  to: string;
  title: string;
  hint: string;
  icon: LucideIcon;
  gradient: string;
  meta: string;
  /** 0-100, or null when there is nothing to measure yet. */
  progress: number | null;
}

function TriageCard({ to, title, hint, icon: Icon, gradient, meta, progress }: TriageCardProps) {
  return (
    <Link
      to={to}
      style={{ background: gradient }}
      className="lift group relative block overflow-hidden rounded-[26px] p-5 text-[#2a1308] shadow-[var(--shadow-pop)] transition-transform active:scale-[0.985] sm:p-6"
    >
      <span aria-hidden="true" className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/25 blur-2xl" />
      <div className="relative flex items-start justify-between">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/50">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
        <span className="grid h-10 w-10 place-items-center rounded-full bg-white/50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
          <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      <h2 className="relative mt-4 text-xl font-extrabold leading-snug">{title}</h2>
      <p className="relative mt-1 text-[0.9375rem] text-[#43260f]">{hint}</p>
      <div className="relative mt-4 flex items-center gap-3">
        <span className="rounded-full bg-white/60 px-3 py-1 text-xs font-bold">{meta}</span>
        {progress !== null && (
          <span aria-hidden="true" className="h-2 flex-1 overflow-hidden rounded-full bg-white/45">
            <span className="block h-full rounded-full bg-[#2a1308]/80 transition-[width] duration-500" style={{ width: `${progress}%` }} />
          </span>
        )}
      </div>
    </Link>
  );
}

function hasDraftStarted(d: { songTitle: string; collaborators: unknown[] }) {
  return d.songTitle.trim() !== '' || d.collaborators.length > 1;
}

export function HomeTriageHero() {
  const { state } = useLocalProgress();
  const { done, total, percent } = useRoyaltyReadiness();

  const release = state.activeRelease;
  const next = nextMilestone(release);
  const plan = release ? planRelease(release.releaseDate, release.type) : [];
  const releaseDone = release ? plan.filter((m) => release.completedMilestoneIds.includes(m.id)).length : 0;
  const releaseTotal = plan.length;
  const releasePct = releaseTotal ? Math.round((releaseDone / releaseTotal) * 100) : 0;

  const draft = state.splitSheetDraft;
  const splitsOk = splitStatus(draft.collaborators, 'masterPct').ok && splitStatus(draft.collaborators, 'publishingPct').ok;
  const today = todayISO();
  const steps = nextSteps({
    release: release && next ? { title: release.title, label: next.label, daysFromNow: next.daysFromNow } : null,
    unreportedShows: state.shows.filter((s) => !s.reported && s.date && s.date <= today).map((s) => ({ venue: s.venue, date: s.date })),
    songs: state.catalog,
    audit: { done, total },
    splitUnfinished: hasDraftStarted(draft) && !splitsOk,
    opsec: { done: state.opsec.done.length, total: OPSEC_CHECKLIST_ITEMS.length },
    profile: state.profile,
    hasSplit: hasDraftStarted(draft) || state.catalog.some((s) => s.splits),
    hasShows: state.shows.length > 0,
  });
  const answered = state.profile.released !== '' || state.profile.collabs !== '' || state.profile.live !== '';
  const started = answered || Boolean(release) || done > 0 || hasDraftStarted(draft) || state.catalog.length > 0 || state.shows.length > 0;
  const [first, ...others] = started ? steps : [];
  const [retaking, setRetaking] = useState(false);
  const memo = useBackupMemo();
  const hasWork = started || state.budget.length > 0;
  const showBackup = backupDue(hasWork, memo, today);
  const hasDraft = draft.songTitle.trim() !== '' || draft.collaborators.length > 1;

  return (
    <div>
      {/* Hero: your logo artwork breaks out of the card, like the sticker-style images in the inspiration apps. */}
      <section
        aria-labelledby="home-title"
        style={{ background: 'linear-gradient(135deg, #f59a45 0%, #f6b95c 55%, #f8d9a8 100%)' }}
        className="relative mb-5 min-h-[236px] overflow-hidden rounded-[30px] p-5 pr-[40%] text-[#2a1308] shadow-[var(--shadow-pop)] sm:min-h-[260px] sm:p-8 sm:pr-[44%]"
      >
        <span aria-hidden="true" className="pointer-events-none absolute -left-10 -top-16 h-48 w-48 rounded-full bg-white/30 blur-3xl" />
        <h1 id="home-title" className="relative font-display text-[1.45rem] font-bold leading-[1.1] tracking-tight min-[360px]:text-[1.75rem] sm:text-5xl">
          What are you <span className="text-[#7a2f04]">working on?</span>
        </h1>
        <p className="relative mt-3 text-[0.9375rem] font-medium text-[#43260f] min-[360px]:text-base sm:text-lg">Pick one. Everything here is free, and it keeps working without a signal once it has loaded.</p>
        <img
          src="/hero-art.webp"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          width="320"
          height="320"
          className="float pointer-events-none absolute -bottom-4 -right-5 w-[46%] max-w-[300px] rotate-[7deg] drop-shadow-[0_16px_18px_rgba(70,30,5,0.38)]"
        />
      </section>

      {first && (
        <section aria-labelledby="next-up" className="mb-6">
          <Link
            to={first.to}
            className={`block rounded-3xl border p-4 backdrop-blur-sm transition-colors ${first.urgent ? 'border-2 border-accent' : 'border-accent/50'} bg-accent/10 hover:bg-accent/15`}
          >
            <h2 id="next-up" className="text-sm font-bold text-accent">{first.urgent ? 'Do this next' : 'Up next'}</h2>
            <p className="mt-1 text-lg font-semibold leading-snug">{first.title}</p>
            <p className="mt-1 flex items-center justify-between gap-3 text-sm text-muted">
              <span>{first.detail}</span>
              <ChevronRight className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
            </p>
          </Link>
          {others.length > 0 && (
            <ul className="mt-2 space-y-1.5">
              {others.slice(0, 2).map((o) => (
                <li key={o.id}>
                  <Link to={o.to} className="flex min-h-11 items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-2 text-[0.9375rem] font-semibold transition-colors hover:border-accent">
                    <span>{o.title}</span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {answered && !retaking && (
        <p className="-mt-3 mb-5 text-sm">
          <button type="button" onClick={() => setRetaking(true)} className="min-h-11 cursor-pointer font-semibold text-muted underline underline-offset-4 hover:text-fg">Change my answers</button>
        </p>
      )}

      {showBackup && (
        <section aria-labelledby="backup-nudge" className="mb-6 rounded-3xl border border-border bg-surface p-4 backdrop-blur-sm">
          <h2 id="backup-nudge" className="text-sm font-bold text-accent">Save a backup</h2>
          <p className="mt-1 text-[0.9375rem]">Your work lives only in this browser. {memo.lastBackup ? 'It has been a while since your last backup.' : 'You haven\'t saved a backup yet.'} It takes one tap.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={requestBackupDialog} className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-accent px-4 text-sm font-bold text-accent-fg hover:brightness-110">
              <Download className="h-4 w-4" aria-hidden="true" /> Back up now
            </button>
            <button type="button" onClick={snoozeBackupReminder} className="inline-flex h-11 cursor-pointer items-center rounded-full border border-border px-4 text-sm font-semibold hover:border-accent">Remind me next week</button>
          </div>
        </section>
      )}

      {((!started && !state.profile.dismissed) || retaking) && <StartQuiz onDone={() => setRetaking(false)} />}

      {!started && (
        <Link to="/guides/start-here" className="mb-4 flex items-center justify-between gap-3 rounded-3xl border border-accent/50 bg-accent/10 p-4 backdrop-blur-sm transition-colors hover:bg-accent/15">
          <span>
            <span className="block font-bold">New to this? Start here</span>
            <span className="text-[0.9375rem] text-muted">A short path from your first song to getting paid.</span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
        </Link>
      )}

      <div className="stagger grid gap-4 lg:grid-cols-3">
        <TriageCard
          to="/release"
          title="I'm about to drop a song"
          hint="Pick your release day and get a dated to-do list."
          icon={CalendarCheck}
          gradient={GRADIENTS.release}
          meta={release ? `${releaseDone} of ${releaseTotal} steps` : 'Not started'}
          progress={release ? releasePct : null}
        />
        <TriageCard
          to="/audit"
          title="I have music out. Am I missing money?"
          hint="Four free sign-ups (U.S.) that collect the money you are owed."
          icon={CircleDollarSign}
          gradient={GRADIENTS.money}
          meta={`${done} of ${total} set up`}
          progress={percent}
        />
        <TriageCard
          to="/split-sheet"
          title="I'm in the studio with collaborators"
          hint="Write down who owns what before anyone leaves."
          icon={FileSignature}
          gradient={GRADIENTS.splits}
          meta={hasDraft ? (splitsOk ? 'Splits add up' : 'Needs attention') : 'No draft yet'}
          progress={null}
        />
      </div>

      <section aria-labelledby="learn-title" className="mt-10">
        <h2 id="learn-title" className="mb-3 font-display text-xl font-bold">More to explore</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <Link to="/guides" className="flex items-start gap-3 rounded-3xl border border-border bg-surface p-4 transition-colors hover:border-accent/70">
            <BookOpen className="mt-0.5 h-6 w-6 shrink-0 text-accent" aria-hidden="true" />
            <span>
              <span className="block font-bold">Guides</span>
              <span className="text-[0.9375rem] text-muted">Seven short guides, from your first release to getting paid.</span>
            </span>
          </Link>
          <Link to="/red-flags" className="flex items-start gap-3 rounded-3xl border border-border bg-surface p-4 transition-colors hover:border-pink/70">
            <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-pink" aria-hidden="true" />
            <span>
              <span className="block font-bold">Red flags</span>
              <span className="text-[0.9375rem] text-muted">Got a contract or a DM that feels off? Decode it here.</span>
            </span>
          </Link>
          <Link to="/tools" className="flex items-start gap-3 rounded-3xl border border-border bg-surface p-4 transition-colors hover:border-accent/70">
            <Wrench className="mt-0.5 h-6 w-6 shrink-0 text-accent" aria-hidden="true" />
            <span>
              <span className="block font-bold">All tools</span>
              <span className="text-[0.9375rem] text-muted">Songs, shows, press kit, budget, streaming estimate and more.</span>
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
