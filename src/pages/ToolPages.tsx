import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BackToTools } from '../components/ui/BackToTools';
import { ToolHeader } from '../components/ui/ToolHeader';
import { BrokerOptOutGenerator } from '../components/tools/BrokerOptOutGenerator';
import { DistributorCompare } from '../components/tools/DistributorCompare';
import { ExifMetadataScrubber } from '../components/tools/ExifMetadataScrubber';
import { OpSecReadinessChecklist } from '../components/tools/OpSecReadinessChecklist';

/** A tool on its own page: just the tool, with a small pointer to the guide that explains it. */
function Standalone({ title, description, guide, children }: { title: string; description: string; guide: { to: string; label: string }; children: ReactNode }) {
  return (
    <section>
      <BackToTools />
      <ToolHeader title={title} description={description} />
      <h2 className="sr-only">{title}</h2>
      {children}
      <p className="mt-6 text-[0.9375rem] text-muted">
        Want the story behind it? <Link className="font-semibold text-accent underline" to={guide.to}>{guide.label}</Link>
      </p>
    </section>
  );
}

const opsec = { to: '/guides/artist-opsec', label: 'Read the Artist OpSec guide.' };

export const PhotoScrubberPage = () => (
  <Standalone title="Photo scrubber" description="Strip the GPS, camera and time tags from a photo before you share it." guide={opsec}>
    <ExifMetadataScrubber />
  </Standalone>
);
export const BrokerSweepPage = () => (
  <Standalone title="Data broker opt-outs" description="Build the search and opt-out links for the big people-search sites." guide={opsec}>
    <BrokerOptOutGenerator />
  </Standalone>
);
export const OpsecChecklistPage = () => (
  <Standalone title="OpSec checklist" description="Lock down your accounts, address and search results, one tick at a time." guide={opsec}>
    <OpSecReadinessChecklist />
  </Standalone>
);
export const DistributorComparePage = () => (
  <Standalone title="Distributor cost compare" description="See what different distributors really cost over a few years." guide={{ to: '/guides/distribution-metadata', label: 'Read the Distribution guide.' }}>
    <DistributorCompare />
  </Standalone>
);
