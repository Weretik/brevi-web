import { describe, expect, it } from 'vitest';

import {
  addDaysIso,
  applyBulk,
  defaultDueDate,
  markEdited,
  noEditedFields,
} from './order-create-bulk';

const line = (dueDate: string, mainColor: string, edited = noEditedFields(), include = true) => ({
  include,
  edited,
  values: { dueDate, mainColor, quantity: '1' },
});

describe('order create bulk', () => {
  it('puts the default due date 28 days after today across month and year ends', () => {
    expect(defaultDueDate('2026-11-04')).toBe('2026-12-02');
    expect(defaultDueDate('2026-12-09')).toBe('2027-01-06');
    expect(addDaysIso('2028-02-01', 28)).toBe('2028-02-29');
  });

  it('overwrites untouched items and keeps what the manager edited by hand', () => {
    const lines = [
      line('2026-12-02', ''),
      line('2026-12-20', 'Синій', { dueDate: true, mainColor: true }),
      line('2026-12-02', '', noEditedFields(), false),
    ];
    const result = applyBulk(lines, { dueDate: '2027-01-10', mainColor: 'Сірий' });
    expect(result[0].values).toMatchObject({ dueDate: '2027-01-10', mainColor: 'Сірий' });
    expect(result[1].values).toMatchObject({ dueDate: '2026-12-20', mainColor: 'Синій' });
    expect(result[2].values).toMatchObject({ dueDate: '2026-12-02', mainColor: '' });
  });

  it('keeps one hand-edited field while the other is applied, and ignores empty bulk values', () => {
    const lines = [line('2026-12-20', '', { dueDate: true, mainColor: false })];
    const result = applyBulk(lines, { dueDate: '2027-01-10', mainColor: 'Сірий' });
    expect(result[0].values).toMatchObject({ dueDate: '2026-12-20', mainColor: 'Сірий' });
    const same = applyBulk(result, { dueDate: '', mainColor: ' ' });
    expect(same[0].values).toEqual(result[0].values);
  });

  it('marks a field as edited only when its value changed', () => {
    const before = { dueDate: '2026-12-02', mainColor: '' };
    expect(markEdited(noEditedFields(), before, { ...before, mainColor: 'Сірий' })).toEqual({
      dueDate: false,
      mainColor: true,
    });
    expect(markEdited({ dueDate: true, mainColor: false }, before, before)).toEqual({
      dueDate: true,
      mainColor: false,
    });
  });
});
