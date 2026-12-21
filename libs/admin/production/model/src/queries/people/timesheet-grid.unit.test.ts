import { describe, expect, it } from 'vitest';

import { timesheetDates, timesheetTotals } from './timesheet-grid';

const row = (employeeId: number, minutes: number[]) => ({
  employeeId,
  name: `Швачка ${employeeId}`,
  position: 'Швачка',
  isActive: true,
  days: minutes.filter((value) => value > 0).length,
  minutes: minutes.reduce((sum, value) => sum + value, 0),
  marks: minutes.map((value, index) => ({
    date: `2026-12-0${index + 1}`,
    minutes: value,
    version: 1,
  })),
});

describe('timesheet grid', () => {
  it('has a column for every date of the month and marks weekends', () => {
    expect(timesheetDates('2028-02')).toHaveLength(29);
    const december = timesheetDates('2026-12');
    expect(december).toHaveLength(31);
    expect(december[4]).toEqual({ date: '2026-12-05', day: 5, isWeekend: true });
    expect(december[6]?.isWeekend).toBe(false);
  });

  it('counts an absence neither as a day nor as a person at work', () => {
    const totals = timesheetTotals([row(1, [480, 240]), row(2, [0, 480])]);

    expect(totals.days).toBe(3);
    expect(totals.minutes).toBe(1200);
    expect(totals.people.get('2026-12-01')).toBe(1);
    expect(totals.people.get('2026-12-02')).toBe(2);
  });
});
