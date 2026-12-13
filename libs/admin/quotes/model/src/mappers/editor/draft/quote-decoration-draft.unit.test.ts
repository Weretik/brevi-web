import { describe, expect, it } from 'vitest';

import {
  decorationError,
  decorationItemDraft,
  decorationTotal,
  emptyIncludedDraft,
  includedAmounts,
  includedError,
  includedNote,
  includedPerUnit,
} from './quote-decoration-draft';

describe('«Вишивка або нанесення» row (QTE-001 R-36)', () => {
  it('sums the price of one piece by the quantity', () => {
    expect(decorationTotal({ kind: 'Print', quantity: '50', unitPrice: '45,5' })).toBe(2275);
    expect(decorationTotal({ kind: 'Print', quantity: '', unitPrice: '45' })).toBeNull();
  });

  it('needs a positive price and a whole quantity', () => {
    const row = decorationItemDraft().decoration;
    expect(decorationError(row)).toMatch(/Ціна за 1 шт/);
    expect(decorationError({ kind: 'Embroidery', quantity: '2,5', unitPrice: '10' })).toMatch(
      /Кількість/,
    );
    expect(decorationError({ kind: 'Embroidery', quantity: '3', unitPrice: '10' })).toBeNull();
  });

  it('starts as embroidery with no price rows', () => {
    const item = decorationItemDraft();
    expect(item).toMatchObject({ kind: 'Decoration', name: 'Вишивка', options: [] });
  });
});

describe('decoration in the product price (QTE-001 R-37)', () => {
  const both = { embroidery: true, embroideryPrice: '30', print: true, printPrice: '' };

  it('sends 0 for a ticked part without a cost and null for an unticked one', () => {
    expect(includedAmounts(both)).toEqual({ embroidery: 30, print: 0 });
    expect(includedAmounts(emptyIncludedDraft())).toEqual({ embroidery: null, print: null });
    expect(includedPerUnit(both)).toBe(30);
  });

  it('names what the client sees under the product name', () => {
    expect(includedNote(both)).toBe('У ціну виробу включені вишивка та шовкографія');
    expect(includedNote({ ...both, print: false })).toBe('У ціну виробу включена вишивка');
    expect(includedNote({ ...both, embroidery: false })).toBe('У ціну виробу включена шовкографія');
    expect(includedNote(emptyIncludedDraft())).toBeNull();
  });

  it('rejects a cost that is not a price', () => {
    expect(includedError({ ...both, embroideryPrice: 'abc' })).toMatch(/Вартість/);
    expect(includedError(both)).toBeNull();
  });
});
