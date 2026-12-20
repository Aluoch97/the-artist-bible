import { useLocation } from 'react-router-dom';
import { getChapter } from '../../content';
import { usePageMeta } from '../../hooks/usePageMeta';
import shareData from '../../data/share-pages.json';

interface Meta {
  title: string | null;
  description: string;
  noindex?: boolean;
}

// Titles, descriptions and share-card looks for every screen live in one file, shared with the build scripts.
const STATIC: Record<string, Meta> = shareData.pages;
const GUIDES: Record<string, unknown> = shareData.guides;

/** public/og/<name>.png for a screen (made by scripts/build-share-images.mjs); Home keeps the app-wide card. */
const shareImage = (path: string) => (path === '/' ? '/og-image.png' : `/og/${path.slice(1).replace(/\//g, '-')}.png`);

/** Sets the title, description and canonical link for whichever screen is showing. */
export function RouteMeta() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/$/, '') || '/';
  const chapter = path.startsWith('/guides/') ? getChapter(path.slice('/guides/'.length)) : undefined;
  const known = STATIC[path] ?? (chapter ? { title: chapter.title, description: chapter.summary } : null);
  const hasCard = Boolean(known && !known.noindex && (path === '/' || STATIC[path] || (chapter && GUIDES[chapter.slug])));

  usePageMeta(
    known ? known.title : 'Page not found',
    known ? known.description : 'That page does not exist.',
    known ? path : '/',
    !known || Boolean(known.noindex),
    hasCard ? shareImage(path) : '/og-image.png',
  );
  return null;
}
