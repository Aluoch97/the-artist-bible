/** Strict types shared across the app. Persisted state shape matches CLAUDE.md §6. */

export type ReleaseType = 'single' | 'ep' | 'album';

export const COLLABORATOR_ROLES = ['Producer', 'Songwriter', 'Vocalist/Artist', 'Engineer'] as const;
export type CollaboratorRole = (typeof COLLABORATOR_ROLES)[number];

export interface Collaborator {
  id: string;
  name: string;
  role: string;
  ipi?: string;
  masterPct: number;
  publishingPct: number;
  /** The answer this person sent back through a shared link (Nov 29, 2026); `sum` says which version of the sheet it answers. */
  confirm?: { answer: 'agree' | 'dispute'; note: string; on: string; sum: string };
}

export interface SavedRelease {
  id: string;
  title: string;
  type: ReleaseType;
  releaseDate: string; // YYYY-MM-DD
  completedMilestoneIds: string[];
}

export interface SplitSheetDraft {
  /** Added after v1 launch; older saves get one on load. */
  id: string;
  songTitle: string;
  sessionDate: string;
  collaborators: Collaborator[];
}

export interface ArtistBibleState {
  version: 1;
  completedAuditIds: string[];
  activeRelease: SavedRelease | null;
  splitSheetDraft: SplitSheetDraft;
  /** Earlier releases and songs kept on the shelf. Additive: v1 backups without these still load. */
  savedReleases: SavedRelease[];
  savedSplitSheets: SplitSheetDraft[];
  /** Added later (all additive, so older backups still load). */
  catalog: CatalogSong[];
  shows: LiveShow[];
  epk: EpkDraft;
  budget: BudgetItem[];
  /** Artist OpSec checklist (Dec 2026): ticked item ids and the day of the last data-broker sweep. Additive. */
  opsec: OpsecState;
  /** Money in (Dec 2026): a simple income log and the percent to set aside for taxes. Additive. */
  income: IncomeState;
  /** Three quick answers from the Home quiz, used only to choose what to suggest next. Additive. */
  profile: ArtistProfile;
}

export type Answer = '' | 'yes' | 'no';

export interface ArtistProfile {
  released: Answer;
  collabs: Answer;
  live: Answer;
  /** True once the person skipped the quiz. */
  dismissed: boolean;
}

export interface IncomeEntry {
  id: string;
  date: string; // YYYY-MM-DD
  source: string;
  release: string;
  amount: number;
  note: string;
}

export interface IncomeState {
  entries: IncomeEntry[];
  setAsidePct: number;
}

export interface OpsecState {
  done: string[];
  /** YYYY-MM-DD of the last data-broker sweep, or ''. */
  lastSweep: string;
}

/** One of the outside sites the OpSec guide links to (src/data/opsec.json). */
export interface OpsecLink {
  id: string;
  label: string;
  url: string;
}

/** A people-search site and the page where you ask it to remove you. */
export interface DataBroker {
  id: string;
  name: string;
  /** Used only to build a Google search for your listing on that site. */
  domain: string;
  optOutUrl: string;
}

/** A mailbox or virtual address service, with a starting price. Prices are third-party and change. */
export interface AddressOption {
  id: string;
  name: string;
  from: string;
  note: string;
  url: string;
}

export interface OpsecData {
  reviewed: string; // YYYY-MM
  links: OpsecLink[];
  addressOptions: AddressOption[];
  brokers: DataBroker[];
}

/** One song in "My songs", with where it is registered. */
export interface CatalogSong {
  id: string;
  title: string;
  isrc: string;
  upc: string;
  iswc: string;
  splits: boolean;
  pro: boolean;
  mlc: boolean;
  soundexchange: boolean;
  notes: string;
}

export interface LiveShow {
  id: string;
  date: string; // YYYY-MM-DD
  venue: string;
  city: string;
  songs: string[];
  reported: boolean;
}

