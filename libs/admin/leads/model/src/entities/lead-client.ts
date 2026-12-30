import type { LeadCall, LeadPerson, LeadSource } from './lead';

/** The client card a lead became (LEAD-003), when and who did it. */
export interface LeadClient {
  readonly customerId: string;
  readonly name: string;
  readonly at: string;
  readonly by: LeadPerson;
}

/** Why a client card may already be the lead's company, the surest first. */
export type LeadClientReason = 'Lead' | 'KeepinCrm' | 'TaxCode' | 'Phone' | 'Email' | 'Name';

export interface LeadClientMatch {
  readonly customerId: string;
  readonly name: string;
  readonly taxCode: string | null;
  readonly responsibleName: string | null;
  /** A card not in use is shown and cannot be chosen. */
  readonly active: boolean;
  /** Surely the same company: a new card is refused. */
  readonly isSame: boolean;
  readonly reasons: readonly LeadClientReason[];
}

/** What «Перетворити на клієнта» shows before anything is saved. */
export interface LeadClientMatches {
  readonly items: readonly LeadClientMatch[];
  /** The lead has no manager (or the account is off): one is chosen in the window. */
  readonly needsResponsible: boolean;
  readonly phones: readonly string[];
  readonly emails: readonly string[];
}

/** What the person decided; `customerId` null makes a new card. */
export interface LeadConversion {
  readonly customerId: string | null;
  readonly taxCode: string;
  readonly responsibleUserId: number | null;
  readonly confirmNew: boolean;
}

/** A lead in the card of the client it became: its calls and note. */
export interface CustomerLead {
  readonly id: number;
  readonly company: string;
  readonly source: LeadSource;
  readonly owner: LeadPerson | null;
  readonly convertedAt: string;
  readonly convertedBy: LeadPerson;
  readonly note: string | null;
  readonly calls: readonly LeadCall[];
}
