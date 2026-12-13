import { describe, expect, it } from 'vitest';

import { internalLineErrors } from './internal-line-form';
import { emptyCallsReason, historyProgress, telephonyProblems } from './telephony-problems';

import type { TelephonyStatus } from './telephony-settings';

const ready: TelephonyStatus = {
  apiConfigured: true,
  webhookConfigured: true,
  recentUntil: '2026-12-13T10:00:00Z',
  historyReachedAt: '2026-06-01T10:00:00Z',
  historyComplete: false,
  lastRunAt: '2026-12-13T10:00:00Z',
  lastError: null,
  callCount: 10,
};

describe('telephony problems', () => {
  it('lists nothing when everything works', () => {
    expect(telephonyProblems(ready)).toEqual([]);
  });

  it('names each missing part and the last error with what to do', () => {
    const problems = telephonyProblems({
      ...ready,
      apiConfigured: false,
      webhookConfigured: false,
      lastError: 'Binotel: невірний ключ або секрет API.',
    });
    expect(problems).toHaveLength(3);
    expect(problems[0]).toContain('binotel-key');
    expect(problems[1]).toContain('binotel-webhook-token');
    expect(problems[2]).toContain('невірний ключ');
  });

  it('tells how far the history is loaded until it is complete', () => {
    expect(historyProgress(ready)).toBe(
      'Історію завантажено до 01.06.2026, продовжується щогодини.',
    );
    expect(historyProgress({ ...ready, historyComplete: true })).toBeNull();
  });

  it('explains an empty call list', () => {
    const page = { items: [], page: 1, pageSize: 20, total: 0, connected: true, hasPhones: true };
    expect(emptyCallsReason({ ...page, connected: false })).toContain('не підключено');
    expect(emptyCallsReason({ ...page, hasPhones: false })).toContain('немає телефону');
    expect(emptyCallsReason(page)).toBe('Дзвінків з номерами клієнта немає.');
  });

  it('checks the internal number form', () => {
    expect(internalLineErrors({ number: '90a', staffUserId: 0 })).toEqual({
      number: 'Внутрішній номер — від 1 до 10 цифр.',
      staffUserId: 'Оберіть менеджера.',
    });
    expect(internalLineErrors({ number: ' 901 ', staffUserId: 7 })).toEqual({});
  });
});
