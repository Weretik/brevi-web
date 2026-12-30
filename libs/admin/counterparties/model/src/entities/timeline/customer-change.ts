/** A changed field of a history line: its label, the value before and after. */
export interface CustomerChangeField {
  readonly field: string;
  readonly from: string | null;
  readonly to: string | null;
}

export type CustomerChangeAction =
  | 'Created'
  | 'Imported'
  | 'Changed'
  | 'ContactAdded'
  | 'ContactChanged'
  | 'Merged'
  | 'MergedInto'
  | 'FileAdded'
  | 'FileRemoved'
  | 'NoteChanged'
  | 'NoteRemoved'
  | 'LegalEntityAdded'
  | 'LegalEntityChanged'
  | 'LegalEntityRemoved'
  | 'AliasAdded'
  | 'AliasChanged'
  | 'AliasRemoved'
  | 'LeadAccepted';

/** One line of «Історія змін» of a client card (CP-002): when, who, what. */
export interface CustomerChange {
  readonly occurredAt: string;
  /** Staff account; null for the KeepinCRM sync. */
  readonly authorUserId: number | null;
  readonly authorName: string;
  readonly action: CustomerChangeAction;
  /** The contact, merged client or file the line is about. */
  readonly subject: string | null;
  readonly changes: readonly CustomerChangeField[];
}
