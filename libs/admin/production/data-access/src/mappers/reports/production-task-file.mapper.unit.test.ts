import { describe, expect, it } from 'vitest';

import { mapProductionTaskFilePage } from './production-task-file.mapper';

const row = {
  id: 7,
  orderId: 3,
  orderNumber: 12,
  itemId: 5,
  itemPosition: 1,
  itemName: 'Куртка утеплена',
  kind: 'Sizes',
  name: 'Розміри.pdf',
  contentType: 'application/pdf',
  bytes: 2048,
  url: 'https://cdn.test/a.pdf',
  isImage: false,
  isViewable: true,
  isOldLink: false,
  createdByName: 'Олена',
  createdAt: '2026-12-09T10:00:00Z',
};

describe('mapProductionTaskFilePage', () => {
  it('reads a page of task files with the task and the item', () => {
    const page = mapProductionTaskFilePage({ page: 1, pageSize: 50, total: 1, items: [row] });
    expect(page.total).toBe(1);
    expect(page.items[0]).toMatchObject({
      orderNumber: 12,
      itemName: 'Куртка утеплена',
      kind: 'Sizes',
    });
  });

  it('keeps a file of the whole task without an item', () => {
    const page = mapProductionTaskFilePage({
      page: 1,
      pageSize: 50,
      total: 1,
      items: [{ ...row, itemId: null, itemPosition: null, itemName: null }],
    });
    expect(page.items[0]).toMatchObject({ itemId: null, itemPosition: null, itemName: null });
  });

  it('refuses an unknown block of the task', () => {
    expect(() =>
      mapProductionTaskFilePage({
        page: 1,
        pageSize: 50,
        total: 1,
        items: [{ ...row, kind: 'Video' }],
      }),
    ).toThrow();
  });
});
