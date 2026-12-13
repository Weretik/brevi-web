/** A note of a client card, such as a KeepinCRM comment (CP-002). */
export interface CustomerNote {
  readonly publicId: string;
  readonly text: string;
  readonly source: 'keepincrm' | 'brevi';
  /** When it was written in its source; null when the source does not say. */
  readonly writtenAt: string | null;
  readonly authorName: string | null;
}
