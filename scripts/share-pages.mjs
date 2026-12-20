// Runs right after `vite build` (before stamp-version). Link previews (iMessage, Instagram, X, Facebook, Slack) read only the
// HTML a page sends, not what the app's code changes later. So for every screen in src/data/share-pages.json and every guide,
// this writes a copy of dist/index.html whose title, description, canonical link and share picture are that screen's own:
// dist/release.html, dist/guides/start-here.html ... Cloudflare Pages serves /release from release.html. The app inside is the same.
// These copies are written after the offline cache list is made, so they are not saved on phones (the offline app uses index.html).
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { sharePages, shareImageName } from './share-data.mjs';

const DIST = process.argv[2] || 'dist';
const SITE = 'https://bible.nrnszn.com';
const SITE_NAME = 'The Artist Bible';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Replaces the content of one tag in the HTML; fails the build if the tag is missing, so a renamed tag can't slip through. */
function swap(html, re, value, what) {
  if (!re.test(html)) throw new Error(`share-pages: could not find ${what} in index.html`);
  return html.replace(re, (_m, a, _old, b) => `${a}${value}${b}`);
}

export function pageHtml(template, page) {
  const full = esc(`${page.title} · ${SITE_NAME}`);
  const desc = esc(page.description);
  const url = `${SITE}${page.path}`;
  const image = `${SITE}/og/${shareImageName(page.path)}.png`;
  const alt = esc(`${page.title}, from The Artist Bible`); // same words as shareImageAlt() in src/hooks/usePageMeta.ts
  let h = template;
  h = swap(h, /(<title>)([^<]*)(<\/title>)/, full, '<title>');
  h = swap(h, /(<meta name="description" content=")([^"]*)(")/, desc, 'description');
  h = swap(h, /(<link rel="canonical" href=")([^"]*)(")/, url, 'canonical link');
  h = swap(h, /(<meta property="og:title" content=")([^"]*)(")/, full, 'og:title');
  h = swap(h, /(<meta property="og:description" content=")([^"]*)(")/, desc, 'og:description');
  h = swap(h, /(<meta property="og:url" content=")([^"]*)(")/, url, 'og:url');
  h = swap(h, /(<meta property="og:image" content=")([^"]*)(")/, image, 'og:image');
  h = swap(h, /(<meta property="og:image:alt" content=")([^"]*)(")/, alt, 'og:image:alt');
  h = swap(h, /(<meta name="twitter:title" content=")([^"]*)(")/, full, 'twitter:title');
  h = swap(h, /(<meta name="twitter:description" content=")([^"]*)(")/, desc, 'twitter:description');
  h = swap(h, /(<meta name="twitter:image" content=")([^"]*)(")/, image, 'twitter:image');
  return h;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const template = await readFile(join(DIST, 'index.html'), 'utf8');
  let n = 0;
  for (const page of sharePages.list()) {
    const img = join(DIST, 'og', `${shareImageName(page.path)}.png`);
    if (!existsSync(img)) throw new Error(`share-pages: missing ${img}. Run npm run share-images and commit public/og.`);
    const out = join(DIST, `${page.path.slice(1)}.html`);
    await mkdir(dirname(out), { recursive: true });
    await writeFile(out, pageHtml(template, page));
    n++;
  }
  console.log(`share-pages: wrote ${n} pages with their own link previews`);
}
