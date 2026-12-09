import { describe, expect, it } from 'vitest';

import { mapItemDescription } from './production-item-description.mapper';

describe('mapItemDescription', () => {
  it('maps category, season, composition and the confirmation flag', () => {
    expect(
      mapItemDescription({
        category: 'Куртки',
        season: 'Зима',
        fabricComposition: '100% поліестер',
        fabricDensity: '240 г/м²',
        compositionConfirmed: false,
        composition: [
          {
            purpose: 'Верх',
            materialCode: 'T-1',
            materialName: 'Софтшелл',
            color: 'сірий',
            normPerItem: 2.4,
            plan: 12,
            unit: 'Metre',
          },
          {
            purpose: 'Блискавка',
            materialCode: null,
            materialName: null,
            color: null,
            normPerItem: null,
            plan: null,
            unit: 'Piece',
          },
        ],
      }),
    ).toEqual({
      category: 'Куртки',
      season: 'Зима',
      fabricComposition: '100% поліестер',
      fabricDensity: '240 г/м²',
      compositionConfirmed: false,
      composition: [
        {
          purpose: 'Верх',
          materialCode: 'T-1',
          materialName: 'Софтшелл',
          color: 'сірий',
          normPerItem: 2.4,
          plan: 12,
          unit: 'Metre',
        },
        {
          purpose: 'Блискавка',
          materialCode: null,
          materialName: null,
          color: null,
          normPerItem: null,
          plan: null,
          unit: 'Piece',
        },
      ],
    });
  });

  it('returns null for an item without a description', () => {
    expect(mapItemDescription(null)).toBeNull();
    expect(mapItemDescription(undefined)).toBeNull();
  });

  it('rejects a row without a purpose', () => {
    expect(() =>
      mapItemDescription({
        category: 'Куртки',
        season: null,
        fabricComposition: null,
        fabricDensity: null,
        compositionConfirmed: true,
        composition: [{ purpose: '', unit: 'Metre' }],
      }),
    ).toThrow();
  });
});
