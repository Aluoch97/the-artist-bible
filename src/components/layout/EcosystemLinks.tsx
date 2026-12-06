import { industryData } from '../../data';

/**
 * "NuRenaissance apps": plain <a href> links to the other NuRenaissance sites, so search engines can follow them. The list lives in
 * industry-data.json (`ecosystem`) so the weekly link audit checks it. Hidden when printing.
 */
export function EcosystemLinks() {
  return (
    <nav aria-label="NuRenaissance apps" className="no-print mt-6">
      <p className="text-center text-sm font-bold text-muted">More from NuRenaissance</p>
      <ul className="mx-auto mt-2 grid max-w-xs grid-cols-2 gap-x-4">
        {industryData.ecosystem.map((e) => (
          <li key={e.id} className="flex justify-center">
            <a href={e.href} target="_blank" rel="noopener" title={e.text} className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-[0.9375rem] font-bold text-accent underline-offset-4 hover:underline">
              {e.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
