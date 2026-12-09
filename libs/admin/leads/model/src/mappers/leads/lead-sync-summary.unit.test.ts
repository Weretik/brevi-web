import { describe, expect, it } from 'vitest';

import { leadSyncSummary } from './lead-sync-summary';

const sheet = {
  rows: 120,
  added: 3,
  updated: 10,
  gone: 0,
  skipped: 1,
  duplicates: 0,
  warning: null,
  keepin: null,
};

describe('leadSyncSummary', () => {
  it('describes the sheet alone when KeepinCRM is not set up', () => {
    expect(leadSyncSummary(sheet)).toBe(
      'Таблицю прочитано: рядків 120, нових 3, оновлено 10, пропущено 1.',
    );
  });

  it('adds what KeepinCRM gave', () => {
    const keepin = {
      received: 8,
      added: 2,
      linked: 1,
      updated: 0,
      skipped: 5,
      warning: null,
      error: null,
    };
    expect(leadSyncSummary({ ...sheet, keepin })).toBe(
      'Таблицю прочитано: рядків 120, нових 3, оновлено 10, пропущено 1. ' +
        'KeepinCRM: отримано 8, нових 2, пов’язано з таблицею 1, пропущено 5.',
    );
  });

  it('says why KeepinCRM was not read', () => {
    const keepin = {
      received: 0,
      added: 0,
      linked: 0,
      updated: 0,
      skipped: 0,
      warning: null,
      error: 'немає ключа',
    };
    expect(leadSyncSummary({ ...sheet, keepin })).toMatch(/KeepinCRM не прочитано: немає ключа$/);
  });
});
