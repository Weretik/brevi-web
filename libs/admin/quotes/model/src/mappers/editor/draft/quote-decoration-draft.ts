import { parseQuotePrice, priceInputText } from './quote-price-text';
import { quoteItemSubtitles } from '../../../forms/editor/quote-draft';

import type {
  QuoteDecorationKind,
  QuoteDecorationRow,
  QuoteIncludedDecoration,
} from '../../../entities/items/quote-decoration';
import type {
  QuoteDecorationDraft,
  QuoteIncludedDraft,
} from '../../../forms/editor/quote-decoration-draft';
import type { QuoteItemDraft } from '../../../forms/editor/quote-draft';

const maxPrice = 10_000_000;
let sequence = 0;

export const emptyIncludedDraft = (): QuoteIncludedDraft => ({
  embroidery: false,
  embroideryPrice: '',
  print: false,
  printPrice: '',
});

/** The editor state of a saved item's included embroidery and print. */
export function includedDraft(value: QuoteIncludedDecoration | null): QuoteIncludedDraft {
  if (!value) return emptyIncludedDraft();
  return {
    embroidery: value.embroidery !== null,
    embroideryPrice: priceInputText(value.embroidery),
    print: value.print !== null,
    printPrice: priceInputText(value.print),
  };
}

export function decorationDraft(value: QuoteDecorationRow | null): QuoteDecorationDraft | null {
  if (!value) return null;
  return {
    kind: value.kind,
    unitPrice: priceInputText(value.unitPrice),
  };
}

/** «Вишивка або нанесення»: a new row of its own, embroidery until the manager picks «Нанесення». */
export function decorationItemDraft(kind: QuoteDecorationKind = 'Embroidery'): QuoteItemDraft {
  return {
    key: `decoration-${++sequence}`,
    id: null,
    kind: 'Decoration',
    productId: null,
    code: null,
    name: kind === 'Print' ? 'Нанесення' : 'Вишивка',
    subtitle: quoteItemSubtitles.Decoration,
    description: '',
    siteUrl: null,
    photoUrl: null,
    season: null,
    supplierUrl: '',
    supplierName: '',
    options: [],
    lines: [],
    decoration: { kind, unitPrice: '' },
    included: emptyIncludedDraft(),
  };
}

export function decorationError(draft: QuoteDecorationDraft | null): string | null {
  if (!draft) return 'Вкажіть ціну за 1 шт.';
  const price = parseQuotePrice(draft.unitPrice);
  if (price === null || price <= 0 || price > maxPrice)
    return 'Ціна за 1 шт.: число більше 0 з двома знаками після коми.';
  return null;
}

const includedPrice = (ticked: boolean, text: string): number | null =>
  ticked ? (text.trim() ? parseQuotePrice(text) : 0) : null;

/** The costs of one piece to send: null for an unticked one, 0 for a ticked one with no cost typed. */
export function includedAmounts(draft: QuoteIncludedDraft): {
  embroidery: number | null;
  print: number | null;
} {
  return {
    embroidery: includedPrice(draft.embroidery, draft.embroideryPrice),
    print: includedPrice(draft.print, draft.printPrice),
  };
}

/** What is added to every price the client sees. */
export function includedPerUnit(draft: QuoteIncludedDraft): number {
  const { embroidery, print } = includedAmounts(draft);
  return (embroidery ?? 0) + (print ?? 0);
}

export function includedError(draft: QuoteIncludedDraft): string | null {
  const bad = (ticked: boolean, text: string) => {
    if (!ticked || !text.trim()) return false;
    const value = parseQuotePrice(text);
    return value === null || value > maxPrice;
  };
  return bad(draft.embroidery, draft.embroideryPrice) || bad(draft.print, draft.printPrice)
    ? 'Вартість вишивки чи шовкографії: число з двома знаками після коми.'
    : null;
}

/** «85» or «45,50»: a whole price without kopecks, as in the PDF. */
export const pieceMoney = (value: number): string =>
  value.toLocaleString('uk-UA', {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  });

const includedLine = (service: string, price: number | null): string =>
  price !== null && price > 0
    ? `У ціну виробу включено ${service}: ${pieceMoney(price)} грн/шт.`
    : `У ціну виробу включено ${service}`;

/**
 * The contrast lines the client sees under the product name in the PDF, one per service with its price for one
 * piece, as the backend writes them (QTE-001 R-38); empty when nothing is included.
 */
export function includedNotes(draft: QuoteIncludedDraft): string[] {
  const { embroidery, print } = includedAmounts(draft);
  const notes: string[] = [];
  if (embroidery !== null) notes.push(includedLine('вишивку', embroidery));
  if (print !== null) notes.push(includedLine('шовкографію', print));
  return notes;
}
