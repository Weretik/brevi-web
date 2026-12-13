import { describe, expect, it } from 'vitest';

import { mapProductionQuoteDraft } from './production-quote-draft.mapper';

const option = (extra: Record<string, unknown> = {}) => ({
  optionId: 21,
  title: 'Грета',
  fabricCode: 'FAB-023',
  fabricName: 'Грета',
  retail: null,
  wholesale: null,
  large: null,
  sewingRate: null,
  ...extra,
});
const draft = (options: unknown[]) => ({
  quoteId: 7,
  number: '113-10-2026',
  clientName: 'Школа 5',
  managerName: 'Олена',
  items: [{ quoteItemId: 11, name: 'Куртка', modelCode: 'MOD-052', norm: null, options }],
  embroideries: [],
});

describe('mapProductionQuoteDraft', () => {
  it('maps the extra fabrics of the model per piece for each fabric variant', () => {
    const result = mapProductionQuoteDraft(
      draft([
        option({
          layers: [{ purpose: 'Підкладка', code: 'FAB-040', name: 'Підкладка', perItem: 1.9 }],
        }),
      ]),
    );
    expect(result.items[0].options[0].layers).toEqual([
      { purpose: 'Підкладка', code: 'FAB-040', name: 'Підкладка', perItem: 1.9 },
    ]);
  });

  it('accepts a backend that does not send the layers yet', () => {
    expect(mapProductionQuoteDraft(draft([option()])).items[0].options[0].layers).toEqual([]);
  });
});
