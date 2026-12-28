import { describe, expect, it } from 'vitest';

import {
  formatMyDayDate,
  myDayDate,
  myDayLeadNote,
  ownTaskDueAt,
  splitMyDayTasks,
  todayDateInput,
} from './my-day-rules';

import type { MyDayTask } from '../../entities/my-day';

const now = new Date(2026, 11, 9, 10, 0);
const at = (hours: number, minutes = 0) => new Date(2026, 11, 9, hours, minutes).toISOString();

describe('myDayLeadNote', () => {
  it('says a new lead was never called', () => {
    expect(myDayLeadNote({ isOverdue: false, nextContactAt: null, callCount: 0 }, now)).toEqual({
      text: 'ще не дзвонили',
      overdue: false,
    });
  });

  it('gives the time of today’s callback', () => {
    expect(
      myDayLeadNote({ isOverdue: false, nextContactAt: at(14, 30), callCount: 1 }, now).text,
    ).toBe('передзвонити сьогодні о 14:30');
  });

  it('marks an overdue lead', () => {
    expect(myDayLeadNote({ isOverdue: true, nextContactAt: at(9), callCount: 2 }, now)).toEqual({
      text: 'прострочено',
      overdue: true,
    });
  });
});

describe('splitMyDayTasks', () => {
  const task = (id: number, group: MyDayTask['group']) => ({ id, group }) as MyDayTask;

  it('puts each task in its block and keeps the server order', () => {
    const groups = splitMyDayTasks([
      task(1, 'Crm'),
      task(2, 'Own'),
      task(3, 'Crm'),
      task(4, 'FromManager'),
    ]);
    expect(groups.Crm.map((x) => x.id)).toEqual([1, 3]);
    expect(groups.Own.map((x) => x.id)).toEqual([2]);
    expect(groups.FromManager.map((x) => x.id)).toEqual([4]);
  });
});

describe('own reminder dates', () => {
  it('starts the date field on today', () => {
    expect(todayDateInput(now)).toBe('2026-12-09');
  });

  it('is due at 18:00, or at the end of the day in the evening', () => {
    expect(ownTaskDueAt('2026-12-09', now)).toBe(at(18));
    expect(ownTaskDueAt('2026-12-09', new Date(2026, 11, 9, 19, 0))).toBe(at(23, 59));
  });

  it('reads the day of the address and falls back to today', () => {
    expect(myDayDate('2026-12-28', now)).toBe('2026-12-28');
    expect(myDayDate(null, now)).toBe('2026-12-09');
    expect(myDayDate('28.12.2026', now)).toBe('2026-12-09');
    expect(myDayDate('2026-13-45', now)).toBe('2026-12-09');
    expect(formatMyDayDate('2026-12-28')).toBe('понеділок, 28 грудня');
  });
});
