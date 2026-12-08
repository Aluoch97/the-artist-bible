import { Check, ImageIcon, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { industryData } from '../../data';
import { checkCode, checkCover, compareNames, type CoverCheck } from '../../lib/releaseCheck';
import { cn } from '../../lib/utils';
import { BackToTools } from '../ui/BackToTools';
import { Card } from '../ui/card';
import { Field, TextArea } from '../ui/Field';
import { StepHeading } from '../ui/StepHeading';
import { ToolHeader } from '../ui/ToolHeader';

const MAX_IMAGE_MB = 60;

function Mark({ ok }: { ok: boolean }) {
  return ok ? <Check className="mt-0.5 h-5 w-5 shrink-0 text-good" aria-label="Pass" /> : <X className="mt-0.5 h-5 w-5 shrink-0 text-bad" aria-label="Fix" />;
}

function CoverChecker() {
  const [results, setResults] = useState<CoverCheck[] | null>(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function onFile(file: File | undefined) {
    setError(''); setResults(null);
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('That is not an image file.'); return; }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) { setError(`That file is over ${MAX_IMAGE_MB} MB. Use a smaller export.`); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setPreview(url);
      setResults(checkCover({ width: img.naturalWidth, height: img.naturalHeight, bytes: file.size, mime: file.type }, industryData.releaseChecks.coverMinSidePx));
    };
    img.onerror = () => { URL.revokeObjectURL(url); setError('This browser could not open that image. Try a JPEG or PNG.'); };
    img.src = url;
  }

  return (
    <Card className="p-4 sm:p-5">
      <h3 className="font-display text-xl font-bold">Cover art</h3>
      <p className="mt-1 text-[0.9375rem] text-muted">Checks size, shape and file type. It happens in your browser: the image is never uploaded. It can&apos;t tell whether the art has text or links on it, so look for that yourself.</p>
      <div className="mt-3">
        <label htmlFor="cover-file" className="mb-1.5 block text-sm font-bold">Cover image (JPEG or PNG)</label>
        <input id="cover-file" type="file" accept="image/jpeg,image/png" onChange={(e) => onFile(e.target.files?.[0])} className="block w-full text-base file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-xl file:border file:border-border file:bg-surface-2 file:px-4 file:font-semibold file:text-fg" />
      </div>
      <p className="mt-2 text-sm text-bad" role="alert">{error}</p>
      {results && (
        <div className="mt-3 flex gap-3" aria-live="polite">
          {preview && <img src={preview} alt="Your cover art, small preview" className="h-24 w-24 shrink-0 rounded-xl border border-border object-cover" />}
          <ul className="min-w-0 space-y-2 text-[0.9375rem]">
            {results.map((r) => (
              <li key={r.id} className="flex gap-2"><Mark ok={r.ok} /><span>{r.text}</span></li>
            ))}
          </ul>
        </div>
      )}
      {!results && !error && <p className="mt-3 flex items-center gap-2 text-sm text-muted"><ImageIcon className="h-4 w-4" aria-hidden="true" /> Pick an image to check it.</p>}
    </Card>
  );
}

function CodeChecker() {
  const [code, setCode] = useState('');
  const r = checkCode(code);
  return (
    <Card className="p-4 sm:p-5">
      <h3 className="font-display text-xl font-bold">ISRC, UPC or ISWC</h3>
      <p className="mt-1 text-[0.9375rem] text-muted">Paste any code and it tells you which kind it is and whether it&apos;s written correctly. It checks the format only. It can&apos;t tell whether the code was really issued to you.</p>
      <Field label="Code" value={code} maxLength={40} autoComplete="off" spellCheck={false} placeholder="e.g. US-S1Z-20-00001" onChange={(e) => setCode(e.target.value)} className="mt-3" />
      <p className="mt-3 flex items-start gap-2 text-[0.9375rem]" role="status">
        {code.trim() ? <Mark ok={r.ok} /> : null}
        <span>{r.kind && r.ok ? <><strong>{r.kind}</strong>: <span className="font-mono">{r.pretty}</span>. </> : null}{r.message}</span>
      </p>
    </Card>
  );
}

const NAME_LABEL: Record<string, { text: string; ok: boolean }> = {
  reference: { text: 'Your reference spelling', ok: true },
  same: { text: 'Matches exactly', ok: true },
  'spelled-differently': { text: 'Same name, spelled differently (case, spacing, accents or punctuation)', ok: false },
  different: { text: 'A different name', ok: false },
};

function NameChecker() {
  const [text, setText] = useState('');
  const lines = compareNames(text);
  const bad = lines.filter((l) => !NAME_LABEL[l.status]?.ok).length;
  return (
    <Card className="p-4 sm:p-5">
      <h3 className="font-display text-xl font-bold">Artist name spelling</h3>
      <p className="mt-1 text-[0.9375rem] text-muted">Different spellings can split you into several profiles. Type your name as it appears in each place, one per line. The first line is the spelling the others are compared with.</p>
      <TextArea label="Your name, one per line" hint="For example: your distributor form, Spotify, Apple Music, Instagram." value={text} maxLength={2000} placeholder={'Nova Reyes\nNOVA REYES\nNova Reyes'} onChange={(e) => setText(e.target.value)} className="mt-3" />
      {lines.length > 1 && (
        <div aria-live="polite">
          <p className={cn('mt-3 text-sm font-bold', bad ? 'text-bad' : 'text-good')}>{bad ? `${bad} ${bad === 1 ? 'line does' : 'lines do'} not match the first one.` : 'Every line matches.'}</p>
          <ul className="mt-2 space-y-2 text-[0.9375rem]">
            {lines.map((l, i) => {
              const info = NAME_LABEL[l.status]!;
              return (
                <li key={`${i}-${l.name}`} className="flex gap-2"><Mark ok={info.ok} /><span><strong>{l.name}</strong> <span className="text-muted">({info.text})</span></span></li>
              );
            })}
          </ul>
        </div>
      )}
    </Card>
  );
}

/** Three quick on-device checks to run before uploading a release. */
export function ReleaseCheck() {
  return (
    <section>
      <BackToTools />
      <ToolHeader title="Release check" description="Catch the small mistakes that are slow or expensive to fix after your release goes live." />
      <h2 className="sr-only">Checks</h2>
      <div className="space-y-4">
        <CoverChecker />
        <CodeChecker />
        <NameChecker />
      </div>
      <StepHeading title="Then what?" hint="Lock your metadata before you upload." />
      <p className="text-[0.9375rem] text-muted">Read the Distribution &amp; Metadata guide for what each code means and which details to approve with everyone in the credits.</p>
    </section>
  );
}
