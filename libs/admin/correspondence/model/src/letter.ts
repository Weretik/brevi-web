/** «incoming» or «outgoing» (BreviERP MAIL-001 R-04). */
export type LetterDirection = 'incoming' | 'outgoing';

/** The filter of the tab «Листування». */
export type LetterKind = 'all' | LetterDirection;

/** The card a tab, a letter or a file is opened from: a client or a lead. */
export type LetterCard = { readonly customerId: string } | { readonly leadId: number };

export interface LetterPerson {
  readonly address: string;
  readonly name: string | null;
}

/** One row of «Листування» and of «Нерозібрані листи». */
export interface LetterSummary {
  readonly id: string;
  readonly sentAt: string;
  readonly direction: LetterDirection;
  readonly subject: string;
  /** The first words of the text. */
  readonly snippet: string;
  /** The other side of the letter. */
  readonly correspondents: readonly LetterPerson[];
  /** Whose mailboxes have this letter. */
  readonly managers: readonly string[];
  readonly hasFiles: boolean;
  /** A person put it into the card by hand. */
  readonly attached: boolean;
}

/** A file of a letter; the server reads it from Gmail when it is opened. */
export interface LetterFile {
  readonly partId: string;
  readonly fileName: string;
  readonly size: number;
  /** A picture inside the text, such as a logo in a signature. */
  readonly inline: boolean;
}

export interface LetterDetail {
  readonly id: string;
  readonly sentAt: string;
  readonly direction: LetterDirection;
  readonly subject: string;
  readonly body: string;
  readonly from: readonly LetterPerson[];
  readonly to: readonly LetterPerson[];
  readonly cc: readonly LetterPerson[];
  readonly bcc: readonly LetterPerson[];
  readonly files: readonly LetterFile[];
  readonly managers: readonly string[];
  /** The signed-in person may take it back to «Нерозібрані листи». */
  readonly canReturn: boolean;
}

export interface CardLettersPage {
  readonly items: readonly LetterSummary[];
  readonly page: number;
  readonly pageSize: number;
  readonly total: number;
  /** The card has an e-mail; false explains an empty list. */
  readonly hasAddresses: boolean;
  /** Somebody connected a mailbox; false explains an empty list. */
  readonly connected: boolean;
}

export interface CardLettersQuery {
  readonly card: LetterCard;
  readonly kind: LetterKind;
  readonly page: number;
  readonly pageSize: number;
}