export interface EpkDraft {
  artistName: string;
  genre: string;
  location: string;
  bio: string;
  topTracks: string;
  website: string;
  spotify: string;
  instagram: string;
  email: string;
  pitchSong: string;
  pitchGenre: string;
  pitchMood: string;
  pitchStory: string;
  pitchPlan: string;
}

export interface BudgetItem {
  id: string;
  label: string;
  amount: number;
  /** Optional release or song this cost belongs to (matches the name used in the Income log). Additive. */
  release?: string;
}

/* ---------- Volatile industry data (src/data/industry-data.json) ---------- */

export interface RoyaltyEntity {
  id: string;
  name: string;
  category: string;
  cost: string;
  officialUrl: string;
  secondaryUrl?: string;
  whyItMatters: string;
  steps: string[];
}

export interface ReleaseMilestone {
  id: string;
  weeksOut: number;
  label: string;
}

export interface ResourceLink {
  id: string;
  label: string;
  url: string;
}

export interface IndustryData {
  lastVerified: string; // YYYY-MM
  site: {
    githubRepo: string;
    url: string;
    owner: string;
    socials: { label: string; href: string; icon: 'instagram' | 'tiktok' | 'youtube' | 'facebook' | 'bandcamp' }[];
  };
  /** The other NuRenaissance sites, linked from every footer (and from the crawler copy in index.html). Checked by the weekly link audit. */
  ecosystem: { id: string; name: string; href: string; text: string }[];
  /** Other NuRenaissance tools worth pointing to (checked by the weekly link audit). */
  suite: Record<'luoh' | 'directory', { name: string; url: string; blurb: string }>;
  royaltyEntities: RoyaltyEntity[];
  releaseMilestones: ReleaseMilestone[];
  /** Extra steps shown only for that release type. */
  releaseTypeSteps: Partial<Record<ReleaseType, ReleaseMilestone[]>>;
  resources: ResourceLink[];
  /** Format rules used by the Release check tool. */
  releaseChecks: { coverMinSidePx: number };
  /** Rule-of-thumb range for the tax set-aside estimator (U.S.). */
  taxSetAside: { reviewed: string; lowPct: number; highPct: number; defaultPct: number };
  streamingRates: {
    reviewed: string; // YYYY-MM
    note: string;
    platforms: { id: string; name: string; low: number; high: number }[];
  };
  /** Changeable facts for the "Your First Song Is Live" guide (wait times, image sizes). Covered by the claim `first_release_steps`. */
  firstRelease: {
    reviewed: string; // YYYY-MM
    facts: Record<string, string>;
    photoSpecs: { id: string; name: string; profile: string; wide: string; note: string; linkId: string }[];
  };
}

/* ---------- Red flag glossary (src/data/red-flags.json) ---------- */

export type RedFlagCategory = 'Contract' | 'Distribution' | 'Streaming Scam' | 'Scam';

export interface RedFlag {
  id: string;
  term: string;
  category: RedFlagCategory;
  severity: 'high' | 'medium';
  aliases: string[];
  plainEnglish: string;
  whyItHurts: string;
  whatToDo: string[];
  lookFor: string[];
  /** Case-insensitive regex sources the on-device contract scan looks for. */
  detect: string[];
}

/* ---------- MDX chapters ---------- */

export interface ChapterFrontmatter {
  title: string;
  summary: string;
  lastVerified: string; // YYYY-MM
}

/* ---------- Contract check (AI review result from /api/review-contract) ---------- */

export interface ContractReview {
  overall: 'serious' | 'careful' | 'few_concerns';
  summary: string[];
  keyTerms: { label: string; plain: string }[];
  flags: { severity: 'serious' | 'careful'; title: string; quote: string; quoteFound: boolean; why: string; askFor: string }[];
  questions: string[];
}

/* ---------- Music words (src/data/glossary.json) ---------- */

export interface GlossaryEntry {
  id: string;
  term: string;
  /** Regex source for finding this word in text. */
  match: string;
  meaning: string;
  /** A short, concrete example in a made-up artist's life. */
  example: string;
}
