import { describe, expect, it } from 'vitest';

import { previewOrder } from './order-preview';
import { addOrderLine } from '../forms/order-create/items/order-create-lines';
import { createOrderFormValues } from '../forms/orders/production-order-form';

import type { ProductionQuoteDraft } from '../entities/orders/production-order-inputs';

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
  layers = [] as ProductionQuoteDraft['items'][0]['options'][0]['layers'],
) => ({
  optionId,
  title: 'Грета',
  fabricCode: 'FAB-023',
  fabricName: 'Грета',
  retail: null,
  wholesale: null,
  large: null,
  sewingRate: optionId === 21 ? 94.5 : null,
  layers,
});
const draft: ProductionQuoteDraft = {
  quoteId: 7,
  number: '113-10-2026',
  clientName: 'Школа 5',
  customer: { publicId: '5b1f0c3e-7a2d-4c11-9f0e-2d3c4b5a6f70', name: 'Школа 5' },
  managerName: 'Олена',
  seesSewingRate: true,
  items: [
    {
      quoteItemId: 11,
      name: 'Куртка Віол',
      modelCode: 'MOD-052',
      norm,
      season: 'Зима',
      options: [
        option(21, [{ purpose: 'Підкладка', code: 'FAB-040', name: 'Підкладка', perItem: 1.9 }]),
      ],
    },
    {
      quoteItemId: 12,
      name: 'Жилет',
      modelCode: 'MOD-1',
      norm,
      options: [option(22)],
      season: null,
    },
  ],
  embroideries: [],
};

describe('task preview', () => {
  it('shows the season of the model and the rate of the chosen fabric, null when the card has none', () => {
    const values = createOrderFormValues(draft, '2026-12-13');
    const lines = addOrderLine(addOrderLine(values.lines, 11), 12).map((line) => ({
      ...line,
      optionId: line.quoteItemId === 11 ? 21 : 22,
      values: { ...line.values, quantity: '1', mainColor: 'Сірий' },
    }));
    const order = previewOrder(draft, { ...values, lines }, new Date('2026-12-13T10:00:00Z'));

    expect(order.items.map((x) => [x.description?.season, x.sewingRate])).toEqual([
      ['Зима', 94.5],
      [null, null],
    ]);
    expect(order.permissions.seesSewingRate).toBe(true);
  });

  it('holds only the added items in the order they were added, as the workshop will see them', () => {
    const values = createOrderFormValues(draft, '2026-12-13');
    const lines = addOrderLine(addOrderLine(values.lines, 12), 11).map((line) => ({
      ...line,
      optionId: line.quoteItemId === 11 ? 21 : 22,
      values: { ...line.values, quantity: '10', mainColor: 'Сірий', sizesText: 'M-4, L-6' },
    }));
    const order = previewOrder(draft, { ...values, lines }, new Date('2026-12-13T10:00:00Z'));

    expect(order.items.map((x) => [x.position, x.modelName, x.quantity, x.dueDate])).toEqual([
      [1, 'Жилет', 10, '2027-01-20'],
      [2, 'Куртка Віол', 10, '2027-01-20'],
    ]);
    expect(
      order.items[1].description?.composition.map((x) => [x.purpose, x.color, x.plan]),
    ).toEqual([
      ['Верх', 'Сірий', 15],
      ['Підкладка', null, 19],
    ]);
    expect(order.items[0].sizesText).toBe('M-4, L-6');
    expect(order).toMatchObject({
      clientName: 'Школа 5',
      quoteNumber: '113-10-2026',
      managerName: 'Олена',
    });
  });

  it('is empty before anything is added', () => {
    expect(
      previewOrder(draft, createOrderFormValues(draft, '2026-12-13'), new Date()).items,
    ).toEqual([]);
  });
});
