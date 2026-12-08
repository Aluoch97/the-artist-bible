import { Plus, Trash2 } from 'lucide-react';
import { useId } from 'react';
import { Link } from 'react-router-dom';
import { industryData } from '../../data';
import { useLocalProgress } from '../../hooks/useLocalProgress';
import { formatISOForDisplay } from '../../lib/dates';
import { INCOME_SOURCES, profitByRelease, summarizeIncome } from '../../lib/income';
import { cn } from '../../lib/utils';
import type { IncomeEntry } from '../../types/bible';
import { BackToTools } from '../ui/BackToTools';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { DateInput } from '../ui/DateInput';
import { Field } from '../ui/Field';
import { StepHeading } from '../ui/StepHeading';
import { ToolHeader } from '../ui/ToolHeader';

const money = (n: number) => `${n < 0 ? '-' : ''}$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;
const num = (v: string) => {
  const n = Number(v.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
};
const sourceLabel = (id: string) => INCOME_SOURCES.find((s) => s.id === id)?.label ?? 'Other';

function Row({ entry, releases }: { entry: IncomeEntry; releases: string }) {
  const { updateIncome, deleteIncome } = useLocalProgress();
  const sid = useId();
  return (
    <Card className="p-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="min-w-0">
          <label htmlFor={`d-${entry.id}`} className="mb-1.5 block text-sm font-bold">Date</label>
          <DateInput id={`d-${entry.id}`} value={entry.date} onChange={(e) => e.target.value && updateIncome(entry.id, { date: e.target.value })} />
        </div>
        <Field label="Amount ($)" inputMode="decimal" placeholder="0" value={entry.amount ? String(entry.amount) : ''} onChange={(e) => updateIncome(entry.id, { amount: num(e.target.value) })} />
        <div className="min-w-0">
          <label htmlFor={sid} className="mb-1.5 block text-sm font-bold">Where from</label>
          <select id={sid} value={entry.source} onChange={(e) => updateIncome(entry.id, { source: e.target.value })} className="h-12 w-full min-w-0 rounded-xl border border-border bg-bg px-3 text-base text-fg focus-visible:border-accent">
            {INCOME_SOURCES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
        <div className="min-w-0">
          <label htmlFor={`r-${entry.id}`} className="mb-1.5 block text-sm font-bold">Release or song <span className="font-normal text-muted">(optional)</span></label>
          <input id={`r-${entry.id}`} list={releases} maxLength={80} value={entry.release} onChange={(e) => updateIncome(entry.id, { release: e.target.value })} className="flex h-12 w-full min-w-0 rounded-xl border border-border bg-bg px-4 text-base text-fg focus-visible:border-accent" />
        </div>
      </div>
      <div className="mt-3 flex items-end gap-2">
        <Field label="Note (optional)" maxLength={120} value={entry.note} onChange={(e) => updateIncome(entry.id, { note: e.target.value })} className="flex-1" />
        <Button variant="ghost" size="icon" className="shrink-0" aria-label={`Remove ${sourceLabel(entry.source)} income from ${formatISOForDisplay(entry.date)}`} onClick={() => deleteIncome(entry.id)}>
          <Trash2 className="h-5 w-5" aria-hidden="true" />
        </Button>
      </div>
    </Card>
  );
}

/** A simple log of money coming in, a profit view against your release budget, and a tax set-aside estimate. */
export function IncomeLog() {
  const { state, addIncome, setSetAsidePct } = useLocalProgress();
  const { entries, setAsidePct } = state.income;
  const listId = useId();
  const costs = state.budget.reduce((a, i) => a + i.amount, 0);
  const s = summarizeIncome(entries, costs, setAsidePct);
  const tax = industryData.taxSetAside;
  const perRelease = profitByRelease(entries, state.budget).filter((r) => r.release !== '' || entries.length > 0);
  const named = perRelease.filter((r) => r.release !== '');
  const names = [...new Set([state.activeRelease?.title, ...state.savedReleases.map((r) => r.title), ...state.catalog.map((c) => c.title)].map((t) => (t ?? '').trim()).filter(Boolean))];

  return (
    <section>
      <BackToTools />
      <ToolHeader title="Income" description="Log the money you earn, see your profit after release costs, and set some aside for taxes. Saved on your device." />

      <StepHeading n={1} title="Log what came in" hint="Add a line each time a payment lands." />
      <datalist id={listId}>{names.map((n) => <option key={n} value={n} />)}</datalist>
      <Button variant="primary" onClick={() => addIncome()}><Plus className="h-4 w-4" aria-hidden="true" /> Add income</Button>
      {entries.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-border bg-surface p-4 text-[0.9375rem] text-muted">Nothing logged yet. Distributor payouts, royalty statements, show pay and merch sales all count.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {[...entries].sort((a, b) => b.date.localeCompare(a.date)).map((e) => <li key={e.id}><Row entry={e} releases={listId} /></li>)}
        </ul>
      )}

      <StepHeading n={2} title="Your numbers" hint="Release costs come from your Release budget." />
      <Card className="p-4 sm:p-5" aria-live="polite">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-[0.9375rem]">
          <div><dt className="text-sm font-bold text-muted">Money in</dt><dd className="font-display text-2xl font-extrabold tabular-nums">{money(s.total)}</dd></div>
          <div><dt className="text-sm font-bold text-muted">Release costs</dt><dd className="font-display text-2xl font-extrabold tabular-nums">{money(s.costs)}</dd></div>
          <div className="col-span-2 border-t border-border pt-3">
            <dt className="text-sm font-bold text-muted">Profit so far</dt>
            <dd className={cn('font-display text-3xl font-extrabold tabular-nums', s.net < 0 ? 'text-bad' : 'text-good')}>{money(s.net)}</dd>
          </div>
        </dl>
        {s.bySource.length > 0 && (
          <ul className="mt-4 divide-y divide-border border-t border-border text-[0.9375rem]">
            {s.bySource.map((b) => (
              <li key={b.source} className="flex justify-between gap-3 py-2"><span>{sourceLabel(b.source)}</span><span className="font-bold tabular-nums">{money(b.amount)}</span></li>
            ))}
          </ul>
        )}
        {named.length > 0 && (
          <>
            <p className="mt-4 text-sm font-bold text-muted">Profit by release or song</p>
            <ul className="divide-y divide-border text-[0.9375rem]">
              {named.map((r) => (
                <li key={r.release} className="py-2">
                  <div className="flex justify-between gap-3"><span className="min-w-0 break-words font-semibold">{r.release}</span><span className={cn('font-bold tabular-nums', r.net < 0 ? 'text-bad' : 'text-good')}>{money(r.net)}</span></div>
                  <p className="text-xs text-muted">{money(r.income)} in, {money(r.costs)} costs</p>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-muted">Costs count toward a release when you name it on the <Link to="/budget" className="font-semibold text-fg underline underline-offset-4">Release budget</Link>. Costs with no name stay in the overall total only.</p>
          </>
        )}
      </Card>

      <StepHeading n={3} title="Set some aside for taxes" hint="Nobody takes tax out of streaming or gig money for you." />
      <Card className="p-4 sm:p-5" aria-live="polite">
        <label htmlFor="setaside" className="block text-sm font-bold">Percent to set aside: {setAsidePct}%</label>
        <input id="setaside" type="range" min={0} max={50} step={1} value={setAsidePct} onChange={(e) => setSetAsidePct(Number(e.target.value))} className="mt-2 h-11 w-full cursor-pointer accent-[var(--accent)]" />
        <p className="mt-1 text-xs text-muted">A common rule of thumb for self-employed people in the U.S. is {tax.lowPct}% to {tax.highPct}% of profit.</p>
        <p className="mt-4 text-sm font-bold text-muted">Put this aside</p>
        <p className="font-display text-3xl font-extrabold tabular-nums text-accent">{money(s.setAside)}</p>
        <p className="mt-3 text-sm text-muted">
          This is a rough planning number, not tax advice. It uses profit (money in minus your release costs), but what you can deduct, and what you owe, depends on where you live and your situation. In the U.S., self-employed people usually pay estimated tax in installments during the year. Check with a tax professional.
        </p>
      </Card>
    </section>
  );
}
