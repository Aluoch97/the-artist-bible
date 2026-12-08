import { ExternalLink, Mail, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { industryData } from '../../data';
import { closeAbout, useAboutOpen } from '../../lib/aboutDialog';
import { supportMailto, WEBSITE } from '../../lib/appInfo';
import { Button } from '../ui/button';
import { Logo } from './AppShell';
import { SOCIAL_ICON_PATHS } from './socialIcons';

const linkClass = 'inline-flex min-h-11 items-center text-muted underline underline-offset-4 hover:text-fg';

/**
 * The Info window (same idea as luoh's): name and version, Email support, Visit website, and everything that used to sit in the page footer
 * (social links, About, Add to Home Screen, Privacy, Terms, Admin, the other NuRenaissance apps). Opened by the header logo or the footer Info link.
 */
export function AboutDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const open = useAboutOpen();
  const [release, setRelease] = useState('');

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (open && !dlg.open) dlg.showModal();
    else if (!open && dlg.open) dlg.close();
  }, [open]);

  // The short version number (1.22) comes from the same file the "new version" check reads.
  useEffect(() => {
    if (!open || release) return;
    fetch('/version.json', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { release?: string } | null) => { if (j?.release) setRelease(j.release); })
      .catch(() => {});
  }, [open, release]);

  return (
    <dialog
      ref={ref}
      onClose={closeAbout}
      onClick={(e) => { if (e.target === ref.current) closeAbout(); }}
      aria-labelledby="about-title"
      className="no-print m-auto max-h-[calc(100dvh-1.5rem-env(safe-area-inset-top))] w-[min(24rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-3xl border border-border bg-[var(--surface-solid)] p-0 text-fg backdrop:bg-black/75 open:flex"
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 pt-4">
        <div className="flex items-start gap-3">
          <Logo size={48} />
          <div className="min-w-0 flex-1">
            <h2 id="about-title" className="font-display text-xl font-bold leading-tight">
              The Artist Bible
              {release && <span className="ml-2 rounded-md bg-surface-2 px-1.5 py-0.5 align-middle font-mono text-xs text-muted" data-testid="about-version">Version {release}</span>}
            </h2>
            <p className="mt-0.5 text-[0.8125rem] text-muted">
              Free tools for independent artists. By <span className="font-semibold text-fg">{industryData.site.owner}</span>
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={closeAbout} aria-label="Close" className="-mr-2 -mt-1"><X className="h-5 w-5" aria-hidden="true" /></Button>
        </div>

        <p className="mt-3 text-[0.8125rem] leading-snug text-muted">Everything you enter stays on your device. No accounts, no ads, no cookies. Visits are counted anonymously.</p>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <a href={supportMailto(release)} className="inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-accent px-2 text-sm font-bold text-accent-fg hover:brightness-110">
            <Mail className="h-4 w-4 shrink-0 max-[359px]:hidden" aria-hidden="true" /> Email support
          </a>
          <a href={WEBSITE} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-surface-2 px-2 text-sm font-bold text-fg hover:border-muted">
            <ExternalLink className="h-4 w-4 shrink-0 max-[359px]:hidden" aria-hidden="true" /> Visit website<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>

        <ul aria-label="Social links" className="mx-auto mt-4 flex max-w-[16rem] flex-wrap justify-evenly gap-2">
          {industryData.site.socials.map((s) => (
            <li key={s.label}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${s.label} (opens in a new tab)`}
                className="grid h-10 w-10 place-items-center rounded-full bg-surface-2 text-gold transition-colors hover:bg-border hover:text-fg min-[360px]:h-11 min-[360px]:w-11"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d={SOCIAL_ICON_PATHS[s.icon]} /></svg>
              </a>
            </li>
          ))}
        </ul>

        <nav aria-label="Site links" className="mx-auto mt-3 flex max-w-[19rem] flex-wrap justify-evenly gap-x-4 text-sm">
          <Link to="/about" onClick={closeAbout} className="inline-flex min-h-11 items-center font-bold">About</Link>
          <Link to="/about#install" onClick={closeAbout} className="inline-flex min-h-11 items-center font-bold">Add to Home Screen</Link>
        </nav>
        <p className="mx-auto flex max-w-[22rem] flex-wrap justify-evenly gap-x-3 text-sm">
          <Link to="/privacy" onClick={closeAbout} className={linkClass}>Privacy policy</Link>
          <Link to="/terms" onClick={closeAbout} className={linkClass}>Terms</Link>
          <Link to="/admin" onClick={closeAbout} className={linkClass}>Admin</Link>
        </p>

        <p className="mt-3 text-center text-sm text-muted">&copy; {new Date().getFullYear()} {industryData.site.owner}</p>
      </div>
    </dialog>
  );
}
