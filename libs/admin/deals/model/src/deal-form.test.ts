import { describe, expect, it } from 'vitest';

import {
  dealFormFromDetail,
  dealFormTotal,
  dealInputFromForm,
  dealLineSum,
  emptyDealForm,
  emptyDealLine,
  validateDealForm,
} from './deal-form';

import type { DealDetail } from './deal';

const client = { publicId: 'c-1', name: 'ТОВ «Мрія»' };

const detail: DealDetail = {
  id: 'd-1',
  title: 'Куртки',
  customerId: null,
  customerName: 'Клієнт з KeepinCRM',
  responsibleName: 'Олена',
  funnelName: 'Продажі',
  stageName: 'Нове',
  total: 500,
  currency: 'UAH',
  result: null,
  openedAt: '2026-12-01T09:30:00Z',
  closedAt: null,
  keepinCrmAgreementId: 7,
  comment: null,
  keepinCrmUpdatedAt: null,
  createdAt: '2026-12-01T09:30:00Z',
  updatedAt: '2026-12-01T09:30:00Z',
  version: 3,
  changedInBrevi: false,
  lines: [{ position: 1, title: 'Куртка', sku: 'K-1', quantity: 2, price: 250, total: 500 }],
};

describe('deal form', () => {
  it('counts line sums in kopecks and the deal sum from its lines, else the typed sum', () => {
    const line = { ...emptyDealLine(), quantity: '3', price: '10,005' };
    expect(dealLineSum(line)).toBe(30.03);
    expect(dealFormTotal({ ...emptyDealForm(client), total: '999', lines: [line, line] })).toBe(
      60.06,
    );
    expect(dealFormTotal({ ...emptyDealForm(client), total: '1 500,5' })).toBe(1500.5);
  });

  it('needs a title, a client for a new deal, valid numbers and closed not before opened', () => {
    const errors = validateDealForm(
      {
        ...emptyDealForm(),
        total: '-1',
        currency: 'грн',
        openedOn: '2026-12-10',
        closedOn: '2026-12-01',
        lines: [],
      },
      true,
    );
    expect(errors).toEqual({
      title: 'Угода має мати назву.',
      customer: 'Оберіть клієнта.',
      total: 'Сума угоди не може бути від’ємною.',
      currency: 'Валюта — три латинські літери, наприклад UAH.',
      closedOn: 'Дата закриття не може бути раніше дати відкриття.',
    });
    expect(
      validateDealForm(
        { ...emptyDealForm(client), title: 'А', lines: [{ ...emptyDealLine() }] },
        true,
      ).lines,
    ).toBe('Кожен рядок має мати назву.');
    expect(
      validateDealForm(
        {
          ...emptyDealForm(client),
          title: 'А',
          lines: [{ ...emptyDealLine(), title: 'Х', price: '-1' }],
        },
        true,
      ).lines,
    ).toBe('Кількість і ціна в рядках — числа, не менше 0.');
  });

  it('opens an imported deal without a client and keeps its saved date untouched', () => {
    const values = dealFormFromDetail(detail);
    expect(values.customer).toBeNull();
    expect(values.unlinkedCustomerName).toBe('Клієнт з KeepinCRM');
    expect(validateDealForm(values, false)).toEqual({});
    const input = dealInputFromForm({ ...values, stageName: ' Оплачено ' });
    expect(input).toMatchObject({
      customerId: null,
      stageName: 'Оплачено',
      openedAt: '2026-12-01T09:30:00Z',
      closedAt: null,
      total: 500,
      lines: [{ title: 'Куртка', sku: 'K-1', quantity: 2, price: 250 }],
    });
  });

  it('sends a changed day as Kyiv midnight and no day for a new deal opened today', () => {
    const values = { ...emptyDealForm(client), title: 'Нова', closedOn: '2026-12-20' };
    const input = dealInputFromForm(values);
    expect(input.openedAt).toBeNull();
    expect(input.closedAt).toBe('2026-12-19T22:00:00.000Z');
    expect(input.customerId).toBe('c-1');
    expect(input.comment).toBeNull();
  });
});
