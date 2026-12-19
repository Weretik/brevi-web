/** What is put on a product: embroidery or a print (silk-screen). */
export type QuoteDecorationKind = 'Embroidery' | 'Print';

/**
 * A «Вишивка» or «Нанесення» item of its own (QTE-001 R-37): the price of one piece only, with no quantity and no
 * sum; it adds nothing to the КП. `quantity` is kept only on rows saved before 19.12.2026 and is never shown.
 */
export interface QuoteDecorationRow {
  readonly kind: QuoteDecorationKind;
  readonly quantity: number | null;
  readonly unitPrice: number;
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
