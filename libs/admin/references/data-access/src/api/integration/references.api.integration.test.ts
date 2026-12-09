import { adminApi, createAdminApiStore } from '@admin/shared/api-client';
import { configureAppConfig } from '@admin/shared/config';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { fabricsApi } from '../fabrics/fabrics.api';

const adminStore = createAdminApiStore();

afterEach(() => {
  adminStore.dispatch(adminApi.util.resetApiState());
  vi.unstubAllGlobals();
});

describe('referencesApi', () => {
  it('normalizes backend validation errors for editor field errors', async () => {
    configureAppConfig({ production: true, api: { baseUrl: 'http://localhost' } });
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify([{ identifier: 'Request.Name', errorMessage: 'Обов’язково' }]),
          {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
          },
        ),
      ),
    );

    await expect(
      adminStore
        .dispatch(
          fabricsApi.endpoints.createFabric.initiate({
            id: 2,
            name: '',
            providerName: '',
            price: 1,
            isActive: true,
          }),
        )
        .unwrap(),
    ).rejects.toMatchObject({ status: 400, fieldErrors: { name: 'Обов’язково' } });
  });
});
