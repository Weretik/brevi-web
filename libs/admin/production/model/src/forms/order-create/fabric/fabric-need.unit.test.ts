import { describe, expect, it } from 'vitest';

import { availabilityAsks, availabilityRows } from './fabric-availability';
import { fabricNeeds } from './fabric-need';

import type { ProductionQuoteDraft } from '../../../entities/orders/production-order-inputs';

const norm = {
  oneColor: 1.5,
  twoColorsMain: 1.2,
  twoColorsAdditional: 0.5,
  threeColorsMain: null,
  threeColorsAdditional1: null,
  threeColorsAdditional2: null,
};
const option = (
  optionId: number,
  layers = [] as { purpose: string; code: string; name: string; perItem: number }[],
) => ({
  optionId,
  title: 'Грета',
  fabricCode: 'FAB-023',
  fabricName: 'Грета',
  retail: null,
  wholesale: null,
  large: null,
  sewingRate: null,
  layers,
});
const draft = {
  items: [
    {
      quoteItemId: 1,
      name: 'Куртка',
      modelCode: 'M1',
      norm,
      options: [
        option(10, [{ purpose: 'Підкладка', code: 'FAB-040', name: 'Підкладка', perItem: 1.9 }]),
      ],
    },
    { quoteItemId: 2, name: 'Жилет', modelCode: 'M2', norm, options: [option(20)] },
  ],
  embroideries: [],
} as unknown as ProductionQuoteDraft;
const line = (
  quoteItemId: number,
  optionId: number | null,
  quantity: string,
  mainColor: string,
  include = true,
) => ({
  quoteItemId,
  include,
  optionId,
  values: { quantity, mainColor, additionalColors: [] as string[] },
});

describe('fabric needs of a task', () => {
  it('counts the top fabric by colour and every extra fabric of the model, per piece times the quantity', () => {
    const needs = fabricNeeds(draft, [line(1, 10, '10', 'Сірий')]);
    expect(needs.map((x) => [x.fabricCode, x.color, x.purpose, x.meters])).toEqual([
      ['FAB-023', 'Сірий', 'Верх', 15],
      ['FAB-040', '', 'Підкладка', 19],
    ]);
  });

  it('adds the same fabric and colour of several items into one row, whatever the case of the colour', () => {
    const needs = fabricNeeds(draft, [line(1, 10, '10', 'Сірий'), line(2, 20, '4', ' сірий ')]);
    expect(needs.find((x) => x.fabricCode === 'FAB-023')?.meters).toBe(21);
  });

  it('skips items that are not added, without a fabric or without a valid quantity', () => {
    const needs = fabricNeeds(draft, [
      line(1, 10, '10', 'Сірий', false),
      line(2, null, '4', 'Сірий'),
      line(2, 20, '0', 'Сірий'),
    ]);
    expect(needs).toEqual([]);
  });

  it('shows what is free and what to order: 60 needed, 80 in stock, 50 held, 30 free, 30 to order', () => {
    const needs = fabricNeeds(draft, [line(2, 20, '40', 'Сірий')]);
    expect(needs[0].meters).toBe(60);
    const [row] = availabilityRows(needs, [
      { fabricCode: 'FAB-023', color: 'Сірий', stock: 80, reserved: 50, free: 30 },
    ]);
    expect([row.stock, row.reserved, row.free, row.toOrder]).toEqual([80, 50, 30, 30]);
    expect(availabilityAsks(needs)).toEqual(['FAB-023|Сірий']);
  });

  it('orders nothing when the free metres are enough and shows empty columns without an answer', () => {
    const needs = fabricNeeds(draft, [line(2, 20, '10', 'Сірий')]);
    const [enough] = availabilityRows(needs, [
      { fabricCode: 'FAB-023', color: 'Сірий', stock: 80, reserved: 10, free: 70 },
    ]);
    expect(enough.toOrder).toBe(0);
    const [unknown] = availabilityRows(needs, null);
    expect([unknown.stock, unknown.free, unknown.toOrder]).toEqual([null, null, null]);
  });
});
