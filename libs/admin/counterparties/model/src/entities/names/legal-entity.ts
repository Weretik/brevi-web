/** One legal entity (ТОВ, ФОП) of a client (CP-004): its documents and payments carry this name and code. */
export interface LegalEntity {
  readonly id: string;
  readonly name: string;
  /** ЄДРПОУ (8 digits), ІПН (10) or a VAT payer code (12). */
  readonly taxCode: string | null;
  readonly iban: string | null;
  readonly address: string | null;
  readonly isPrimary: boolean;
}

/** The entity a deal, a shipment or a payment was saved with; it stays after the card changes. */
export interface LegalEntityRef {
  readonly id: string;
  readonly name: string;
  readonly taxCode?: string | null;
}
