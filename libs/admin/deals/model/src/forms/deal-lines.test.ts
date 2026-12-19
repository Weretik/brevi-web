import { describe, expect, it } from 'vitest';

import { emptyDealForm, dealInputFromForm, validateDealForm } from './deal-form';
import { emptyDealLine, productDealLine, savedDealLine } from './deal-lines';
import { dealFormTotal } from './deal-sums';

const client = { publicId: 'c-1', name: 'ТОВ «Мрія»' };

describe('deal lines (правка 24)', () => {
  it('takes a product of the catalogue or a КП without quantity and price', () => {
    const line = productDealLine({ name: 'Куртка «Верде»', code: '0123' });
    expect(line).toMatchObject({
      kind: 'catalog',
      title: 'Куртка «Верде»',
      sku: '0123',
      quantity: '',
      price: '',
    });
    expect(emptyDealLine()).toMatchObject({ kind: 'custom', title: '', quantity: '', price: '' });
  });

  it('does not save a line until its quantity and price are typed', () => {
    const values = {
      ...emptyDealForm(client),
      title: 'Куртки',
      lines: [productDealLine({ name: 'Куртка', code: '0123' })],
    };
    expect(validateDealForm(values, true).lines).toBe(
      'Вкажіть кількість і ціну в кожному рядку: числа, не менше 0.',
    );
  });

  it('counts the sum as Σ quantity × price of both kinds of lines', () => {
    const values = {
      ...emptyDealForm(client),
      title: 'Куртки',
      lines: [
        { ...productDealLine({ name: 'Куртка', code: '0123' }), quantity: '10', price: '850' },
        { ...emptyDealLine(), title: 'Шеврон', quantity: '10', price: '35,5' },
      ],
    };
    expect(validateDealForm(values, true)).toEqual({});
    expect(dealFormTotal(values)).toBe(8855);
    expect(dealInputFromForm(values).lines).toEqual([
      { title: 'Куртка', sku: '0123', quantity: 10, price: 850 },
      { title: 'Шеврон', sku: null, quantity: 10, price: 35.5 },
    ]);
  });

  it('reopens a line with a code as a catalogue product and one without as one-off', () => {
    const line = { position: 1, title: 'Х', quantity: 1, price: 2, total: 2 };
    expect(savedDealLine({ ...line, sku: 'K-1' }).kind).toBe('catalog');
    expect(savedDealLine({ ...line, sku: null }).kind).toBe('custom');
  });
});
