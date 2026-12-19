import { describe, expect, it } from 'vitest';

import {
  decorationError,
  decorationItemDraft,
  emptyIncludedDraft,
  includedAmounts,
  includedError,
  includedNotes,
  includedPerUnit,
} from './quote-decoration-draft';

describe('«Вишивка або нанесення» row (QTE-001 R-36)', () => {
  it('needs only a positive price of one piece, no quantity', () => {
    const row = decorationItemDraft().decoration;
    expect(decorationError(row)).toMatch(/Ціна за 1 шт/);
    expect(decorationError({ kind: 'Embroidery', unitPrice: '85' })).toBeNull();
  });

  it('starts as embroidery with no price rows and no quantity', () => {
    const item = decorationItemDraft();
    expect(item).toMatchObject({ kind: 'Decoration', name: 'Вишивка', options: [] });
    expect(item.decoration).toEqual({ kind: 'Embroidery', unitPrice: '' });
  });
});

describe('decoration in the product price (QTE-001 R-37)', () => {
  const both = { embroidery: true, embroideryPrice: '30', print: true, printPrice: '' };

  it('sends 0 for a ticked part without a cost and null for an unticked one', () => {
    expect(includedAmounts(both)).toEqual({ embroidery: 30, print: 0 });
    expect(includedAmounts(emptyIncludedDraft())).toEqual({ embroidery: null, print: null });
    expect(includedPerUnit(both)).toBe(30);
  });

  it('writes the PDF lines under the product name with the price of one piece', () => {
    expect(includedNotes({ ...both, embroideryPrice: '85' })).toEqual([
      'У ціну виробу включено вишивку: 85 грн/шт.',
      'У ціну виробу включено шовкографію',
    ]);
    expect(includedNotes({ ...both, embroidery: false, printPrice: '12,5' })).toEqual([
      'У ціну виробу включено шовкографію: 12,50 грн/шт.',
    ]);
    expect(includedNotes(emptyIncludedDraft())).toEqual([]);
  });

  it('rejects a cost that is not a price', () => {
    expect(includedError({ ...both, embroideryPrice: 'abc' })).toMatch(/Вартість/);
    expect(includedError(both)).toBeNull();
  });
});
