import { HttpError } from '@admin/shared/api-client';
import { describe, expect, it } from 'vitest';

import { mapTasksImportResult } from './task-import.mapper';
import { toTasksImportError } from '../errors/task-api-error';

describe('KeepinCRM task import', () => {
  it('maps every count of the result', () => {
    const value = {
      received: 9,
      added: 3,
      updated: 2,
      unchanged: 1,
      changedInBrevi: 1,
      oldCompletedSkipped: 2,
      assigneeNotFound: 1,
      linkedToCustomer: 4,
      linkedToLead: 1,
      skipped: [],
    };
    expect(mapTasksImportResult(value)).toEqual(value);
  });

  it.each([409, 503])('shows the server text of a %i as it is', (status) => {
    const detail = 'Імпорт завдань з KeepinCRM уже виконується. Спробуйте за кілька хвилин.';
    expect(toTasksImportError(new HttpError(status, { title: 'x', detail })).message).toBe(detail);
  });

  it('names the missing right on 403', () => {
    expect(toTasksImportError(new HttpError(403, {})).message).toBe(
      'Потрібне право «Завдання менеджерам: Редагувати».',
    );
  });
});
