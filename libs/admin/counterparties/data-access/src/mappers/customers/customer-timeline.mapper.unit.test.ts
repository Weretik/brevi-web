import { describe, expect, it } from 'vitest';

import { mapCustomerHistoryPage, mapCustomerNotes } from './customer-timeline.mapper';

describe('customer timeline mappers', () => {
  it('maps a history page with the author and the changed fields', () => {
    const page = mapCustomerHistoryPage({
      items: [
        {
          occurredAt: '2026-12-13T10:00:00+00:00',
          authorUserId: null,
          authorName: 'KeepinCRM',
          action: 'ContactChanged',
          subject: 'Олена',
          changes: [{ field: 'Телефони', from: '0671234567', to: null }],
        },
      ],
      total: 1,
      page: 1,
      pageSize: 20,
    });
    expect(page.items[0]).toMatchObject({
      authorUserId: null,
      authorName: 'KeepinCRM',
      action: 'ContactChanged',
      changes: [{ field: 'Телефони', from: '0671234567', to: null }],
    });
    expect(() =>
      mapCustomerHistoryPage({ ...page, items: [{ ...page.items[0], action: 'Hacked' }] }),
    ).toThrow();
  });

  it('maps notes from KeepinCRM and rejects a note without text', () => {
    const note = {
      publicId: '33333333-3333-4333-8333-333333333333',
      text: 'Постійний клієнт',
      source: 'keepincrm',
      writtenAt: null,
      authorName: 'Аня',
      editedAt: '2026-12-19T10:00:00Z',
      editedByName: 'Юлія',
    };
    expect(mapCustomerNotes([note])).toEqual([note]);
    expect(() => mapCustomerNotes([{ ...note, text: null }])).toThrow();
  });
});
