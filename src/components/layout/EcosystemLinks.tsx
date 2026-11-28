import { industryData } from '../../data';

/**
 * "NuRenaissance apps": plain <a href> links to the other NuRenaissance sites, so search engines can follow them. The list lives in
 * industry-data.json (`ecosystem`) so the weekly link audit checks it. Hidden when printing.
 */
export function EcosystemLinks() {
  return (
    <nav aria-label="NuRenaissance apps" className="no-print mt-6">
      <p className="text-sm font-bold text-muted">More from NuRenaissance</p>
      <ul className="mt-2 flex flex-wrap justify-center gap-x-6">
        {industryData.ecosystem.map((e) => (
          <li key={e.id}>
            <a href={e.href} target="_blank" rel="noopener" title={e.text} className="inline-flex min-h-11 items-center text-[0.9375rem] font-bold text-accent underline-offset-4 hover:underline">
              {e.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
