import { Link } from 'react-router-dom';
import { ToolHeader } from '../components/ui/ToolHeader';

export function PrivacyPage() {
  return (
    <article>
      <ToolHeader title="Privacy policy" description="What The Artist Bible stores, what it never collects, and the one optional feature that sends text away." />
      <p className="-mt-3 mb-6 text-sm text-muted">Last updated: December 8, 2026</p>

      <div className="chapter-prose prose max-w-none">
        <ul>
          <li><strong>No accounts, no ads, no tracking of you.</strong> The app has no advertising, no cookies, no accounts and no third-party fonts. The one third-party script is Cloudflare Web Analytics, which counts visits (pages viewed, country, device and browser type, load speed) without cookies, without storing anything on your device, and without following you across sites or building a profile of you. Nothing you type in the tools is part of it. A content blocker may stop it from counting you.</li>
          <li><strong>What you type stays on your device.</strong> Checklists, release plans, saved releases, split-sheet drafts, your song list, show log, income log, your three answers to the Home questions, press kit, release budget and Artist OpSec checklist (including names and PRO/IPI numbers you enter) are saved in your browser&apos;s local storage. We never receive them. The OpSec photo scrubber works inside your browser, so photos are never uploaded. The name and city you type into its broker tool are not saved at all; its search links open Google or the broker&apos;s own site only when you tap one.</li>
          <li><strong>Display choices and offline copy.</strong> Your display choices (dark or light, text size, higher contrast, underlined links, plainer background, reduced motion) are saved in your browser&apos;s local storage, separately from your work, and so is the date of your last backup (used only to remind you to save another). If you use the app offline or install it, your browser also keeps a copy of the app&apos;s own files on your device. Neither contains anything you typed, and we never receive them.</li>
          <li><strong>Contract check.</strong> Files you add are read on your device and kept in memory only. The instant check never sends anything. The one exception is the <em>optional</em> AI review: if you choose it and agree, the contract text (with emails, phone numbers and long ID numbers removed if you leave that option on) is sent to Cloudflare Workers AI to write the review. Cloudflare states that it does not use that content to train its models and does not keep inputs or outputs after it replies. This app does not store the text. To enforce daily limits it keeps only two counters: a daily total, and a scrambled (hashed) form of your network address that expires after a day.</li>
          <li><strong>Owner page.</strong> The app has a password-protected page for its owner. Anyone who tries the password has a small counter kept for 15 minutes, tied to a scrambled form of their network address, to stop guessing. It shows nothing about visitors, because none is collected.</li>
          <li><strong>Split-sheet links.</strong> If you tap &quot;Send a link to confirm&quot;, the names, roles and percentages of that split sheet (not the IPI numbers) are written into the link itself, after the # sign. Web browsers never send that part to any server, so we never receive it, but anyone you give the link to can read it. A collaborator&apos;s answer travels back the same way, in a link they send you.</li>
          <li><strong>Backups are yours.</strong> The backup file you download contains everything you entered. Store it somewhere you trust, and share it only with people you intend to.</li>
          <li><strong>Hosting.</strong> The site is served by Cloudflare. Like any web host, it may keep standard server logs (for example IP address and pages requested) for security and operations. The app itself does not read or use them.</li>
          <li><strong>Links out.</strong> Links to other sites (PROs, The MLC, SoundExchange, streaming platforms, GitHub) open in a new tab. Those sites have their own privacy policies. The &quot;Email support&quot; button only opens your own mail app with a message ready to edit; nothing is sent unless you send it. The &quot;Spot outdated info?&quot; and &quot;Report a problem&quot; links open a pre-filled GitHub issue that only contains what you see there; nothing is sent unless you submit it.</li>
          <li><strong>Erasing your data.</strong> Use the backup button (top right) and choose &quot;Erase local data&quot; to clear everything you entered (your theme choice stays). To remove the theme choice and the offline copy too, clear this site&apos;s data in your browser settings.</li>
        </ul>
        <p>Questions about privacy? See <Link to="/about#contact" className="inline-block py-1.5">how to reach us</Link>. The rules for using the app are in the <Link to="/terms" className="inline-block py-1.5">Terms of use</Link>.</p>
      </div>
    </article>
  );
}
