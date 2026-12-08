import { useState } from 'react';
import { useLocalProgress } from '../../hooks/useLocalProgress';
import type { Answer } from '../../types/bible';
import { cn } from '../../lib/utils';

type Key = 'released' | 'collabs' | 'live';

const QUESTIONS: { key: Key; text: string; yes: string; no: string }[] = [
  { key: 'released', text: 'Is your music out on streaming yet?', yes: 'Yes, it is out', no: 'Not yet' },
  { key: 'collabs', text: 'Do you write or record with other people?', yes: 'Yes', no: 'Mostly solo' },
  { key: 'live', text: 'Do you play live shows?', yes: 'Yes', no: 'Not yet' },
];

/** Three taps that decide what Home suggests first. The answers stay on this device. */
export function StartQuiz({ onDone }: { onDone?: () => void }) {
  const { state, updateProfile } = useLocalProgress();
  const [draft, setDraft] = useState<Record<Key, Answer>>({ released: state.profile.released, collabs: state.profile.collabs, live: state.profile.live });
  const answered = state.profile.released !== '' || state.profile.collabs !== '' || state.profile.live !== '';
  const ready = QUESTIONS.every((q) => draft[q.key] !== '');

  return (
    <section aria-labelledby="quiz-title" className="mb-4 rounded-3xl border border-border bg-surface p-4 backdrop-blur-sm sm:p-5">
      <h2 id="quiz-title" className="font-display text-xl font-bold">Three quick questions</h2>
      <p className="mt-1 text-sm text-muted">So Home can suggest what to do first. Saved on this device only.</p>
      <div className="mt-4 space-y-4">
        {QUESTIONS.map((q) => (
          <fieldset key={q.key}>
            <legend className="mb-2 text-[0.9375rem] font-bold">{q.text}</legend>
            <div className="flex flex-wrap gap-2">
              {(['yes', 'no'] as const).map((a) => (
                <label
                  key={a}
                  className={cn(
                    'inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-sm font-bold transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-gold',
                    draft[q.key] === a ? 'border-accent bg-accent text-accent-fg' : 'border-border bg-surface-2 text-fg hover:border-accent',
                  )}
                >
                  <input type="radio" name={q.key} value={a} checked={draft[q.key] === a} onChange={() => setDraft({ ...draft, [q.key]: a })} className="sr-only" />
                  {a === 'yes' ? q.yes : q.no}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!ready}
          onClick={() => { updateProfile({ ...draft, dismissed: false }); onDone?.(); }}
          className="inline-flex h-11 cursor-pointer items-center rounded-full bg-accent px-5 text-sm font-bold text-accent-fg hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Show me what to do first
        </button>
        <button type="button" onClick={() => { if (answered) { onDone?.(); } else { updateProfile({ dismissed: true }); } }} className="inline-flex h-11 cursor-pointer items-center rounded-full border border-border px-4 text-sm font-semibold hover:border-accent">
          {answered ? 'Cancel' : 'Skip'}
        </button>
      </div>
    </section>
  );
}
