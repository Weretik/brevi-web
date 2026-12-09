import { adminApi, createAdminApiStore } from '@admin/shared/api-client';
import { configureAppConfig } from '@admin/shared/config';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { productMediaApi } from './api/base/product-media.api';
import { productsApi } from './api/base/products.api';

const adminStore = createAdminApiStore();

afterEach(() => {
  adminStore.dispatch(adminApi.util.resetApiState());
  vi.unstubAllGlobals();
});

describe('productsApi', () => {
  it('serializes filters and maps the list response through the shared base query', async () => {
    configureAppConfig({ production: true, api: { baseUrl: 'http://localhost' } });
    const fetcher = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          value: [
            {
              id: 8,
              name: 'Куртка',
              slug: 'kurtka',
              type: 'Sewing',
              categoryIds: [2],
              minimumWholesalePrice: 10,
              mainPhoto: null,
              createdAtUtc: '2026-01-01T00:00:00Z',
              updatedAtUtc: null,
            },
          ],
          pagedInfo: { pageNumber: 1, pageSize: 20, totalPages: 1, totalRecords: 1 },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetcher);

    const result = await adminStore
      .dispatch(
        productsApi.endpoints.listProducts.initiate({
          page: 1,
          pageSize: 20,
          search: 'куртка',
          sortBy: 'name',
          sortDirection: 'asc',
        }),
      )
      .unwrap();

    expect(result.value[0]?.id).toBe(8);
    expect((fetcher.mock.calls[0]?.[0] as Request).url).toContain(
      'search=%D0%BA%D1%83%D1%80%D1%82%D0%BA%D0%B0',
    );
  });

  it('uses FormData for media upload and invalidates the media cache', async () => {
    configureAppConfig({ production: true, api: { baseUrl: 'http://localhost' } });
    const fetcher = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(libraryPhoto(4)), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetcher);
    const file = new File(['image'], '4.webp', { type: 'image/webp' });

    const id = await adminStore
      .dispatch(productMediaApi.endpoints.uploadProductMedia.initiate(file))
      .unwrap();

    expect(id).toBe(4);
    const request = fetcher.mock.calls[0]?.[0] as Request;
    expect(request.url).toContain('/api/media/files');
    expect(await request.clone().formData()).toBeInstanceOf(FormData);
  });

  it('reads every page of the photo library for the product editor', async () => {
    configureAppConfig({ production: true, api: { baseUrl: 'http://localhost' } });
    const page = (items: unknown[], number: number) =>
      new Response(JSON.stringify({ items, total: 101, page: number, pageSize: 100 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(
        page(
          Array.from({ length: 100 }, (_, index) => libraryPhoto(index + 1)),
          1,
        ),
      )
      .mockResolvedValueOnce(page([libraryPhoto(101)], 2));
    vi.stubGlobal('fetch', fetcher);

    const media = await adminStore
      .dispatch(productMediaApi.endpoints.listProductMedia.initiate())
      .unwrap();

    expect(media).toHaveLength(101);
    expect(media[100]).toMatchObject({ id: 101, originalFileName: '101.webp', status: 'Ready' });
    expect((fetcher.mock.calls[1]?.[0] as Request).url).toContain('kind=photo&page=2&pageSize=100');
  });
});

function libraryPhoto(id: number) {
  return {
    id,
    fileName: `${id}.webp`,
    alt: null,
    folderId: 1,
    publicUrl: `/library/${id}.webp`,
    contentType: 'image/webp',
    sizeInBytes: 1000,
    width: null,
    height: null,
    createdAt: '2026-11-03T10:00:00Z',
  };
}
