import { describe, expect, it } from 'vitest';

import { addWorkingDaysIso, defaultDueDate } from './order-create-dates';

describe('order create dates', () => {
  it('puts the default due date 28 working days after the creation date, skipping weekends', () => {
    // Wednesday 4 Nov 2026: 20 working days is Wednesday 2 Dec, eight more is Monday 14 Dec.
    expect(defaultDueDate('2026-11-04')).toBe('2026-12-14');
    expect(defaultDueDate('2026-12-09')).toBe('2027-01-18');
  });

  it('starts counting on the next working day when the task is created on a weekend', () => {
    expect(addWorkingDaysIso('2026-12-12', 1)).toBe('2026-12-14');
    expect(addWorkingDaysIso('2026-12-13', 1)).toBe('2026-12-14');
    expect(addWorkingDaysIso('2026-12-11', 1)).toBe('2026-12-14');
    expect(addWorkingDaysIso('2026-12-14', 5)).toBe('2026-12-21');
  });

  it('crosses month and year ends and a leap day', () => {
    expect(addWorkingDaysIso('2026-12-31', 1)).toBe('2027-01-01');
    expect(addWorkingDaysIso('2028-02-25', 3)).toBe('2028-03-01');
  });
});
