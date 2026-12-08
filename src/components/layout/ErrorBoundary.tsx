import { Component, type ErrorInfo, type ReactNode } from 'react';
import { industryData } from '../../data';
import { STORAGE_KEY } from '../../hooks/useLocalProgress';
import { buttonVariants } from '../ui/button';

/** True when a screen's code file could not be loaded (an out-of-date saved copy or a flaky connection), not a bug in the screen. */
export function isLoadFailure(error: Error | null): boolean {
  return !!error && /dynamically imported module|importing a module script|loading chunk|loading css chunk|unexpected token '<'/i.test(`${error.name} ${error.message}`);
}

/** Drops this app's saved copies and service worker, then reloads from the network. Saved work (localStorage) is untouched. */
export async function freshReload(): Promise<void> {
  try {
    const regs = (await navigator.serviceWorker?.getRegistrations?.()) ?? [];
    await Promise.all(regs.map((r) => r.unregister()));
    const keys = (await window.caches?.keys?.()) ?? [];
    await Promise.all(keys.map((k) => window.caches.delete(k)));
  } catch {
    /* nothing to clear: reload anyway */
  }
  const u = new URL(window.location.href);
  u.searchParams.set('r', String(Date.now()));
  window.location.replace(u.toString());
}

interface Props {
  children: ReactNode;
  /** Changing this (e.g. the route) clears a previous error. */
  resetKey?: string;
}
interface State {
  error: Error | null;
  confirmReset: boolean;
}

/**
 * Catches screen crashes so people never get a blank page. Nothing is sent anywhere automatically:
 * the "Report a problem" button just opens a pre-filled GitHub issue the person can edit or discard.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null, confirmReset: false };

  static getDerivedStateFromError(error: Error): State {
    return { error, confirmReset: false };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Screen crashed:', error, info.componentStack);
    // A file that failed to load usually means an old saved copy of the app. Fix it once, automatically.
    if (isLoadFailure(error)) {
      try {
        if (window.sessionStorage.getItem('artist_bible_autofix') !== '1') {
          window.sessionStorage.setItem('artist_bible_autofix', '1');
          void freshReload();
        }
      } catch {
        /* no sessionStorage: the Reload button still works */
      }
    }
  }

  componentDidUpdate(prev: Props): void {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null, confirmReset: false });
  }

  private issueUrl(): string {
    const u = new URL(`${industryData.site.githubRepo}/issues/new`);
    u.searchParams.set('title', 'App crashed on a screen');
    u.searchParams.set('labels', 'bug');
    u.searchParams.set(
      'body',
      `Screen: ${window.location.pathname}\nError: ${this.state.error?.message ?? 'unknown'}\nBrowser: ${navigator.userAgent}\n\nWhat were you doing?\n`,
    );
    return u.toString();
  }

  private eraseAndReload = (): void => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage unavailable: reload anyway */
    }
    window.location.assign('/');
  };

  render(): ReactNode {
    if (!this.state.error) return this.props.children;
    return (
      <section role="alert" className="py-10 text-center">
        <h1 className="font-display text-3xl font-bold">Something went wrong on this screen</h1>
        <p className="mx-auto mt-3 max-w-md text-lg text-muted">Your saved work is safe on this device. Try reloading. If it keeps happening, tell us and we will fix it.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" className={buttonVariants({ variant: 'primary' })} onClick={() => void freshReload()}>Reload</button>
          <a className={buttonVariants({ variant: 'secondary' })} href="/">Go home</a>
          <a className={buttonVariants({ variant: 'secondary' })} href={this.issueUrl()} target="_blank" rel="noopener noreferrer">Report a problem</a>
        </div>
        <p className="mx-auto mt-6 max-w-md break-words text-xs text-muted">Details: {this.state.error.message.slice(0, 160)}</p>
        <div className="mt-8">
          {this.state.confirmReset ? (
            <p className="text-sm text-warn">
              This erases everything saved in the app on this device (backup first if you can).{' '}
              <button type="button" className="cursor-pointer font-bold underline" onClick={this.eraseAndReload}>Yes, erase and restart</button>
            </p>
          ) : (
            <button type="button" className="min-h-11 cursor-pointer text-sm text-muted underline" onClick={() => this.setState({ confirmReset: true })}>
              Still broken? Erase saved data and restart
            </button>
          )}
        </div>
      </section>
    );
  }
}
