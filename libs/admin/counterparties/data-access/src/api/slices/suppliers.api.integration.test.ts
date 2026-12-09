import { adminApi, createAdminApiStore } from '@admin/shared/api-client';
import { configureAppConfig } from '@admin/shared/config';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { suppliersApi } from './suppliers.api';

const adminStore = createAdminApiStore();

afterEach(() => {
  adminStore.dispatch(adminApi.util.resetApiState());
  vi.unstubAllGlobals();
});

describe('suppliersApi', () => {
  it('maps supplier DTOs through the canonical base query', async () => {
    configureAppConfig({ production: true, api: { baseUrl: 'http://localhost' } });
    const fetcher = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify([
          {
            email: null,
            purchaseCategories: null,
            tags: null,
            isActive: true,
            keepinCrmId: null,
            keepinSyncedAt: null,
            id: 1,
            name: 'Атлас',
            link: null,
            contactPerson: null,
            phoneNumber: null,
            notes: null,
          },
        ]),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetcher);

    const suppliers = await adminStore
      .dispatch(suppliersApi.endpoints.listSuppliers.initiate())
      .unwrap();

    expect(suppliers).toEqual([
      {
        email: null,
        purchaseCategories: null,
        tags: null,
        isActive: true,
        keepinCrmId: null,
        keepinSyncedAt: null,
        id: 1,
        name: 'Атлас',
        link: null,
        contactPerson: null,
        phoneNumber: null,
        notes: null,
      },
    ]);
    expect((fetcher.mock.calls[0]?.[0] as Request).url).toContain('/api/counterparties/suppliers');
  });

  it('rejects malformed supplier data before it enters the query result', async () => {
    configureAppConfig({ production: true, api: { baseUrl: 'http://localhost' } });
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify([
            {
              email: null,
              purchaseCategories: null,
              tags: null,
              isActive: true,
              keepinCrmId: null,
              keepinSyncedAt: null,
              id: 1,
              name: 'Атлас',
              link: null,
              contactPerson: null,
              phoneNumber: null,
              notes: 123,
            },
          ]),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );
    const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      await expect(
        adminStore.dispatch(suppliersApi.endpoints.listSuppliers.initiate()).unwrap(),
      ).rejects.toMatchObject({ message: 'Некоректний запис постачальника.' });
    } finally {
      errorLog.mockRestore();
    }
  });
});
