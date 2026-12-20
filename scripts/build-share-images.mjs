#!/usr/bin/env node
// Draws the link-preview picture (1200x630) for every guide and screen into public/og/, from src/data/share-pages.json
// and the guide files' title and summary. Home keeps the app-wide card (public/og-image.png).
//
//   npm run share-images
//
// Run it after adding a guide or screen, or after changing a title, and commit the pictures (the build does not draw them).
// Text uses the Inter font installed on this computer (fc-list | grep Inter); the pictures look wrong without it.
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as icons from 'lucide-react';
import sharp from 'sharp';
import { sharePages, shareImageName } from './share-data.mjs';

const root = (p) => new URL(`../${p}`, import.meta.url).pathname;
const W = 1200;
const H = 630;
const FONT = 'Inter';
const only = process.argv.slice(2).filter((a) => !a.startsWith('-'));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Measures text by drawing it and trimming the empty space (no font-metrics library needed).
const widths = new Map();
async function measure(text, size, weight) {
  const key = `${size}|${weight}|${text}`;
  if (widths.has(key)) return widths.get(key);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(text.length * size)}" height="${size * 2}"><rect width="100%" height="100%" fill="#000"/><text x="${size / 2}" y="${size * 1.4}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="#fff">${esc(text)}</text></svg>`;
  const { info } = await sharp(Buffer.from(svg)).trim({ threshold: 10 }).toBuffer({ resolveWithObject: true });
  widths.set(key, info.width);
  return info.width;
}

/** Splits text into lines no wider than maxW. Returns null when it needs more than maxLines. */
async function wrap(text, size, weight, maxW, maxLines) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (!line || (await measure(next, size, weight)) <= maxW) {
      line = next;
      continue;
    }
    lines.push(line);
    line = word;
  }
  if (line) lines.push(line);
  return lines.length <= maxLines ? lines : null;
}

function iconSvg(name, size, color) {
  const Icon = icons[name];
  if (!Icon) throw new Error(`Unknown lucide icon "${name}" in share-pages.json`);
  return renderToStaticMarkup(createElement(Icon, { size, color, strokeWidth: 1.6, absoluteStrokeWidth: false }));
}

const logo = (await sharp(root('design/logo.png')).resize(104, 104).png().toBuffer()).toString('base64');

