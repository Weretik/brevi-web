import { leadOutcomeTones } from '@admin/leads/model';

import { LeadTonePill } from './lead-tone-pill';

import type { LeadOutcome } from '@admin/leads/model';

/** The last call result, colored by what it means: a talk or a deal is green, a callback waits, a refusal is red. */
export function LeadResultPill({ name, outcome }: { name: string; outcome: LeadOutcome | null }) {
  return <LeadTonePill tone={outcome ? leadOutcomeTones[outcome] : 'default'}>{name}</LeadTonePill>;
}
