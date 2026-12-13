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
const maxQuantity = 1_000_000;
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
    quantity: String(value.quantity),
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
    decoration: { kind, quantity: '', unitPrice: '' },
    included: emptyIncludedDraft(),
  };
}

/** Whole pieces from 1; null when the text is not one. */
export function parseDecorationQuantity(text: string): number | null {
  const normalized = text.replace(/\s/g, '');
  if (!/^\d+$/.test(normalized)) return null;
  const value = Number(normalized);
  return value >= 1 && value <= maxQuantity ? value : null;
}

/** Price of one piece × quantity, rounded to kopecks; null until both are typed. */
export function decorationTotal(draft: QuoteDecorationDraft): number | null {
  const quantity = parseDecorationQuantity(draft.quantity);
  const price = parseQuotePrice(draft.unitPrice);
  return quantity === null || price === null ? null : Math.round(price * quantity * 100) / 100;
}

export function decorationError(draft: QuoteDecorationDraft | null): string | null {
  if (!draft) return 'Вкажіть ціну за 1 шт. і кількість.';
  const price = parseQuotePrice(draft.unitPrice);
  if (price === null || price <= 0 || price > maxPrice)
    return 'Ціна за 1 шт.: число більше 0 з двома знаками після коми.';
  if (parseDecorationQuantity(draft.quantity) === null)
    return `Кількість: ціле число від 1 до ${maxQuantity.toLocaleString('uk-UA')}.`;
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

/** The bold line the client sees under the product name in the PDF; null when nothing is included. */
export function includedNote(draft: QuoteIncludedDraft): string | null {
  if (draft.embroidery && draft.print) return 'У ціну виробу включені вишивка та шовкографія';
  if (draft.embroidery) return 'У ціну виробу включена вишивка';
  if (draft.print) return 'У ціну виробу включена шовкографія';
  return null;
}
