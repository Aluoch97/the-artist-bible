/** Format checks for release codes, cover art and artist-name spelling. Pure, so they can be tested on their own. */

export type CodeKind = 'ISRC' | 'UPC' | 'ISWC';
export interface CodeResult {
  kind: CodeKind | null;
  ok: boolean;
  /** The code in its usual written form, when it is valid. */
  pretty?: string;
  message: string;
}

const digitsOnly = (s: string) => s.replace(/[^0-9]/g, '');

/** GS1 check digit for UPC-A (12 digits) and EAN-13 (13 digits): from the right, weights 3,1,3,1... */
export function gs1CheckOk(code: string): boolean {
  if (!/^\d{12,13}$/.test(code)) return false;
  const body = code.slice(0, -1);
  let sum = 0;
  for (let i = 0; i < body.length; i++) {
    const d = Number(body[body.length - 1 - i]);
    sum += i % 2 === 0 ? d * 3 : d;
  }
  return (10 - (sum % 10)) % 10 === Number(code[code.length - 1]);
}

/** ISWC check digit: 1 + sum(position * digit) for the nine digits, then to the next multiple of 10. */
export function iswcCheckOk(nine: string, check: string): boolean {
  if (!/^\d{9}$/.test(nine) || !/^\d$/.test(check)) return false;
  let sum = 1;
  for (let i = 0; i < 9; i++) sum += (i + 1) * Number(nine[i]);
  return (10 - (sum % 10)) % 10 === Number(check);
}

export function checkCode(input: string): CodeResult {
  const raw = input.trim().toUpperCase().replace(/\s+/g, '');
  if (!raw) return { kind: null, ok: false, message: 'Type or paste a code to check it.' };

  if (/^T[-.]?[\d.\-]+$/.test(raw)) {
    const d = digitsOnly(raw.slice(1));
    if (d.length !== 10) return { kind: 'ISWC', ok: false, message: 'An ISWC is a T followed by 10 digits (9, then a check digit).' };
    if (!iswcCheckOk(d.slice(0, 9), d.slice(9))) return { kind: 'ISWC', ok: false, message: 'The last digit does not match the others. Check for a typo.' };
    return { kind: 'ISWC', ok: true, pretty: `T-${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d[9]}`, message: 'Looks like a valid ISWC (the code for the song itself).' };
  }

  if (/^[A-Z]{2}[-]?[A-Z0-9]{3}[-]?\d{2}[-]?\d{5}$/.test(raw)) {
    const c = raw.replace(/-/g, '');
    return { kind: 'ISRC', ok: true, pretty: `${c.slice(0, 2)}-${c.slice(2, 5)}-${c.slice(5, 7)}-${c.slice(7)}`, message: 'Looks like a valid ISRC (the code for this one recording). The format is checked; whether it was really issued to you is not.' };
  }

  const d = digitsOnly(raw);
  if (d === raw.replace(/-/g, '') && (d.length === 12 || d.length === 13)) {
    const kind = 'UPC';
    if (!gs1CheckOk(d)) return { kind, ok: false, message: 'The last digit does not match the others. Check for a typo.' };
    return { kind, ok: true, pretty: d, message: `Looks like a valid ${d.length === 12 ? 'UPC' : 'EAN'} (the barcode for the whole release).` };
  }

  if (/^[A-Z]{2}[-]?[A-Z0-9]{3}[-]?\d+/.test(raw)) {
    return { kind: 'ISRC', ok: false, message: 'An ISRC has 12 characters: 2 letters (country), 3 letters or numbers (who issued it), 2 digits (year), 5 digits.' };
  }
  if (/^\d+$/.test(d) && d.length > 0 && d === raw.replace(/-/g, '')) {
    return { kind: 'UPC', ok: false, message: `A UPC has 12 digits (EAN: 13). This has ${d.length}.` };
  }
  return { kind: null, ok: false, message: 'This does not look like an ISRC, UPC or ISWC.' };
}

export interface CoverFacts { width: number; height: number; bytes: number; mime: string }
export interface CoverCheck { id: string; ok: boolean; text: string }

export function checkCover(f: CoverFacts, minSide: number): CoverCheck[] {
  const mb = (f.bytes / 1024 / 1024).toFixed(1);
  return [
    { id: 'square', ok: f.width === f.height, text: f.width === f.height ? `Square (${f.width} x ${f.height})` : `Not square (${f.width} x ${f.height}). Stores need a square image.` },
    { id: 'size', ok: Math.min(f.width, f.height) >= minSide, text: Math.min(f.width, f.height) >= minSide ? `Big enough (at least ${minSide} px on each side)` : `Smaller than ${minSide} x ${minSide} px. Some distributors accept less, but ${minSide} x ${minSide} is the safe size, so check yours.` },
    { id: 'format', ok: f.mime === 'image/jpeg' || f.mime === 'image/png', text: f.mime === 'image/jpeg' || f.mime === 'image/png' ? `${f.mime === 'image/png' ? 'PNG' : 'JPEG'} is accepted by distributors` : 'Use a JPEG or PNG.' },
    { id: 'file', ok: true, text: `File size ${mb} MB (your distributor may have its own limit)` },
  ];
}

const strip = (s: string) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

export interface NameLine { name: string; status: 'reference' | 'same' | 'spelled-differently' | 'different' }

/** Compares every line with the first one. "Spelled differently" means the same letters with different case, spacing, accents or punctuation. */
export function compareNames(input: string): NameLine[] {
  const names = input.split('\n').map((n) => n.trim()).filter(Boolean);
  const first = names[0];
  if (first === undefined) return [];
  return names.map((name, i) => {
    if (i === 0) return { name, status: 'reference' as const };
    if (name === first) return { name, status: 'same' as const };
    return { name, status: strip(name) === strip(first) ? ('spelled-differently' as const) : ('different' as const) };
  });
}
