import { CalendarPlus, Check } from 'lucide-react';
import { opsecData } from '../../data';
import { OPSEC_CHECKLIST_ITEMS, OPSEC_TIERS, type OpSecChecklistItem } from '../../data/opsec-checklist';
import { useLocalProgress } from '../../hooks/useLocalProgress';
import { buildIcs, downloadIcs } from '../../lib/ics';
import { todayISO } from '../../lib/dates';
import { cn } from '../../lib/utils';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { ExternalLink } from '../ui/ExternalLink';
import { ProgressBar } from '../ui/ProgressBar';

const IMPACT_VARIANT = { Critical: 'bad', High: 'warn', Recommended: 'neutral' } as const;

/** The same day, `months` later (the 31st becomes the last day of a shorter month). */
function addMonths(iso: string, months: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y!, (m ?? 1) - 1 + months, 1));
  const last = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + 1, 0)).getUTCDate();
  dt.setUTCDate(Math.min(d ?? 1, last));
  return dt.toISOString().slice(0, 10);
}

function Item({ item, done, onToggle }: { item: OpSecChecklistItem; done: boolean; onToggle: () => void }) {
  const link = item.actionLink ? opsecData.links.find((l) => l.id === item.actionLink) : undefined;
  return (
    <Card className={cn('flex items-start gap-3 p-4 transition-colors', done && 'border-accent/50')}>
      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={`Mark "${item.title}" as ${done ? 'not done' : 'done'}`}
        onClick={onToggle}
        className="-m-1 grid h-11 w-11 shrink-0 cursor-pointer place-items-center active:scale-95"
      >
        <span className={cn('grid h-9 w-9 place-items-center rounded-full border-2 transition-colors', done ? 'border-accent bg-accent text-accent-fg' : 'border-muted/70 hover:border-accent')}>
          {done && <Check className="pop h-5 w-5" strokeWidth={3} aria-hidden="true" />}
        </span>
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h4 className="text-base font-bold leading-snug">{item.title}</h4>
          <Badge variant={IMPACT_VARIANT[item.impact]}>{item.impact}</Badge>
        </div>
        <p className="mt-1 text-[0.9375rem]">{item.summary}</p>
        {link && item.actionLabel && (
          <p className="mt-1 text-[0.9375rem] font-semibold">
            <ExternalLink href={link.url} className="min-h-11">{item.actionLabel}</ExternalLink>
          </p>
        )}
      </div>
    </Card>
  );
}

/** Three tiers of security steps. Ticks are saved on this device with the rest of the app's data. */
export function OpSecReadinessChecklist() {
  const { state, toggleOpsecItem, setOpsecSweep } = useLocalProgress();
  const ids = OPSEC_CHECKLIST_ITEMS.map((i) => i.id);
  const done = state.opsec.done.filter((id) => ids.includes(id)).length;
  const percent = Math.round((done / ids.length) * 100);

  const remind = () => {
    const today = todayISO();
    const date = addMonths(today, 6);
    downloadIcs(
      'opsec-broker-sweep-reminder.ics',
      buildIcs([{ uid: `opsec-sweep-${date}`, date, summary: 'Re-run your data broker sweep', description: 'Open the Artist OpSec guide in The Artist Bible (bible.nrnszn.com/guides/artist-opsec) and run the opt-out sweep again. Brokers re-list people every few months.' }], 'Artist OpSec reminder'),
    );
    setOpsecSweep(today);
  };

  return (
    <section className="not-prose my-8" aria-label="Artist OpSec readiness checklist">
      <Card className="mb-5 p-4 sm:p-5">
        <p className="text-sm font-semibold text-muted">OpSec readiness</p>
        <p className="font-display text-2xl font-bold" aria-live="polite">{done} of {ids.length} done</p>
        <ProgressBar value={percent} label="OpSec readiness" className="mt-3" />
        <p className="mt-2 text-sm text-muted">Saved on this device only. Start with anything marked Critical.</p>
      </Card>

      <div className="space-y-8">
        {OPSEC_TIERS.map((tier) => (
          <div key={tier.id}>
            <h3 className="font-display text-xl font-bold">{tier.title}</h3>
            <p className="mb-3 text-sm text-muted">{tier.blurb}</p>
            <div className="space-y-3">
              {OPSEC_CHECKLIST_ITEMS.filter((i) => i.tier === tier.id).map((item) => (
                <Item key={item.id} item={item} done={state.opsec.done.includes(item.id)} onToggle={() => toggleOpsecItem(item.id)} />
              ))}
            </div>
          </div>
        ))}
      </div>

      <Card className="mt-8 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="font-bold">Remind me to re-run the broker sweep</p>
          <p className="text-sm text-muted">
            Brokers re-list people every few months. This downloads a calendar file dated 6 months from today.
            {state.opsec.lastSweep && <> Last reminder made on {state.opsec.lastSweep}.</>}
          </p>
        </div>
        <Button onClick={remind} className="shrink-0"><CalendarPlus className="h-5 w-5" aria-hidden="true" /> Add to calendar</Button>
      </Card>
    </section>
  );
}
