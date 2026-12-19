/** A note of a client card, such as a KeepinCRM comment (CP-002). */
export interface CustomerNote {
  readonly publicId: string;
  readonly text: string;
  readonly source: 'keepincrm' | 'brevi';
  /** When it was written in its source; null when the source does not say. */
  readonly writtenAt: string | null;
  readonly authorName: string | null;
  /** When the text was last changed in Brevi; the date written above stays. */
  readonly editedAt: string | null;
  readonly editedByName: string | null;
}
