import { toLocalInput } from './lead-dates';

import type { LeadSummary } from '../../entities/lead';
import type { MyDayTask, MyDayTaskGroup } from '../../entities/my-day';

const timeFormat = new Intl.DateTimeFormat('uk-UA', { hour: '2-digit', minute: '2-digit' });
const dayFormat = new Intl.DateTimeFormat('uk-UA', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

/** The line under a lead of «Мої ліди»: why it is in today's list. */
export function myDayLeadNote(
  lead: Pick<LeadSummary, 'isOverdue' | 'nextContactAt' | 'callCount'>,
  now: Date,
): { text: string; overdue: boolean } {
  if (lead.isOverdue) return { text: 'прострочено', overdue: true };
  if (!lead.nextContactAt)
    return { text: lead.callCount ? 'передзвонити' : 'ще не дзвонили', overdue: false };
  const due = new Date(lead.nextContactAt);
  if (due.getTime() < now.getTime()) return { text: 'прострочено', overdue: true };
  return sameDay(due, now)
    ? { text: `передзвонити сьогодні о ${timeFormat.format(due)}`, overdue: false }
    : { text: 'передзвонити', overdue: false };
}

/** The three task blocks of «Мій день»; the server already sorted them (overdue, then urgent). */
export function splitMyDayTasks(
  tasks: readonly MyDayTask[],
): Readonly<Record<MyDayTaskGroup, readonly MyDayTask[]>> {
  return {
    FromManager: tasks.filter((x) => x.group === 'FromManager'),
    Crm: tasks.filter((x) => x.group === 'Crm'),
    Own: tasks.filter((x) => x.group === 'Own'),
  };
}

/** «середа, 9 грудня» for the header of «Мій день». */
export const formatMyDayDate = (now: Date) => dayFormat.format(now);

/** `date` value of today for «Мої нагадування собі». */
export const todayDateInput = (now: Date) => toLocalInput(now).slice(0, 10);

/**
 * When an own reminder is due: 18:00 of the chosen day, or the end of the day when 18:00 has passed, so a reminder
 * written in the evening is not overdue at once.
 */
export function ownTaskDueAt(date: string, now: Date): string {
  const due = new Date(`${date}T18:00:00`);
  if (due.getTime() <= now.getTime()) due.setHours(23, 59, 0, 0);
  return due.toISOString();
}
