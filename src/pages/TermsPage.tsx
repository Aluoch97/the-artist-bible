import { Link } from 'react-router-dom';
import { ToolHeader } from '../components/ui/ToolHeader';

export function TermsPage() {
  return (
    <article>
      <ToolHeader title="Terms of use" description="The ground rules for using The Artist Bible, in plain English." />
      <p className="-mt-3 mb-6 text-sm text-muted">Last updated: December 19, 2026</p>

      <div className="chapter-prose prose max-w-none">
        <ul>
          <li><strong>Created by NuRenaissance Media.</strong> The Artist Bible, including its design, guides and tools, was created by NuRenaissance Media.</li>
          <li><strong>Educational information only.</strong> Nothing here is legal, financial or tax advice. Fees, rules and deadlines change. Check official sources and talk to an entertainment attorney before signing anything.</li>
          <li><strong>AI can be wrong.</strong> The contract checks, especially the AI review, can miss problems or misread clauses, and they cannot tell you whether a deal is right for you. They are a way to know what to ask, not a substitute for an entertainment attorney.</li>
          <li><strong>Estimates and privacy tools.</strong> The streaming earnings, income and tax set-aside numbers are rough estimates, not predictions or tax filings. The Artist OpSec tools (photo scrubber, data-broker opt-out guide and checklist) can lower your exposure but cannot promise it: a stripped photo can still be recognised by what it shows, and a data broker may ignore, delay or reverse a removal request.</li>
          <li><strong>Documents are tools, not contracts.</strong> A split sheet PDF records what collaborators say they agreed. It may not be enough on its own for a binding agreement in your situation.</li>
          <li><strong>No warranty.</strong> The app and content are provided &quot;as is&quot;, without guarantees of accuracy or availability, and we are not liable for decisions made using them.</li>
          <li><strong>Not affiliated.</strong> This project is not affiliated with or endorsed by ASCAP, BMI, The MLC, SoundExchange, Spotify, Apple, Amazon, GitHub or any other company named. Names and trademarks belong to their owners and are used only to identify them.</li>
          <li><strong>No support promise.</strong> The Artist Bible is made and kept up to date by NuRenaissance Media. Messages are read, but there is no promise of a reply or reply time, and guides, tools, fees and links can be out of date or change at any time. The optional AI contract review is limited per person per day and may be unavailable or switched off without notice.</li>
        </ul>
        <p>How your information is handled is covered in the <Link to="/privacy" className="inline-block py-1.5">Privacy policy</Link>.</p>
      </div>
    </article>
  );
}
