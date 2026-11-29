import { AlertCircle, Check, CheckCircle2, ClipboardCopy, Send, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLocalProgress } from '../../hooks/useLocalProgress';
import { copyText } from '../../lib/clipboard';
import { formatISOForDisplay, todayISO } from '../../lib/dates';
import { draftSum, readHash, replyLink, sheetSum, type ShareReply, type SharedSheet } from '../../lib/splitShare';
import { fmtPct } from '../../lib/splitSheet';
import { Button } from '../ui/button';
import { Card } from '../ui/card';

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** What a collaborator sees when someone sends them a split-sheet link: the numbers, and a way to answer. */
function ReviewSheet({ sheet, onClose }: { sheet: SharedSheet; onClose: () => void }) {
  const names = sheet.rows.map((r) => r.name).filter(Boolean);
  const [who, setWho] = useState(names.length === 1 ? names[0]! : '');
  const [answer, setAnswer] = useState<'agree' | 'dispute' | ''>('');
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);
  const masterTotal = Math.round(sheet.rows.reduce((a, r) => a + r.master, 0) * 100) / 100;
  const pubTotal = Math.round(sheet.rows.reduce((a, r) => a + r.publishing, 0) * 100) / 100;
  const addsUp = masterTotal === 100 && pubTotal === 100;
  const ready = who !== '' && answer !== '' && (answer === 'agree' || note.trim() !== '');
  const reply: ShareReply | null = ready
    ? { title: sheet.title, date: sheet.date, sum: sheetSum(sheet.title, sheet.rows), name: who, answer: answer as 'agree' | 'dispute', note: note.trim() }
    : null;
  const link = reply ? replyLink(reply) : '';
  const message = reply
    ? `${reply.answer === 'agree' ? 'I agree' : 'I do not agree yet'} with the split sheet for "${sheet.title}" (I'm ${who}).${reply.note ? `\n"${reply.note}"` : ''}\n\nOpen this link to see my answer in your split sheet:\n${link}`
    : '';

  async function share() {
    try { if (navigator.share) { await navigator.share({ title: 'My answer on the split sheet', text: message }); return; } } catch { /* fall back to copy */ }
    setCopied(await copyText(message));
    window.setTimeout(() => setCopied(false), 2500);
  }

  return (
    <Card className="no-print mb-6 border-accent/40 p-4 sm:p-5" data-testid="split-review">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-accent">Someone sent you a split sheet</p>
          <h2 className="font-display text-xl font-bold">{sheet.title}</h2>
          {sheet.date && <p className="text-sm text-muted">Session: {formatISOForDisplay(sheet.date)}</p>}
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close and start my own sheet"><X className="h-5 w-5" aria-hidden="true" /></Button>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-border">
        <table className="w-full text-left text-[0.9375rem]">
          <thead className="bg-surface-2 text-xs font-bold uppercase tracking-wide text-muted">
            <tr><th className="px-3 py-2">Name</th><th className="whitespace-nowrap px-2 py-2 text-right">Recording</th><th className="whitespace-nowrap px-2 py-2 text-right">Song</th></tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sheet.rows.map((r, i) => (
              <tr key={i}>
                <td className="px-3 py-2"><span className="font-semibold">{r.name || 'Unnamed'}</span>{r.role && <span className="block text-xs text-muted">{r.role}</span>}</td>
                <td className="px-2 py-2 text-right font-bold tabular-nums">{fmtPct(r.master)}</td>
                <td className="px-2 py-2 text-right font-bold tabular-nums">{fmtPct(r.publishing)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!addsUp && (
        <p className="mt-3 flex items-start gap-2 text-sm text-warn"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> These numbers do not add up to 100% (recording {fmtPct(masterTotal)}, song {fmtPct(pubTotal)}). Ask them to fix it before you agree.</p>
      )}

      <div className="mt-4">
        <label htmlFor="sc-who" className="mb-1.5 block font-bold">Which one are you?</label>
        <select id="sc-who" value={who} onChange={(e) => setWho(e.target.value)} className="h-12 w-full rounded-xl border border-border bg-bg px-4 text-base focus-visible:border-accent">
          <option value="">Pick your name</option>
          {names.map((n, i) => <option key={i} value={n}>{n}</option>)}
        </select>
      </div>

      <fieldset className="mt-4">
        <legend className="mb-1.5 font-bold">Do these numbers look right to you?</legend>
        <div className="flex flex-wrap gap-2">
          <Button variant={answer === 'agree' ? 'primary' : 'secondary'} aria-pressed={answer === 'agree'} onClick={() => setAnswer('agree')}><Check className="h-4 w-4" aria-hidden="true" /> Yes, I agree</Button>
          <Button variant={answer === 'dispute' ? 'primary' : 'secondary'} aria-pressed={answer === 'dispute'} onClick={() => setAnswer('dispute')}><AlertCircle className="h-4 w-4" aria-hidden="true" /> Something's wrong</Button>
        </div>
      </fieldset>

      {(answer === 'dispute' || answer === 'agree') && (
        <div className="mt-4">
          <label htmlFor="sc-note" className="mb-1.5 block font-bold">{answer === 'dispute' ? 'What should change?' : 'A note (optional)'}</label>
          <textarea id="sc-note" value={note} maxLength={300} rows={3} onChange={(e) => setNote(e.target.value)} className="w-full rounded-xl border border-border bg-bg px-4 py-3 text-base focus-visible:border-accent" placeholder={answer === 'dispute' ? 'For example: I thought we said 50/50 on the song' : ''} />
        </div>
      )}

      {reply && (
        <div className="mt-4 rounded-2xl bg-surface-2 p-4" role="status">
          <p className="font-bold">Send this back to whoever sent you the sheet</p>
          <p className="mt-1 whitespace-pre-line break-words text-sm text-muted">{message}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="primary" onClick={share}><Send className="h-4 w-4" aria-hidden="true" /> Send my answer</Button>
            <Button onClick={async () => { setCopied(await copyText(message)); window.setTimeout(() => setCopied(false), 2500); }}>
              {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <ClipboardCopy className="h-4 w-4" aria-hidden="true" />} {copied ? 'Copied' : 'Copy message'}
            </Button>
          </div>
        </div>
      )}
      <p className="mt-4 text-xs text-muted">This is a quick way to confirm the numbers. It is not a signed agreement: ask for the PDF and sign it too. Nothing you enter here is stored by the app or sent to a server; your answer travels in the link you send back.</p>
    </Card>
  );
}

/** The sheet's owner opens a collaborator's reply link and records it on their own sheet. */
function RecordReply({ reply, onClose }: { reply: ShareReply; onClose: () => void }) {
  const { state, updateSplitSheet } = useLocalProgress();
  const draft = state.splitSheetDraft;
  const match = draft.collaborators.find((c) => sameName(c.name, reply.name));
  const titleMatches = sameName(draft.songTitle || 'Untitled', reply.title);
  const stale = draftSum(draft) !== reply.sum;
  const [done, setDone] = useState(false);

  function record() {
    if (!match) return;
    updateSplitSheet((d) => ({ ...d, collaborators: d.collaborators.map((c) => (c.id === match.id ? { ...c, confirm: { answer: reply.answer, note: reply.note, on: todayISO(), sum: reply.sum } } : c)) }));
    setDone(true);
  }

  return (
    <Card className="no-print mb-6 border-accent/40 p-4 sm:p-5" data-testid="split-reply">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-accent">An answer to your split sheet</p>
          <h2 className="font-display text-xl font-bold">{reply.name} {reply.answer === 'agree' ? 'agrees' : 'does not agree yet'}</h2>
          <p className="text-sm text-muted">On "{reply.title}"</p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close"><X className="h-5 w-5" aria-hidden="true" /></Button>
      </div>
      {reply.note && <p className="mt-3 rounded-2xl bg-surface-2 p-3 text-[0.9375rem]">"{reply.note}"</p>}
      {!titleMatches && <p className="mt-3 flex items-start gap-2 text-sm text-warn"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> The sheet open on this device is "{draft.songTitle.trim() || 'Untitled'}", not "{reply.title}". Open the right song under "Your songs" first.</p>}
      {titleMatches && !match && <p className="mt-3 flex items-start gap-2 text-sm text-warn"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> There is nobody called "{reply.name}" on this sheet, so there is nowhere to record it.</p>}
      {titleMatches && match && stale && <p className="mt-3 flex items-start gap-2 text-sm text-warn"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> The numbers on your sheet changed since {reply.name} answered, so this answer is about an older version.</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        {!done && <Button variant="primary" disabled={!match || !titleMatches} onClick={record}><CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Record it on my sheet</Button>}
        {done && <p className="flex items-center gap-2 font-bold text-good" role="status"><CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Recorded. It shows next to {reply.name} on your sheet.</p>}
        <Button onClick={onClose}>{done ? 'Back to my sheet' : 'Not now'}</Button>
      </div>
    </Card>
  );
}

/** Shows a card above the split sheet when the address carries a shared sheet (#c=) or a reply (#r=). */
export function SplitConfirm() {
  const { hash, pathname } = useLocation();
  const navigate = useNavigate();
  const info = useMemo(() => readHash(hash), [hash]);
  if (!info) return null;
  const close = () => navigate(pathname, { replace: true });
  if (info.kind === 'sheet') return <ReviewSheet sheet={info.sheet} onClose={close} />;
  if (info.kind === 'reply') return <RecordReply reply={info.reply} onClose={close} />;
  return (
    <Card className="no-print mb-6 border-warn/50 p-4 sm:p-5" role="alert">
      <p className="flex items-start gap-2 font-bold text-warn"><AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" /> This link looks cut off or damaged.</p>
      <p className="mt-1 text-sm text-muted">Ask the person to send it again. Chat apps sometimes break long links.</p>
      <Button className="mt-3" onClick={close}>Start my own split sheet</Button>
    </Card>
  );
}
