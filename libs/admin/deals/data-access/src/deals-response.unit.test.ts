import { HttpError } from '@admin/shared/api-client';
import { describe, expect, it } from 'vitest';

import { dealsApiError } from './deals-api';
import { mapDealDetail, mapDealsImportResult, mapDealsPage } from './deals-response';

const summary = {
  id: '0193f1c2-0000-7000-8000-000000000001',
  title: 'Угода #1042',
  customerId: null,
  customerName: 'ТОВ «Мрія»',
  responsibleName: 'Олена',
  funnelName: 'Продажі',
  stageName: 'Оплачено',
  total: 12500,
  currency: 'UAH',
  result: null,
  openedAt: '2026-12-01T10:00:00Z',
  closedAt: null,
  keepinCrmAgreementId: 1042,
};

describe('deals responses', () => {
  it('maps a page of deals', () => {
    expect(mapDealsPage({ items: [summary], page: 2, pageSize: 50, total: 51 })).toEqual({
      items: [summary],
      page: 2,
      pageSize: 50,
      total: 51,
    });
  });

  it('maps a deal with its lines in their order', () => {
    const line = { title: 'Куртка', sku: null, quantity: 2, price: 100, total: 200 };
    const detail = mapDealDetail({
      ...summary,
      comment: 'Терміново',
      keepinCrmUpdatedAt: null,
      createdAt: '2026-12-09T10:00:00Z',
      updatedAt: '2026-12-09T10:00:00Z',
      lines: [
        { ...line, position: 2, title: 'Штани', sku: 'SH-1' },
        { ...line, position: 1 },
      ],
    });
    expect(detail.comment).toBe('Терміново');
    expect(detail.lines.map((item) => [item.position, item.title, item.sku])).toEqual([
      [1, 'Куртка', null],
      [2, 'Штани', 'SH-1'],
    ]);
  });

  it('maps an import result', () => {
    const result = {
      received: 3,
      added: 1,
      updated: 1,
      unchanged: 1,
      customerNotFound: 0,
      skipped: ['#7: понад 500 рядків'],
    };
    expect(mapDealsImportResult(result)).toEqual(result);
  });
});

describe('dealsApiError', () => {
  it.each([
    [409, 'Імпорт угод з KeepinCRM уже виконується. Спробуйте за хвилину.'],
    [503, 'KeepinCRM не відповідає. Дані в Brevi не змінено.'],
  ])('shows the server text of %i as it is', (status, detail) => {
    expect(dealsApiError(new HttpError(status, { title: 'Error', detail })).message).toBe(detail);
  });

  it('says a missing deal is not found', () => {
    expect(dealsApiError(new HttpError(404, null)).message).toBe('Угоду не знайдено.');
  });
});
