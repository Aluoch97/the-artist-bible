import { Search, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { opsecData } from '../../data';
import { Card } from '../ui/card';
import { ExternalLink } from '../ui/ExternalLink';
import { Field } from '../ui/Field';

const STATE_RE = /^[A-Za-z]{2}$/;

/** A Google search that looks for the name and place on one site only. Opens in a new tab when tapped. */
export function brokerSearchUrl(domain: string, name: string, city: string, st: string): string {
  const place = [city.trim(), st.trim().toUpperCase()].filter(Boolean).join(', ');
  const q = `"${name.trim()}"${place ? ` "${place}"` : ''} site:${domain}`;
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}

/** Builds search and opt-out links for the main people-search sites. What you type is never saved or sent by this app. */
export function BrokerOptOutGenerator() {
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [st, setSt] = useState('');
  const drop = opsecData.links.find((l) => l.id === 'ca_drop');
  const ready = name.trim().length >= 3;
  const inCalifornia = st.trim().toUpperCase() === 'CA';

  return (
    <section className="not-prose my-8" aria-label="Data broker opt-out generator">
      <Card className="p-4 sm:p-5">
        <h3 className="font-display text-xl font-bold">Data broker sweep</h3>
        <p className="mt-1 text-[0.9375rem] text-muted">
          Type your legal name and where you live. Nothing is saved or sent by this app. Each search link opens Google in a new tab, and only when you tap it does Google see what you typed.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-[2fr_1.5fr_5rem]">
          <Field label="Legal name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" placeholder="First Last" />
          <Field label="City" value={city} onChange={(e) => setCity(e.target.value)} autoComplete="off" />
          <Field label="State" value={st} onChange={(e) => setSt(e.target.value.slice(0, 2))} autoComplete="off" placeholder="TN" maxLength={2} aria-invalid={st !== '' && !STATE_RE.test(st)} />
        </div>

        {inCalifornia && drop && (
          <p className="mt-4 flex items-start gap-2 rounded-xl border border-good/40 bg-good/10 p-3 text-[0.9375rem]">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-good" aria-hidden="true" />
            <span>You live in California, so start with <ExternalLink href={drop.url}>{drop.label}</ExternalLink>: one free request goes to every registered data broker in the state. Then use the list below for sites it may miss.</span>
          </p>
        )}

        {!ready ? (
          <p className="mt-4 text-sm text-muted" aria-live="polite">Enter your name to build the links.</p>
        ) : (
          <ul className="mt-4 divide-y divide-border" aria-live="polite">
            {opsecData.brokers.map((b) => (
              <li key={b.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="font-bold">{b.name}</span>
                <span className="flex flex-wrap gap-x-5 text-[0.9375rem] font-semibold">
                  <ExternalLink href={brokerSearchUrl(b.domain, name, city, st)} className="min-h-11"><Search className="h-4 w-4" aria-hidden="true" /> Find my listing</ExternalLink>
                  <ExternalLink href={b.optOutUrl} className="min-h-11">Opt-out page</ExternalLink>
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-sm text-muted">These sites change their opt-out pages often. If a link does not work, search the site&apos;s name plus &quot;opt out&quot;. Check your results again in about six months.</p>
      </Card>
    </section>
  );
}
