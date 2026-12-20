import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { guides, sharePages, shareImageName } from '../scripts/share-data.mjs';
import { pageHtml } from '../scripts/share-pages.mjs';

const root = (p) => new URL(`../${p}`, import.meta.url);
const pages = sharePages.list();
const data = JSON.parse(readFileSync(root('src/data/share-pages.json'), 'utf8'));

test('every guide and screen has its own link-preview picture (npm run share-images)', () => {
  const missing = pages.filter((p) => !existsSync(root(`public/og/${shareImageName(p.path)}.png`))).map((p) => p.path);
  assert.deepEqual(missing, []);
  assert.equal(pages.filter((p) => p.path.startsWith('/guides/')).length, guides().length);
});

test('no leftover pictures in public/og', () => {
  const wanted = new Set(pages.map((p) => `${shareImageName(p.path)}.png`));
  assert.deepEqual(readdirSync(root('public/og')).filter((f) => !wanted.has(f)), []);
});

test('every screen in the app router has a title (or is the 404 page)', () => {
  const app = readFileSync(root('src/App.tsx'), 'utf8');
  const routes = [...app.matchAll(/<Route path="([^"]+)"/g)].map((m) => m[1]).filter((p) => p !== '*' && !p.includes(':'));
  assert.deepEqual(routes.filter((r) => !data.pages[r]), []);
});

test('each card names a real icon and color', async () => {
  const icons = await import('lucide-react');
  for (const p of pages) {
    assert.ok(icons[p.icon], `${p.path}: unknown icon ${p.icon}`);
    assert.ok(data.gradients[p.gradient], `${p.path}: unknown color ${p.gradient}`);
    assert.ok(p.label, `${p.path}: no label`);
  }
});

test('each page copy carries its own title, description, address and picture', () => {
  const template = readFileSync(root('index.html'), 'utf8');
  const page = { path: '/guides/start-here', title: 'Start "Here" & go', description: 'A <b> test.' };
  const html = pageHtml(template, page);
  assert.match(html, /<title>Start &quot;Here&quot; &amp; go · The Artist Bible<\/title>/);
  assert.match(html, /<meta name="description" content="A &lt;b&gt; test\." \/>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/bible\.nrnszn\.com\/guides\/start-here" \/>/);
  assert.match(html, /<meta property="og:url" content="https:\/\/bible\.nrnszn\.com\/guides\/start-here" \/>/);
  assert.match(html, /<meta property="og:image" content="https:\/\/bible\.nrnszn\.com\/og\/guides-start-here\.png" \/>/);
  assert.match(html, /<meta name="twitter:image" content="https:\/\/bible\.nrnszn\.com\/og\/guides-start-here\.png" \/>/);
  assert.match(html, /<meta property="og:image:alt" content="Start &quot;Here&quot; &amp; go, from The Artist Bible" \/>/);
  assert.doesNotMatch(html, /og-image\.png/);
  // The app itself is untouched.
  assert.equal(html.replace(/<head>[\s\S]*<\/head>/, ''), template.replace(/<head>[\s\S]*<\/head>/, ''));
});

test('the site address matches the app data', () => {
  const site = JSON.parse(readFileSync(root('src/data/industry-data.json'), 'utf8')).site.url;
  assert.equal(site, 'https://bible.nrnszn.com');
});
