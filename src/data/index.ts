import industryJson from './industry-data.json';
import redFlagsJson from './red-flags.json';
import opsecJson from './opsec.json';
import type { IndustryData, OpsecData, RedFlag } from '../types/bible';

// Cast through the shared interfaces so JSON stays the single source of truth
// while components get strict types.
export const industryData = industryJson as IndustryData;
export const redFlags = redFlagsJson as RedFlag[];

/** Outside links and people-search sites for the Artist OpSec guide. Kept apart from industry-data.json on purpose: these pages sit behind sign-ins and bot walls, so the weekly link audit cannot check them; a person re-checks them (see claims.json). */
export const opsecData = opsecJson as OpsecData;
