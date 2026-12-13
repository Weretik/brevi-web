/** What is put on a product: embroidery or a print (silk-screen). */
export type QuoteDecorationKind = 'Embroidery' | 'Print';

/** A «Вишивка» or «Нанесення» item of its own: price of one piece × quantity (QTE-001 R-36). */
export interface QuoteDecorationRow {
  readonly kind: QuoteDecorationKind;
  readonly quantity: number;
  readonly unitPrice: number;
  readonly total: number;
}

/**
 * Embroidery and print included in the price of a product (QTE-001 R-37): the cost of one piece of each is added to
 * every price the client sees; null when the item has none of it.
 */
export interface QuoteIncludedDecoration {
  readonly embroidery: number | null;
  readonly print: number | null;
  readonly perUnit: number;
}

export const quoteDecorationKindLabels: Readonly<Record<QuoteDecorationKind, string>> = {
  Embroidery: 'Вишивка',
  Print: 'Нанесення',
};
