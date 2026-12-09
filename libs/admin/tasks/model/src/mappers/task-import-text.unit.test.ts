import { describe, expect, it } from 'vitest';

import { describeTasksImport } from './task-import-text';

describe('describeTasksImport', () => {
  it('names every count of the import in Ukrainian', () => {
    expect(
      describeTasksImport({
        received: 12,
        added: 5,
        updated: 2,
        unchanged: 3,
        changedInBrevi: 1,
        oldCompletedSkipped: 1,
        assigneeNotFound: 4,
        linkedToCustomer: 6,
        linkedToLead: 2,
        skipped: [],
      }),
    ).toBe(
      'Отримано 12: додано 5, оновлено 2, без змін 3, змінені в Brevi 1, ' +
        "старі виконані пропущено 1, виконавця не знайдено 4, прив'язано до клієнтів 6, до лідів 2.",
    );
  });

  it('lists the first three refused tasks and counts the rest', () => {
    const base = {
      received: 5,
      added: 0,
      updated: 0,
      unchanged: 0,
      changedInBrevi: 0,
      oldCompletedSkipped: 0,
      assigneeNotFound: 0,
      linkedToCustomer: 0,
      linkedToLead: 0,
    };
    expect(
      describeTasksImport({ ...base, skipped: ['#1: a', '#2: b', '#3: c', '#4: d', '#5: e'] }),
    ).toContain(' Не імпортовано 5: #1: a; #2: b; #3: c і ще 2.');
  });
});
