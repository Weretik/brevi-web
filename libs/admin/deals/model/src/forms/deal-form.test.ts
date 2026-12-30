import { describe, expect, it } from 'vitest';

import {
  dealFormFromDetail,
  dealInputFromForm,
  emptyDealForm,
  validateDealForm,
} from './deal-form';
import { emptyDealLine } from './deal-lines';

import type { DealDetail } from '../entities/deal';

const client = { publicId: 'c-1', name: 'ТОВ «Мрія»' };

const detail: DealDetail = {
  id: 'd-1',
  title: 'Куртки',
  customerId: null,
  customerName: 'Клієнт з KeepinCRM',
  legalEntityId: null,
  legalEntityName: null,
  legalEntityTaxCode: null,
  responsibleUserId: null,
  responsibleName: 'Олена',
  funnelName: 'Продажі',
  stageName: 'Нове',
  total: 500,
  currency: 'UAH',
  retroBonus: 0,
  salaryBase: 500,
  result: null,
  openedAt: '2026-12-01T09:30:00Z',
  closedAt: null,
  prepaidOn: null,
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
    ).toBe('Вкажіть кількість і ціну в кожному рядку: числа, не менше 0.');
  });

  it('opens an imported deal without a client and keeps its saved date untouched', () => {
    const values = dealFormFromDetail(detail);
    expect(values.customer).toBeNull();
    expect(values.unlinkedCustomerName).toBe('Клієнт з KeepinCRM');
    expect(values.unlinkedResponsibleName).toBe('Олена');
    expect(validateDealForm(values, false)).toEqual({});
    const input = dealInputFromForm({ ...values, stageName: ' Оплачено ' });
    expect(input).toMatchObject({
      customerId: null,
      responsibleUserId: null,
      retroBonus: 0,
      stageName: 'Оплачено',
      openedAt: '2026-12-01T09:30:00Z',
      closedAt: null,
      prepaidOn: null,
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

  it('sends the chosen employee and the retro bonus, which cannot be above the sum (DEAL-003)', () => {
    const values = { ...emptyDealForm(client), title: 'А', total: '1000', responsibleUserId: 5 };
    expect(dealInputFromForm({ ...values, retroBonus: '100,5' })).toMatchObject({
      responsibleUserId: 5,
      retroBonus: 100.5,
      total: 1000,
    });
    expect(validateDealForm({ ...values, retroBonus: '1000,01' }, true).retroBonus).toBe(
      'Ретробонус не може бути більшим за суму угоди.',
    );
    expect(validateDealForm({ ...values, retroBonus: '-1' }, true).retroBonus).toBe(
      'Ретробонус — число, не менше 0.',
    );
    expect(dealFormFromDetail({ ...detail, responsibleUserId: 5, retroBonus: 20 })).toMatchObject({
      responsibleUserId: 5,
      unlinkedResponsibleName: null,
      retroBonus: '20',
    });
  });

  it('keeps the saved responsible and links an imported name to its employee (правка 27)', () => {
    const staff = [{ id: 9, name: 'Олена' }];
    expect(dealFormFromDetail({ ...detail, responsibleUserId: 4 }, staff).responsibleUserId).toBe(
      4,
    );
    expect(dealFormFromDetail(detail, staff)).toMatchObject({
      responsibleUserId: 9,
      unlinkedResponsibleName: null,
    });
  });
});
