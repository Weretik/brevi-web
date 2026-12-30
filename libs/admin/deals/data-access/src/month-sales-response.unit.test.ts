import { describe, expect, it } from 'vitest';

import { mapMonthSales } from './month-sales-response';

describe('month sales response', () => {
  it('maps the managers, the year and the deals of the month', () => {
    expect(
      mapMonthSales({
        month: '2026-12',
        total: 900,
        count: 2,
        withoutPrepayment: 1,
        managers: [{ userId: null, name: 'Без менеджера', total: 900, count: 2 }],
        months: [
          { month: '2026-12', total: 900, count: 2, parts: [{ userId: 5, total: 900, count: 2 }] },
        ],
        deals: [
          {
            id: 'd-1',
            openedOn: '2026-12-03',
            title: 'Куртки',
            customerId: null,
            customerName: 'ТОВ «Мрія»',
            responsibleUserId: 5,
            responsibleName: 'Олена',
            stageName: null,
            amount: 900,
          },
        ],
      }),
    ).toEqual({
      month: '2026-12',
      total: 900,
      count: 2,
      withoutPrepayment: 1,
      managers: [{ userId: null, name: 'Без менеджера', total: 900, count: 2 }],
      months: [
        { month: '2026-12', total: 900, count: 2, parts: [{ userId: 5, total: 900, count: 2 }] },
      ],
      sales: [
        {
          dealId: 'd-1',
          title: 'Куртки',
          openedOn: '2026-12-03',
          customerId: null,
          customerName: 'ТОВ «Мрія»',
          managerId: 5,
          managerName: 'Олена',
          stageName: null,
          amount: 900,
        },
      ],
    });
  });
});
