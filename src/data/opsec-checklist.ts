export type OpsecTier = 'account-lockdown' | 'address-shield' | 'reputation-cleanup';

export interface OpSecChecklistItem {
  id: string;
  tier: OpsecTier;
  title: string;
  summary: string;
  /** Button text and the id of a link in src/data/opsec.json (so the address lives in one place). */
  actionLabel?: string;
  actionLink?: string;
  impact: 'Critical' | 'High' | 'Recommended';
}

export const OPSEC_TIERS: { id: OpsecTier; title: string; blurb: string }[] = [
  { id: 'account-lockdown', title: '1. Account lockdown', blurb: 'Stop someone taking over your email, distributor or socials.' },
  { id: 'address-shield', title: '2. Address and filing shield', blurb: 'Keep your home address out of public records.' },
  { id: 'reputation-cleanup', title: '3. Search and reputation clean-up', blurb: 'Remove what is out there and own the first page of Google.' },
];

export const OPSEC_CHECKLIST_ITEMS: OpSecChecklistItem[] = [
  // TIER 1: ACCOUNT LOCKDOWN
  {
    id: 'opsec-2fa-auth',
    tier: 'account-lockdown',
    title: 'Replace SMS 2FA with an Authenticator App',
    summary:
      'Remove text-message 2FA from your primary email, distributor, banking, and social accounts. Use an authenticator app or hardware key to block SIM-swap attacks.',
    impact: 'Critical',
  },
  {
    id: 'opsec-carrier-pin',
    tier: 'account-lockdown',
    title: 'Enable Carrier Number Lock & Port-Out PIN',
    summary:
      'Turn on Number Lock / Port Freeze in your mobile carrier account and set a custom PIN so nobody can transfer your phone number to another SIM.',
    impact: 'Critical',
  },
  {
    id: 'opsec-email-split',
    tier: 'account-lockdown',
    title: 'Separate Your Public Booking Email from Your Recovery Email',
    summary:
      'Keep a private, unpublished email strictly for banking, domain registrars, and distributor logins. Never list it in your bio, EPK, or website.',
    impact: 'Critical',
  },
  {
    id: 'opsec-password-manager',
    tier: 'account-lockdown',
    title: 'Audit Passwords & Check for Breached Credentials',
    summary:
      'Ensure every account uses a unique generated password and check if your email has appeared in past corporate data breaches.',
    actionLabel: 'Check Have I Been Pwned',
    actionLink: 'hibp',
    impact: 'High',
  },

  // TIER 2: ADDRESS & FILING SHIELD
  {
    id: 'opsec-whois-privacy',
    tier: 'address-shield',
    title: 'Verify Domain WHOIS Privacy Redaction',
    summary:
      'Confirm your domain registrar has WHOIS privacy enabled so your home address and phone number are not publicly searchable.',
    actionLabel: 'Look up your domain',
    actionLink: 'icann_lookup',
    impact: 'Critical',
  },
  {
    id: 'opsec-virtual-address',
    tier: 'address-shield',
    title: 'Set Up a Virtual Business Address',
    summary:
      'Use a commercial street address or P.O. box (not your apartment) on domain records, PRO/MLC filings, merch return labels and newsletter footers. The guide compares costs and explains the notary step.',
    impact: 'High',
  },
  {
    id: 'opsec-credit-freeze',
    tier: 'address-shield',
    title: 'Freeze Your Credit at All Three Bureaus',
    summary:
      'Place a free federal security freeze with Equifax, Experian, and TransUnion to prevent fraudulent credit lines if your SSN leaks.',
    actionLabel: 'How a credit freeze works (FTC)',
    actionLink: 'ftc_credit_freeze',
    impact: 'High',
  },
  {
    id: 'opsec-google-results',
    tier: 'address-shield',
    title: "Activate Google 'Results About You' Monitoring",
    summary:
      'Add your legal name, home address, and phone number so Google alerts you and lets you request search takedowns automatically.',
    actionLabel: 'Open Google Results About You',
    actionLink: 'google_results_about_you',
    impact: 'High',
  },

  // TIER 3: REPUTATION & SERP CLEANUP
  {
    id: 'opsec-broker-sweep',
    tier: 'reputation-cleanup',
    title: 'Opt Out of Top People-Search Data Brokers',
    summary:
      'Remove your listings from Whitepages, Spokeo, FastPeopleSearch, TruePeopleSearch, and Radaris (or use DROP if you live in California).',
    impact: 'High',
  },
  {
    id: 'opsec-old-accounts',
    tier: 'reputation-cleanup',
    title: 'Delete Forgotten Accounts & Scrub Old Social Posts',
    summary:
      "Search your inbox for old 'Welcome' emails, close unused accounts, and clean up outdated social posts or tagged photos.",
    impact: 'Recommended',
  },
  {
    id: 'opsec-serp-fortress',
    tier: 'reputation-cleanup',
    title: 'Claim Core Search-Suppression Profiles',
    summary:
      'Lock in verified profiles on your official domain, Bandcamp, Genius, MusicBrainz, and YouTube to own Page 1 of Google for your stage name.',
    impact: 'Recommended',
  },
];
