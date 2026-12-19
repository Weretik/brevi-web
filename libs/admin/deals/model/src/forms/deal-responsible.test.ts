import { describe, expect, it } from 'vitest';

import { matchDealResponsible } from './deal-responsible';

const staff = [
  { id: 1, name: 'Юлія Мар’яненко' },
  { id: 2, name: 'Олег Коваль' },
  { id: 3, name: 'Коваль Олег' },
];

describe('matchDealResponsible (правка 27)', () => {
  it('finds the only employee with the same words, whatever their order and case', () => {
    expect(matchDealResponsible("мар'яненко ЮЛІЯ", staff)).toBe(1);
  });

  it('matches no one when the name is empty, unknown or shared', () => {
    expect(matchDealResponsible(null, staff)).toBeNull();
    expect(matchDealResponsible('Юлія', staff)).toBeNull();
    expect(matchDealResponsible('Олег Коваль', staff)).toBeNull();
  });
});
