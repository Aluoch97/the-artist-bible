import { Download, ImageOff } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { Badge } from '../ui/badge';
import { Card } from '../ui/card';

const MAX_BYTES = 40 * 1024 * 1024;

export interface PhotoFindings {
  gps: boolean;
  camera: boolean;
  date: boolean;
}

/**
 * Looks inside a JPEG for the main-table tags that give you away: a GPS pointer (0x8825), camera make/model (0x010F/0x0110)
 * and a date (0x0132). Returns null when the file is not a JPEG with EXIF (PNG, WebP and HEIC are re-saved anyway).
 */
export function readExif(bytes: Uint8Array): PhotoFindings | null {
  if (bytes.length < 12 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let pos = 2;
  while (pos + 4 < bytes.length) {
    if (bytes[pos] !== 0xff) return null;
    const marker = bytes[pos + 1]!;
    if (marker === 0xda || marker === 0xd9) return null; // image data starts: no EXIF seen
    const size = view.getUint16(pos + 2);
    if (marker === 0xe1 && size >= 16 && String.fromCharCode(...bytes.subarray(pos + 4, pos + 8)) === 'Exif') {
      const tiff = pos + 10;
      const little = bytes[tiff] === 0x49;
      if (!little && bytes[tiff] !== 0x4d) return null;
      const u16 = (o: number) => view.getUint16(o, little);
      const u32 = (o: number) => view.getUint32(o, little);
      const ifd = tiff + u32(tiff + 4);
      if (ifd + 2 > bytes.length) return null;
      const count = Math.min(u16(ifd), 200);
      const out: PhotoFindings = { gps: false, camera: false, date: false };
      for (let i = 0; i < count; i++) {
        const entry = ifd + 2 + i * 12;
        if (entry + 12 > bytes.length) break;
        const tag = u16(entry);
        if (tag === 0x8825) out.gps = true;
        if (tag === 0x010f || tag === 0x0110) out.camera = true;
        if (tag === 0x0132) out.date = true;
      }
      return out;
    }
    pos += 2 + size;
  }
  return null;
}

/** Picks a clean copy's file name and type. */
export function cleanName(name: string, type: string): { name: string; type: string } {
  const base = name.replace(/\.[^.]+$/, '').replace(/[^\w\- ]+/g, '').trim() || 'photo';
  if (type === 'image/png') return { name: `${base}-clean.png`, type };
  if (type === 'image/webp') return { name: `${base}-clean.webp`, type };
  return { name: `${base}-clean.jpg`, type: 'image/jpeg' };
}

/** Re-saves a photo through a canvas, which keeps the picture and drops every hidden tag. Nothing is uploaded. */
export function ExifMetadataScrubber() {
  const inputId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ url: string; name: string; before: number; after: number; found: PhotoFindings | null; type: string } | null>(null);

  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);

  const onFile = async (file: File | undefined) => {
    setError('');
    setResult(null);
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { setError('Pick a JPEG, PNG or WebP photo. (iPhone HEIC files: share or export them as JPEG first.)'); return; }
    if (file.size > MAX_BYTES) { setError('That file is over 40 MB. Pick a smaller one.'); return; }
    setBusy(true);
    try {
      const found = file.type === 'image/jpeg' ? readExif(new Uint8Array(await file.arrayBuffer())) : null;
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no canvas');
      ctx.drawImage(bitmap, 0, 0);
      bitmap.close();
      const clean = cleanName(file.name, file.type);
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, clean.type, 0.92));
      if (!blob) throw new Error('no blob');
      setResult({ url: URL.createObjectURL(blob), name: clean.name, before: file.size, after: blob.size, found, type: file.type });
    } catch {
      setError('This browser could not read that photo. Try a JPEG, or another browser.');
    } finally {
      setBusy(false);
    }
  };

  const kb = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

  return (
    <section className="not-prose my-8" aria-label="Photo metadata scrubber">
      <Card className="p-4 sm:p-5">
        <h3 className="font-display text-xl font-bold">Photo metadata scrubber</h3>
        <p className="mt-1 text-[0.9375rem] text-muted">Pick a photo and get a clean copy with the GPS, camera and time tags removed. It happens inside your browser: the photo is never uploaded.</p>
        <label htmlFor={inputId} className="mt-4 block text-sm font-bold">Photo (JPEG, PNG or WebP)</label>
        <input
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ''; }}
          className="mt-1.5 block min-h-11 w-full text-[0.9375rem] file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-xl file:border-0 file:bg-surface-2 file:px-4 file:font-bold file:text-fg"
        />
        <div aria-live="polite">
          {busy && <p className="mt-3 text-sm text-muted">Cleaning…</p>}
          {error && <p className="mt-3 text-sm font-semibold text-bad" role="alert">{error}</p>}
          {result && (
            <div className="mt-4 space-y-3">
              {result.type === 'image/jpeg' && (
                <p className="flex flex-wrap items-center gap-2 text-[0.9375rem]">
                  <span className="font-bold">Found in the original:</span>
                  {result.found && (result.found.gps || result.found.camera || result.found.date) ? (
                    <>
                      {result.found.gps && <Badge variant="bad">GPS location</Badge>}
                      {result.found.camera && <Badge variant="warn">Camera make and model</Badge>}
                      {result.found.date && <Badge variant="warn">Date and time</Badge>}
                    </>
                  ) : (
                    <Badge variant="good">No GPS, camera or date tags</Badge>
                  )}
                </p>
              )}
              <p className="text-sm text-muted">Clean copy: {kb(result.after)} (original {kb(result.before)}). Every hidden tag is gone, including any not listed above. JPEG copies are saved again at high quality, so the file size can change a little.</p>
              <a href={result.url} download={result.name} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-5 font-bold text-accent-fg">
                <Download className="h-5 w-5" aria-hidden="true" /> Download clean copy
              </a>
            </div>
          )}
          {!busy && !result && !error && <p className="mt-3 flex items-center gap-2 text-sm text-muted"><ImageOff className="h-4 w-4" aria-hidden="true" /> No photo picked yet.</p>}
        </div>
      </Card>
    </section>
  );
}
