import { describe, expect, it } from 'vitest';

import { applicationPlaces, choosePlace, placeChoice } from './application-place';

describe('application place', () => {
  it('lists the places the workshop uses', () => {
    expect(applicationPlaces).toEqual([
      'Спина',
      'Кишеня',
      'Груди',
      'Спина + кишеня',
      'Спина + груди',
    ]);
  });

  it('shows old free text as «Інше» with its text', () => {
    expect(placeChoice({ place: 'Спина + кишеня' })).toBe('Спина + кишеня');
    expect(placeChoice({ place: 'на рукаві' })).toBe('Інше');
    expect(placeChoice({ place: '' })).toBe('');
    expect(placeChoice({ place: '', placeOther: true })).toBe('Інше');
  });

  it('keeps the text through «Інше» and clears it for a listed place', () => {
    expect(choosePlace({ place: 'Спина' }, 'Інше')).toEqual({ place: '', placeOther: true });
    expect(choosePlace({ place: 'на рукаві' }, 'Інше')).toEqual({
      place: 'на рукаві',
      placeOther: true,
    });
    expect(choosePlace({ place: 'на рукаві', placeOther: true }, 'Груди')).toEqual({
      place: 'Груди',
      placeOther: false,
    });
  });
});
