import { describe, expect, it } from 'vitest';

import { mapCustomerCalls, mapInternalLines, mapTelephonyStatus } from './telephony-response';

describe('telephony response', () => {
  it('maps a calls page and keeps unknown outcomes safe', () => {
    const page = mapCustomerCalls({
      items: [
        {
          id: 'c1',
          startedAt: '2026-12-13T10:00:00Z',
          direction: 'outgoing',
          missed: false,
          outcome: 'strange',
          externalNumber: '0504698675',
          internalNumber: null,
          managerName: 'Олена',
          waitSeconds: 3,
          talkSeconds: 0,
          hasRecording: false,
        },
      ],
      page: 1,
      pageSize: 20,
      total: 1,
      connected: true,
      hasPhones: true,
    });
    expect(page.items[0]).toMatchObject({
      direction: 'outgoing',
      outcome: 'other',
      managerName: 'Олена',
    });
    expect(page.connected).toBe(true);
  });

  it('maps the status with absent times as null', () => {
    const status = mapTelephonyStatus({
      apiConfigured: false,
      webhookConfigured: true,
      recentUntil: null,
      historyReachedAt: null,
      historyComplete: false,
      lastRunAt: null,
      lastError: null,
      callCount: 0,
    });
    expect(status).toMatchObject({ apiConfigured: false, recentUntil: null, lastError: null });
  });

  it('maps lines and unassigned numbers', () => {
    const lines = mapInternalLines({
      lines: [
        {
          id: 'l1',
          number: '901',
          staffUserId: 7,
          staffName: 'Олена',
          callCount: 2,
          binotelName: null,
        },
      ],
      unassigned: [{ number: '903', callCount: 5, binotelName: 'Ігор' }],
    });
    expect(lines.lines[0]?.number).toBe('901');
    expect(lines.unassigned[0]).toEqual({ number: '903', callCount: 5, binotelName: 'Ігор' });
  });
});
