/** Works out what an artist should do next from what they've saved. Pure, so it can be tested on its own. */
export interface NextStepInput {
  /** First unfinished release step, if a release is saved. */
  release: { title: string; label: string; daysFromNow: number } | null;
  /** Shows with a date on or before today that haven't been reported. */
  unreportedShows: { venue: string; date: string }[];
  songs: { title: string; pro: boolean; mlc: boolean; soundexchange: boolean }[];
  audit: { done: number; total: number };
  /** A split sheet that is started but doesn't add up to 100% yet. */
  splitUnfinished: boolean;
  opsec: { done: number; total: number };
  /** Optional answers from the Home quiz. */
  profile?: { released: string; collabs: string; live: string };
  /** A split sheet is started, or a song already has its splits ticked. */
  hasSplit?: boolean;
  /** Any shows are logged. */
  hasShows?: boolean;
}

export interface NextStep {
  id: string;
  title: string;
  detail: string;
  to: string;
  urgent: boolean;
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Most important first. */
export function nextSteps(i: NextStepInput): NextStep[] {
  const out: NextStep[] = [];

  if (i.release) {
    const r = i.release;
    const late = r.daysFromNow < 0;
    const soon = r.daysFromNow <= 7;
    out.push({
      id: 'release',
      title: late ? `Behind on: ${r.label}` : r.label,
      detail: `${r.title ? `"${r.title}" · ` : ''}${late ? `${Math.abs(r.daysFromNow)} ${Math.abs(r.daysFromNow) === 1 ? 'day' : 'days'} overdue` : r.daysFromNow === 0 ? 'Due today' : `Due in ${r.daysFromNow} ${r.daysFromNow === 1 ? 'day' : 'days'}`}`,
      to: '/release',
      urgent: late || soon,
    });
  }

  const firstShow = i.unreportedShows[0];
  if (firstShow) {
    const n = i.unreportedShows.length;
    out.push({
      id: 'shows',
      title: n === 1 ? `Report your show${firstShow.venue ? ` at ${firstShow.venue}` : ''}` : `Report ${n} shows`,
      detail: 'Live shows are usually only paid if you report them, and there is a time limit.',
      to: '/shows',
      urgent: true,
    });
  }

  const p = i.profile;
  if (p?.released === 'no' && !i.release) {
    out.push({
      id: 'first-release',
      title: 'Plan your first release',
      detail: 'Pick a release day and get a dated to-do list, working backward from it.',
      to: '/release',
      urgent: false,
    });
  }
  if (p?.collabs === 'yes' && !i.hasSplit) {
    out.push({
      id: 'first-split',
      title: 'Write a split sheet before your next session',
      detail: 'Agree who owns what while everyone is still in the room. It prevents the most common fights.',
      to: '/split-sheet',
      urgent: false,
    });
  }
  if (p?.live === 'yes' && !i.hasShows) {
    out.push({
      id: 'first-show',
      title: 'Log your first show',
      detail: 'Live royalties usually only reach you if you report the setlist.',
      to: '/shows',
      urgent: false,
    });
  }

  const gaps = i.songs.filter((s) => !s.pro || !s.mlc || !s.soundexchange);
  const firstGap = gaps[0];
  if (firstGap) {
    out.push({
      id: 'songs',
      title: `${plural(gaps.length, 'song')} not fully registered`,
      detail: `${firstGap.title || 'A song'} is missing a sign-up. Unregistered songs can leave money unclaimed.`,
      to: '/songs',
      urgent: false,
    });
  }

  if (i.audit.total > 0 && i.audit.done < i.audit.total) {
    out.push({
      id: 'audit',
      title: `Finish your royalty sign-ups (${i.audit.done} of ${i.audit.total})`,
      detail: 'Each one is free and collects a different kind of money.',
      to: '/audit',
      urgent: false,
    });
  }

  if (i.splitUnfinished) {
    out.push({
      id: 'split',
      title: 'Finish your split sheet',
      detail: 'The shares need to add up to 100% before everyone signs off.',
      to: '/split-sheet',
      urgent: false,
    });
  }

  if (i.opsec.total > 0 && i.opsec.done < i.opsec.total) {
    out.push({
      id: 'opsec',
      title: `Lock down your accounts (${i.opsec.done} of ${i.opsec.total})`,
      detail: 'An hour now beats weeks of cleanup after a hijack.',
      to: '/opsec-checklist',
      urgent: false,
    });
  }

  // Urgent first; otherwise keep the order above.
  return out.sort((a, b) => Number(b.urgent) - Number(a.urgent));
}
