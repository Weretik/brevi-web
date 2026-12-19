import { describe, expect, it } from 'vitest';

import {
  describeDealsImport,
  formatDealDate,
  formatDealMoney,
  formatDealQuantity,
  formatDealTime,
} from './deal-format';

/** Intl puts no-break spaces between thousands; compare with plain ones. */
const plain = (value: string) => value.replace(/[  ]/g, ' ');

describe('deal format', () => {
  it('writes sums in Ukrainian format with the currency sign or code', () => {
    expect(plain(formatDealMoney(12500, 'UAH'))).toBe('12 500,00 ₴');
    expect(plain(formatDealMoney(99.5, 'USD'))).toBe('99,50 $');
    expect(plain(formatDealMoney(300, 'PLN'))).toBe('300,00 PLN');
  });

  it('writes quantities without trailing zeros', () => {
    expect(formatDealQuantity(2)).toBe('2');
    expect(formatDealQuantity(1.5)).toBe('1,5');
  });

  it('writes Kyiv dates and times', () => {
    expect(formatDealDate('2026-12-08T23:30:00Z')).toBe('09.12.2026');
    expect(formatDealTime('2026-12-09T12:30:00Z')).toBe('09.12.2026, 14:30');
  });

  it('describes an import result and lists skipped deals only when there are any', () => {
    const result = {
      received: 10,
      added: 3,
      updated: 2,
      unchanged: 5,
      customerNotFound: 1,
      changedInBrevi: 0,
      deletedInBrevi: 0,
      skipped: [],
    };
    expect(describeDealsImport(result)).toBe(
      'Отримано 10: додано 3, оновлено 2, без змін 5, клієнта не знайдено 1.',
    );
    expect(describeDealsImport({ ...result, skipped: ['#7: понад 500 рядків'] })).toBe(
      'Отримано 10: додано 3, оновлено 2, без змін 5, клієнта не знайдено 1. ' +
        'Пропущено 1: #7: понад 500 рядків',
    );
    expect(describeDealsImport({ ...result, changedInBrevi: 2 })).toBe(
      'Отримано 10: додано 3, оновлено 2, без змін 5, клієнта не знайдено 1, змінені в Brevi залишено 2.',
    );
    expect(describeDealsImport({ ...result, deletedInBrevi: 1 })).toBe(
      'Отримано 10: додано 3, оновлено 2, без змін 5, клієнта не знайдено 1, видалені в Brevi не повернуто 1.',
    );
  });

  it('names only the first three skipped deals and counts the rest', () => {
    const skipped = ['#1: без назви', '#2: без назви', '#3: без суми', '#4: без суми', '#5: дубль'];
    expect(
      describeDealsImport({
        received: 5,
        added: 0,
        updated: 0,
        unchanged: 0,
        customerNotFound: 0,
        changedInBrevi: 0,
        deletedInBrevi: 0,
        skipped,
      }),
    ).toBe(
      'Отримано 5: додано 0, оновлено 0, без змін 0, клієнта не знайдено 0. ' +
        'Пропущено 5: #1: без назви; #2: без назви; #3: без суми і ще 2',
    );
  });
});
