/** Where "Email support" goes. The same address the privacy policy and terms name. */
export const SUPPORT_EMAIL = 'nurrenaissance@gmail.com';
export const WEBSITE = 'https://www.nrnszn.com';

export function supportMailto(version?: string): string {
  const subject = `The Artist Bible support${version ? ` (version ${version})` : ''}`;
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`;
}
