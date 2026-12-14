import { describe, expect, it } from 'vitest';

import { mapProductionOrderPassports } from './production-passports.mapper';

describe('production passports mapper', () => {
  it('maps the passport of each item and a model without one', () => {
    const items = mapProductionOrderPassports({
      orderId: 7,
      items: [
        {
          itemId: 1,
          position: 1,
          modelCode: 'MOD-1',
          modelName: 'Куртка',
          hasPassport: true,
          fileName: 'ВЕРДЕ 246-247 — паспорт моделі.pdf',
          pageCount: 2,
        },
        {
          itemId: 2,
          position: 2,
          modelCode: null,
          modelName: 'Виріб з нуля',
          hasPassport: false,
          fileName: null,
          pageCount: null,
        },
      ],
    });
    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({ hasPassport: true, pageCount: 2 });
    expect(items[1]).toMatchObject({ hasPassport: false, fileName: null });
  });

  it('refuses an answer without items', () => {
    expect(() => mapProductionOrderPassports({ orderId: 7 })).toThrow();
  });
});
