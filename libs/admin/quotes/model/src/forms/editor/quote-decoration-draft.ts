import type { QuoteDecorationKind } from '../../entities/items/quote-decoration';

/** The editable «Вишивка або нанесення» row: the typed price of one piece and quantity as text. */
export interface QuoteDecorationDraft {
  readonly kind: QuoteDecorationKind;
  readonly quantity: string;
  readonly unitPrice: string;
}

/** «Вишивка / шовкографія в ціні виробу»: each is ticked with the cost of one piece as text. */
export interface QuoteIncludedDraft {
  readonly embroidery: boolean;
  readonly embroideryPrice: string;
  readonly print: boolean;
  readonly printPrice: string;
}
