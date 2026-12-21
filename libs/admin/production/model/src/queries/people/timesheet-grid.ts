import type { TimesheetGridRow } from '../../entities/people/workshop-timesheet';

/** One date column of «Табель». */
export interface TimesheetDate {
  date: string;
  day: number;
  isWeekend: boolean;
}

/** Every date of «2026-12», in order. */
export function timesheetDates(month: string): TimesheetDate[] {
  const [year, number] = month.split('-').map(Number);
  const count = new Date(Date.UTC(year ?? 2000, number ?? 1, 0)).getUTCDate();
  return Array.from({ length: count }, (_, index) => {
    const value = new Date(Date.UTC(year ?? 2000, (number ?? 1) - 1, index + 1));
    const weekday = value.getUTCDay();
    return {
      date: value.toISOString().slice(0, 10),
      day: index + 1,
      isWeekend: weekday === 0 || weekday === 6,
    };
  });
}

/** The workshop summary: who worked on each date, person-days and minutes of the month. */
export function timesheetTotals(rows: readonly TimesheetGridRow[]) {
  const people = new Map<string, number>();
  let days = 0;
  let minutes = 0;
  for (const row of rows) {
    days += row.days;
    minutes += row.minutes;
    for (const mark of row.marks)
      if (mark.minutes > 0) people.set(mark.date, (people.get(mark.date) ?? 0) + 1);
  }
  return { people, days, minutes };
}
