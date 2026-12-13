import { quoteItemSubtitles } from '../../../forms/editor/quote-draft';

import type { QuoteTier } from '../../../entities/quote/quote';
import type { QuoteItemDraft } from '../../../forms/editor/quote-draft';

let sequence = 0;

/** A unique key for a new draft item or option. */
export const nextKey = (prefix: string) => `${prefix}-${++sequence}`;

/** One value for each price tier. */
export const tiers = <T>(make: (tier: QuoteTier) => T): Readonly<Record<QuoteTier, T>> => ({
  retail: make('retail'),
  wholesale: make('wholesale'),
  large: make('large'),
});

/** «Додати разовий ЗІЗ»: a position that is not in the Catalog, with manual prices. */
export function oneOffItemDraft(): QuoteItemDraft {
  return {
    key: nextKey('item'),
    id: null,
    kind: 'OneOffPpe',
    productId: null,
    code: null,
    name: '',
    subtitle: quoteItemSubtitles.OneOffPpe,
    description: '',
    siteUrl: null,
    photoUrl: null,
    season: null,
    supplierUrl: '',
    supplierName: '',
    options: [
      {
        key: nextKey('option'),
        id: null,
        articleId: null,
        fabricId: null,
        title: 'Ціна',
        details: null,
        fabricInfo: null,
        isRecommended: false,
        prices: tiers(() => ({ source: null, manual: '', shown: true })),
        manualReason: '',
        manualBy: null,
        fabrics: [],
      },
    ],
    lines: [],
  };
}