async function card(page) {
  const [g1, g2] = sharePages.gradients[page.gradient] ?? sharePages.gradients.orange;
  const TX = 520; // left edge of the text column
  const TW = W - TX - 80; // its width

  // Title: as big as fits in two lines, else smaller in three.
  let size = 0;
  let lines = null;
  for (const s of [76, 68, 60, 54]) {
    lines = await wrap(page.title, s, 700, TW, s >= 68 ? 2 : 3);
    if (lines) { size = s; break; }
  }
  if (!lines) throw new Error(`Title too long for a share card: ${page.title}`);
  const lead = Math.round(size * 1.1);
  // The card's line under the title: its own "tagline" if set, else the whole description. Never cut short.
  const tagline = page.tagline ?? page.description;
  const summary = await wrap(tagline, 27, 400, TW, lines.length >= 3 ? 1 : 2);
  if (!summary) throw new Error(`Line under the title is too long for ${page.path}; add a shorter "tagline" in share-pages.json: ${tagline}`);

  const blockH = 40 /* label */ + 26 + lines.length * lead + 24 + summary.length * 38;
  let y = Math.round((H - blockH) / 2) + 6;
  const parts = [];
  const labelW = (await measure(page.label.toUpperCase(), 20, 700)) + 20 * 0.14 * page.label.length + 36;
  parts.push(`<rect x="${TX}" y="${y}" width="${labelW}" height="40" rx="20" fill="${g1}" fill-opacity="0.16" stroke="${g1}" stroke-opacity="0.45"/>`);
  parts.push(`<text x="${TX + 18}" y="${y + 27}" font-family="${FONT}" font-size="20" font-weight="700" letter-spacing="2.8" fill="${g2}">${esc(page.label.toUpperCase())}</text>`);
  y += 40 + 26;
  for (const l of lines) {
    y += size * 0.86;
    parts.push(`<text x="${TX - 3}" y="${Math.round(y)}" font-family="${FONT}" font-size="${size}" font-weight="700" letter-spacing="-1" fill="#fcefe3">${esc(l)}</text>`);
    y += lead - size * 0.86;
  }
  y += 24;
  for (const l of summary) {
    y += 28;
    parts.push(`<text x="${TX}" y="${Math.round(y)}" font-family="${FONT}" font-size="27" font-weight="400" fill="#cdb39d">${esc(l)}</text>`);
    y += 10;
  }

  const brandW = await measure('The Artist Bible', 23, 600);
  const tile = 340;
  const tx = 110;
  const ty = Math.round((H - tile) / 2);
  const icon = iconSvg(page.icon, 190, '#2a1608')
    .replace('<svg ', `<svg x="${tx + (tile - 190) / 2}" y="${ty + (tile - 190) / 2}" `);

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="glow1" cx="0.22" cy="0.18" r="0.7"><stop offset="0" stop-color="#f08a3c" stop-opacity="0.26"/><stop offset="1" stop-color="#f08a3c" stop-opacity="0"/></radialGradient>
    <radialGradient id="glow2" cx="0.92" cy="0.95" r="0.6"><stop offset="0" stop-color="#d6528c" stop-opacity="0.16"/><stop offset="1" stop-color="#d6528c" stop-opacity="0"/></radialGradient>
    <linearGradient id="tile" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g1}"/><stop offset="1" stop-color="${g2}"/></linearGradient>
    <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.35"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="24"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="#17100c"/>
  <rect width="${W}" height="${H}" fill="url(#glow1)"/>
  <rect width="${W}" height="${H}" fill="url(#glow2)"/>
  <rect x="${tx + 10}" y="${ty + 26}" width="${tile - 20}" height="${tile - 10}" rx="72" fill="#000" fill-opacity="0.55" filter="url(#blur)"/>
  <rect x="${tx}" y="${ty}" width="${tile}" height="${tile}" rx="72" fill="url(#tile)"/>
  <rect x="${tx}" y="${ty}" width="${tile}" height="${tile}" rx="72" fill="url(#sheen)"/>
  <rect x="${tx + 1}" y="${ty + 1}" width="${tile - 2}" height="${tile - 2}" rx="71" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="2"/>
  ${icon}
  ${parts.join('\n  ')}
  <image x="${TX - 4}" y="${H - 92}" width="52" height="52" xlink:href="data:image/png;base64,${logo}"/>
  <text x="${TX + 58}" y="${H - 58}" font-family="${FONT}" font-size="23" font-weight="600" fill="#f3c46b">The Artist Bible</text>
  <text x="${TX + 58 + brandW + 14}" y="${H - 58}" font-family="${FONT}" font-size="23" font-weight="400" fill="#cdb39d">·  bible.nrnszn.com</text>
</svg>`;
}

mkdirSync(root('public/og'), { recursive: true });
const wanted = new Set();
const failed = [];
for (const page of sharePages.list()) {
  const name = shareImageName(page.path);
  wanted.add(`${name}.png`);
  if (only.length && !only.includes(page.path)) continue;
  let svg;
  try { svg = await card(page); } catch (e) { failed.push(e.message); continue; }
  if (process.argv.includes('--svg')) writeFileSync(`/tmp/${name}.svg`, svg);
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true, quality: 100, effort: 10, dither: 1 }).toFile(root(`public/og/${name}.png`));
  console.log(`public/og/${name}.png  ${page.title}`);
}
const stray = readdirSync(root('public/og')).filter((f) => !wanted.has(f));
if (stray.length) console.log(`Not used by any page (delete them?): ${stray.join(', ')}`);
if (failed.length) { console.error(failed.join('\n')); process.exit(1); }
