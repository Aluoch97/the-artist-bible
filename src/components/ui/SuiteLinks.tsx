import { industryData } from '../../data';
import { cn } from '../../lib/utils';
import { Card } from './card';
import { ExternalLink } from './ExternalLink';

interface Props {
  /** Which NuRenaissance tools to point to. */
  apps: ('luoh' | 'directory')[];
  heading: string;
  /** Optional page-specific wording instead of the shared blurb. */
  blurbs?: Partial<Record<'luoh' | 'directory', string>>;
  className?: string;
}

/**
 * "More help" card that points to the other NuRenaissance tools. The names, addresses and blurbs live in
 * industry-data.json (`suite`) so the weekly link audit checks them. Hidden when printing.
 */
export function SuiteLinks({ apps, heading, blurbs, className }: Props) {
  return (
    <Card className={cn('no-print mt-6 p-4', className)}>
      <h2 className="font-display text-base font-bold">{heading}</h2>
      <ul className="mt-2 space-y-3">
        {apps.map((id) => {
          const app = industryData.suite[id];
          return (
            <li key={id}>
              <ExternalLink href={app.url} className="min-h-11 font-bold">
                {app.name}
              </ExternalLink>
              <p className="text-sm text-muted">{blurbs?.[id] ?? app.blurb}</p>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-muted">Free tools from NuRenaissance Media. They open in a new tab.</p>
    </Card>
  );
}
