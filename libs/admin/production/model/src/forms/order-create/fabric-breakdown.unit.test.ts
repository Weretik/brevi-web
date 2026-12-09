import { describe, expect, it } from 'vitest';

import { fabricBreakdown } from './fabric-breakdown';
import { plannedFabricMeters } from '../orders/production-item-form';

const norm = {
  oneColor: 1.5,
  twoColorsMain: 1.2,
  twoColorsAdditional: 0.5,
  threeColorsMain: 1,
  threeColorsAdditional1: 0.4,
  threeColorsAdditional2: null,
};

describe('fabricBreakdown', () => {
  it('splits one colour', () => {
    const result = fabricBreakdown(norm, {
      quantity: '5',
      mainColor: 'Сірий',
      additionalColors: [],
    });
    expect(result?.rows).toEqual([{ label: 'Сірий (основний)', perItem: 1.5, meters: 7.5 }]);
    expect(result?.total).toBe(7.5);
  });

  it('splits two colours and matches the planned total', () => {
    const values = { quantity: '5', mainColor: 'Сірий', additionalColors: ['Зелений', ''] };
    const result = fabricBreakdown(norm, values);
    expect(result?.rows.map((x) => [x.label, x.meters])).toEqual([
      ['Сірий (основний)', 6],
      ['Зелений (додатковий 1)', 2.5],
    ]);
    expect(result?.total).toBe(plannedFabricMeters(norm, values));
  });

  it('leaves a part without a norm out of the total', () => {
    const values = { quantity: '10', mainColor: 'A', additionalColors: ['B', 'C'] };
    const result = fabricBreakdown(norm, values);
    expect(result?.rows[2]).toMatchObject({ perItem: null, meters: null });
    expect(result?.total).toBe(14);
  });

  it('is null without a norm or a quantity', () => {
    expect(
      fabricBreakdown(null, { quantity: '5', mainColor: '', additionalColors: [] }),
    ).toBeNull();
    expect(fabricBreakdown(norm, { quantity: '', mainColor: '', additionalColors: [] })).toBeNull();
  });

  it('names a colour that is not chosen yet', () => {
    const result = fabricBreakdown(norm, { quantity: '1', mainColor: '', additionalColors: [] });
    expect(result?.rows[0].label).toBe('Колір не обрано (основний)');
  });
});
