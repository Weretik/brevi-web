import { describe, expect, it } from 'vitest';

import {
  noWorkOverPlan,
  orderOverPlan,
  overPlanPiecesText,
  overPlanReasonText,
} from './work-over-plan';

describe('work over plan', () => {
  it('says nothing when the work stays within the task', () => {
    expect(overPlanPiecesText(noWorkOverPlan)).toBeNull();
    expect(overPlanPiecesText(orderOverPlan([]))).toBeNull();
  });

  it('sums the items of an order and names each reason once', () => {
    const over = orderOverPlan([
      { overPlanSewn: 2, overPlanCut: 0, overPlanReasons: ['Запас'] },
      { overPlanSewn: 1, overPlanCut: 4, overPlanReasons: ['Запас', 'Зразок'] },
    ]);
    expect(overPlanPiecesText(over)).toBe('пошито 3 шт. · покроєно 4 шт.');
    expect(overPlanReasonText(over)).toBe('Причина: Запас, Зразок');
  });

  it('says that an old excess has no reason', () => {
    expect(overPlanReasonText({ overPlanSewn: 2, overPlanCut: 0, overPlanReasons: [] })).toBe(
      'Причину не вказано',
    );
  });
});
