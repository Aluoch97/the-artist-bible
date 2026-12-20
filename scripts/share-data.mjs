// Shared by scripts/share-pages.mjs, scripts/build-share-images.mjs and the tests: every screen that gets its own
// link preview, with its title, description and share-card look (src/data/share-pages.json + the guide files).
import { readdirSync, readFileSync } from 'node:fs';

const root = (p) => new URL(`../${p}`, import.meta.url).pathname;
const data = JSON.parse(readFileSync(root('src/data/share-pages.json'), 'utf8'));

/** Title and summary from a guide's front matter (same rule as the mdx-frontmatter plugin in vite.config.ts). */
function frontmatter(file) {
  const block = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(file, 'utf8'))?.[1] ?? '';
  const out = {};
  for (const line of block.split(/\r?\n/)) {
    const kv = /^(\w+):\s*(.*)$/.exec(line);
    if (kv) out[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, '');
  }
  return out;
}

export function guides() {
  return readdirSync(root('src/content'))
    .filter((f) => /^\d+-.+\.mdx$/.test(f))
    .sort()
    .map((f) => ({ slug: f.replace(/^\d+-/, '').replace(/\.mdx$/, ''), ...frontmatter(root(`src/content/${f}`)) }));
}

/** public/og/<name>.png for a path: /release -> release, /guides/start-here -> guides-start-here. */
export const shareImageName = (path) => path.replace(/^\//, '').replace(/\//g, '-');

export const sharePages = {
  gradients: data.gradients,
  /** Every indexable screen except Home, which keeps the app-wide card. */
  list() {
    const out = [];
    for (const [path, p] of Object.entries(data.pages)) {
      if (path === '/' || p.noindex) continue;
      out.push({ path, ...p });
    }
    for (const g of guides()) {
      const look = data.guides[g.slug];
      if (!look) throw new Error(`Guide "${g.slug}" has no entry under "guides" in src/data/share-pages.json`);
      out.push({ path: `/guides/${g.slug}`, title: g.title, description: g.summary, ...look });
    }
    return out;
  },
};
