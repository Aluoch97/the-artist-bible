import type { MDXComponents } from 'mdx/types';
import { Info } from 'lucide-react';
import type { AnchorHTMLAttributes, ReactNode, TableHTMLAttributes } from 'react';
import { Link } from 'react-router-dom';
import { industryData, opsecData } from '../../data';
import { TwoHundredPercent } from '../tools/TwoHundredPercent';
import { formatVerified } from '../../lib/dates';
import { buttonVariants } from './button';
import { ExternalLink } from './ExternalLink';

function Callout({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="not-prose my-6 rounded-2xl border border-gold/40 bg-gold/10 p-4 text-[0.9375rem]">
      <p className="mb-1 flex items-center gap-2 font-bold text-gold">
        <Info className="h-4 w-4" aria-hidden="true" /> {title ?? 'Heads up'}
      </p>
      <div className="space-y-2 text-fg [&_p]:m-0">{children}</div>
    </aside>
  );
}

/** Button-style link to one of the in-app tools. */
function ToolLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <p className="not-prose my-6">
      <Link to={to} className={buttonVariants({ variant: 'primary' })}>{children}</Link>
    </p>
  );
}

/** Pulls a changeable value from industry-data.json so prose never hardcodes fees or URLs. */
function IndustryValue({ id, field }: { id: string; field: 'cost' | 'name' }) {
  const entity = industryData.royaltyEntities.find((e) => e.id === id);
  return <>{entity ? entity[field] : `[missing: ${id}]`}</>;
}

/** Link to a registry/portal by id from industry-data.json. */
function Portal({ id, which = 'officialUrl', children }: { id: string; which?: 'officialUrl' | 'secondaryUrl'; children: ReactNode }) {
  const entity = industryData.royaltyEntities.find((e) => e.id === id);
  const url = entity?.[which];
  return url ? <ExternalLink href={url}>{children}</ExternalLink> : <>{children}</>;
}

function ResourceLink({ id, children }: { id: string; children?: ReactNode }) {
  const res = industryData.resources.find((r) => r.id === id);
  return res ? <ExternalLink href={res.url}>{children ?? res.label}</ExternalLink> : <>{children}</>;
}

/** A link from src/data/opsec.json, so the address lives in one place. */
function OpsecLink({ id, children }: { id: string; children?: ReactNode }) {
  const link = opsecData.links.find((l) => l.id === id);
  return link ? <ExternalLink href={link.url}>{children ?? link.label}</ExternalLink> : <>{children}</>;
}

/** Starting prices for virtual addresses and P.O. boxes, from src/data/opsec.json so prices stay out of prose. */
function AddressOptions() {
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-xl border border-border" tabIndex={0} role="region" aria-label="Virtual address options, scrolls sideways">
      <table className="min-w-[34rem] w-full text-left text-[0.9375rem]">
        <thead className="bg-surface-2 text-xs font-bold uppercase tracking-wide text-muted">
          <tr><th scope="col" className="p-3">Option</th><th scope="col" className="p-3">Starting price</th><th scope="col" className="p-3">Good to know</th></tr>
        </thead>
        <tbody>
          {opsecData.addressOptions.map((o) => (
            <tr key={o.id} className="border-t border-border align-top">
              <th scope="row" className="p-3 font-semibold"><ExternalLink href={o.url}>{o.name}</ExternalLink></th>
              <td className="p-3">{o.from}</td>
              <td className="p-3 text-muted">{o.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-border p-3 text-xs text-muted">Starting prices as of {opsecData.reviewed}. They change, so confirm on the provider&apos;s site.</p>
    </div>
  );
}

/** A changeable fact (a wait time, a threshold) for the "Your First Song Is Live" guide, from industry-data.json. */
function Fact({ id }: { id: string }) {
  return <>{industryData.firstRelease.facts[id] ?? `[missing: ${id}]`}</>;
}

/** Artist photo sizes per platform, from industry-data.json so the numbers live in one place. */
function ArtistPhotoSpecs() {
  const { photoSpecs, reviewed } = industryData.firstRelease;
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-xl border border-border" tabIndex={0} role="region" aria-label="Artist photo sizes, scrolls sideways">
      <table className="min-w-[40rem] w-full text-left text-[0.9375rem]">
        <thead className="bg-surface-2 text-xs font-bold uppercase tracking-wide text-muted">
          <tr><th scope="col" className="p-3">Where</th><th scope="col" className="p-3">Profile photo</th><th scope="col" className="p-3">Wide image</th><th scope="col" className="p-3">Good to know</th></tr>
        </thead>
        <tbody>
          {photoSpecs.map((p) => {
            const link = industryData.resources.find((r) => r.id === p.linkId);
            return (
              <tr key={p.id} className="border-t border-border align-top">
                <th scope="row" className="p-3 font-semibold">{link ? <ExternalLink href={link.url}>{p.name}</ExternalLink> : p.name}</th>
                <td className="p-3">{p.profile}</td>
                <td className="p-3">{p.wide}</td>
                <td className="p-3 text-muted">{p.note}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="border-t border-border p-3 text-xs text-muted">Sizes as of {formatVerified(reviewed)}, from each platform&apos;s own help pages. They change, so check the linked page before you upload.</p>
    </div>
  );
}

function SmartLink({ href = '', children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (href.startsWith('/')) return <Link to={href} {...rest}>{children}</Link>;
  return <ExternalLink href={href}>{children}</ExternalLink>;
}

/** Wide tables scroll inside their own box instead of pushing the page sideways on phones. */
function ScrollTable(props: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="my-6 overflow-x-auto rounded-xl border border-border" tabIndex={0} role="region" aria-label="Table, scrolls sideways">
      <table {...props} className="!my-0 min-w-[34rem]" />
    </div>
  );
}

export const mdxComponents: MDXComponents = {
  a: SmartLink,
  table: ScrollTable,
  Callout,
  ToolLink,
  IndustryValue,
  Portal,
  ResourceLink,
  TwoHundredPercent,
  OpsecLink,
  AddressOptions,
  Fact,
  ArtistPhotoSpecs,
};
