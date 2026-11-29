// Share a split sheet as a link, and get a collaborator's answer back, with no server (Nov 29, 2026).
// The whole sheet travels inside the part of the web address after the "#". Browsers never send that part to any server, so the
// names and numbers stay between the people holding the link. Anyone who has the link can read them.
import type { Collaborator, SplitSheetDraft } from '../types/bible';

export const SHARE_MAX_CHARS = 6000;
const MAX_ROWS = 50;

export interface SharedRow { name: string; role: string; master: number; publishing: number }
export interface SharedSheet { title: string; date: string; rows: SharedRow[] }
export interface ShareReply { title: string; date: string; sum: string; name: string; answer: 'agree' | 'dispute'; note: string }

const clip = (v: unknown, n: number) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
const num = (v: unknown) => { const n = Number(v); return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n * 100) / 100)) : 0; };
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function toB64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64Url(s: string): string {
  const pad = s.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(pad + '='.repeat((4 - (pad.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

/** A short fingerprint of the numbers, so a reply can say which version of the sheet it answers. */
export function sheetSum(title: string, rows: { name: string; master: number; publishing: number }[]): string {
  const canon = JSON.stringify([clip(title, 120), rows.map((r) => [clip(r.name, 80), num(r.master), num(r.publishing)])]);
  let h = 0x811c9dc5;
  for (let i = 0; i < canon.length; i++) { h ^= canon.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}

export function draftToShared(d: SplitSheetDraft): SharedSheet {
  return {
    title: clip(d.songTitle, 120) || 'Untitled',
    date: DATE_RE.test(d.sessionDate) ? d.sessionDate : '',
    rows: d.collaborators.slice(0, MAX_ROWS).map((c: Collaborator) => ({ name: clip(c.name, 80), role: clip(c.role, 60), master: num(c.masterPct), publishing: num(c.publishingPct) })),
  };
}
export const draftSum = (d: SplitSheetDraft): string => { const s = draftToShared(d); return sheetSum(s.title, s.rows); };

export function encodeSheet(d: SplitSheetDraft): string {
  const s = draftToShared(d);
  return toB64Url(JSON.stringify({ v: 1, t: s.title, d: s.date, c: s.rows.map((r) => [r.name, r.role, r.master, r.publishing]) }));
}

export function decodeSheet(payload: string): SharedSheet | null {
  try {
    if (!payload || payload.length > SHARE_MAX_CHARS) return null;
    const o = JSON.parse(fromB64Url(payload));
    if (!o || o.v !== 1 || !Array.isArray(o.c) || o.c.length < 1 || o.c.length > MAX_ROWS) return null;
    const rows: SharedRow[] = [];
    for (const r of o.c) {
      if (!Array.isArray(r) || r.length < 4) return null;
      rows.push({ name: clip(r[0], 80), role: clip(r[1], 60), master: num(r[2]), publishing: num(r[3]) });
    }
    return { title: clip(o.t, 120) || 'Untitled', date: DATE_RE.test(String(o.d)) ? String(o.d) : '', rows };
  } catch { return null; }
}

export function encodeReply(r: ShareReply): string {
  return toB64Url(JSON.stringify({ v: 1, k: 'r', t: clip(r.title, 120), d: r.date, s: clip(r.sum, 12), n: clip(r.name, 80), a: r.answer === 'agree' ? 1 : 0, m: clip(r.note, 300) }));
}
export function decodeReply(payload: string): ShareReply | null {
  try {
    if (!payload || payload.length > SHARE_MAX_CHARS) return null;
    const o = JSON.parse(fromB64Url(payload));
    if (!o || o.v !== 1 || o.k !== 'r') return null;
    const name = clip(o.n, 80);
    if (!name) return null;
    return { title: clip(o.t, 120) || 'Untitled', date: DATE_RE.test(String(o.d)) ? String(o.d) : '', sum: clip(o.s, 12), name, answer: o.a === 1 ? 'agree' : 'dispute', note: clip(o.m, 300) };
  } catch { return null; }
}

/** The part after "#" of a link: "c=…" is a shared sheet, "r=…" is a reply. */
export function readHash(hash: string): { kind: 'sheet'; sheet: SharedSheet } | { kind: 'reply'; reply: ShareReply } | { kind: 'bad' } | null {
  const h = hash.replace(/^#/, '');
  if (h.startsWith('c=')) { const s = decodeSheet(h.slice(2)); return s ? { kind: 'sheet', sheet: s } : { kind: 'bad' }; }
  if (h.startsWith('r=')) { const r = decodeReply(h.slice(2)); return r ? { kind: 'reply', reply: r } : { kind: 'bad' }; }
  return null;
}

const ORIGIN = 'https://bible.nrnszn.com';
export const sheetLink = (d: SplitSheetDraft, origin = ORIGIN) => `${origin}/split-sheet#c=${encodeSheet(d)}`;
export const replyLink = (r: ShareReply, origin = ORIGIN) => `${origin}/split-sheet#r=${encodeReply(r)}`;
export const linkFits = (link: string) => link.length - link.indexOf('#') <= SHARE_MAX_CHARS;
