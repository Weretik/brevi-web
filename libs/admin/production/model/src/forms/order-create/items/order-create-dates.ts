/** Working days from the creation date to the default «Готово до»: Saturdays and Sundays do not count, holidays do. */
export const DEFAULT_DUE_WORKING_DAYS = 28;

/** yyyy-mm-dd plus the working days (Monday to Friday), calendar arithmetic without time zones. */
export function addWorkingDaysIso(iso: string, days: number): string {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  for (let left = days; left > 0;) {
    date.setUTCDate(date.getUTCDate() + 1);
    if (date.getUTCDay() !== 0 && date.getUTCDay() !== 6) left -= 1;
  }
  return date.toISOString().slice(0, 10);
}

export const defaultDueDate = (today: string) => addWorkingDaysIso(today, DEFAULT_DUE_WORKING_DAYS);
