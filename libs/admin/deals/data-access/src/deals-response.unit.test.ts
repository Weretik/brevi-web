import { HttpError } from '@admin/shared/api-client';
import { describe, expect, it } from 'vitest';

import { dealsApiError } from './deals-api';
import {
  mapDealDetail,
  mapDealLinks,
  mapDealOptions,
  mapDealStages,
  mapDealsImportResult,
  mapDealsPage,
} from './deals-response';

const summary = {
  id: '0193f1c2-0000-7000-8000-000000000001',
  title: 'Угода #1042',
  customerId: null,
  customerName: 'ТОВ «Мрія»',
  responsibleUserId: 5,
  responsibleName: 'Олена',
  funnelName: 'Продажі',
  stageName: 'Оплачено',
  total: 12500,
  currency: 'UAH',
  retroBonus: 500,
  salaryBase: 12000,
  result: null,
  openedAt: '2026-12-01T10:00:00Z',
  closedAt: null,
  keepinCrmAgreementId: 1042,
};
/** The legal entity fields of the contract (п.59), not mapped yet. */
const legalEntity = { legalEntityId: null, legalEntityName: null };

describe('deals responses', () => {
  it('maps a page of deals', () => {
    expect(
      mapDealsPage({
        items: [{ ...summary, ...legalEntity }],
        page: 2,
        pageSize: 50,
        total: 51,
        totals: [{ currency: 'UAH', count: 51, amount: 12500.5 }],
      }),
    ).toEqual({
      items: [summary],
      page: 2,
      pageSize: 50,
      total: 51,
      totals: [{ currency: 'UAH', count: 51, amount: 12500.5 }],
    });
  });

  it('maps a deal with its lines in their order', () => {
    const line = { title: 'Куртка', sku: null, quantity: 2, price: 100, total: 200 };
    const detail = mapDealDetail({
      ...summary,
      ...legalEntity,
      legalEntityTaxCode: null,
      comment: 'Терміново',
      keepinCrmUpdatedAt: null,
      createdAt: '2026-12-09T10:00:00Z',
      updatedAt: '2026-12-09T10:00:00Z',
      version: 4,
      changedInBrevi: true,
      lines: [
        { ...line, position: 2, title: 'Штани', sku: 'SH-1' },
        { ...line, position: 1 },
      ],
    });
    expect(detail.comment).toBe('Терміново');
    expect([detail.version, detail.changedInBrevi]).toEqual([4, true]);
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
      changedInBrevi: 2,
      deletedInBrevi: 1,
      skipped: ['#7: понад 500 рядків'],
    };
    expect(mapDealsImportResult(result)).toEqual(result);
  });

  it('maps the employees, the funnels in use and the stage list', () => {
    const options = {
      responsibles: [{ id: 5, name: 'Олена' }],
      funnelNames: ['Продажі'],
      stageNames: ['Нове', 'Оплачено'],
    };
    expect(mapDealOptions(options)).toEqual(options);
  });

  it('maps the linked records and the saved stage list', () => {
    const links = [{ kind: 'payments', label: 'Оплати', count: 2 }];
    expect(mapDealLinks(links)).toEqual(links);
    expect(mapDealStages({ names: ['Нове'] })).toEqual(['Нове']);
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
