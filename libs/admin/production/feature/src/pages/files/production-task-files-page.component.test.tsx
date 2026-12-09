import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import ProductionTaskFilesPage from './production-task-files-page';

import type { ProductionTaskFile } from '@admin/production/model';

const file = (
  id: number,
  name: string,
  extra: Partial<ProductionTaskFile> = {},
): ProductionTaskFile => ({
  id,
  orderId: 3,
  orderNumber: 12,
  itemId: 5,
  itemPosition: 1,
  itemName: 'Куртка утеплена',
  kind: 'Sizes',
  name,
  contentType: 'application/pdf',
  bytes: 2048,
  url: `https://cdn.test/${id}`,
  isImage: false,
  isViewable: true,
  isOldLink: false,
  createdByName: 'Олена',
  createdAt: '2026-12-09T10:00:00Z',
  ...extra,
});

const sizes = file(7, 'Розміри.pdf');
const table = file(8, 'Розміри.xlsx', {
  contentType: 'application/vnd.ms-excel',
  isViewable: false,
  itemId: null,
  itemPosition: null,
  itemName: null,
  kind: 'Extra',
});

const api = vi.hoisted(() => ({ queries: [] as unknown[], content: vi.fn() }));

vi.mock('@admin/production/data-access', () => ({
  useGetProductionTaskFilesQuery: (query: unknown) => {
    api.queries.push(query);
    return {
      data: { page: 1, pageSize: 50, total: 2, items: [sizes, table] },
      isLoading: false,
      isFetching: false,
      refetch: vi.fn(),
    };
  },
  fetchProductionTaskFileContent: api.content,
}));

function Location() {
  return <span data-testid="location">{useLocation().pathname}</span>;
}

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/media/production-files']}>
      <Routes>
        <Route path="/media/production-files" element={<ProductionTaskFilesPage />} />
        <Route path="*" element={<Location />} />
      </Routes>
    </MemoryRouter>,
  );

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:file');
  URL.revokeObjectURL = vi.fn();
  // Opening a file may start the viewer; it always needs the bytes.
  api.content.mockResolvedValue(new Blob(['%PDF-'], { type: 'application/pdf' }));
});

afterEach(() => {
  cleanup();
  api.queries = [];
  api.content.mockReset();
});

describe('«Файли виробничих завдань» (CAT-020)', () => {
  it('lists every task file with its task, item and kind', () => {
    renderPage();
    expect(screen.getByRole('heading', { name: 'Файли виробничих завдань' })).toBeVisible();
    const grid = screen.getByRole('grid', { name: 'Файли виробничих завдань' });
    expect(within(grid).getByText('Розміри.pdf')).toBeInTheDocument();
    expect(within(grid).getAllByRole('button', { name: 'Ц-00012' })).toHaveLength(2);
    expect(within(grid).getByText('1. Куртка утеплена')).toBeInTheDocument();
    expect(within(grid).getByText('Усе завдання')).toBeInTheDocument();
    expect(api.queries.at(-1)).toMatchObject({ search: '', type: null, page: 1, pageSize: 50 });
  });

  it('filters documents and searches by task number on the server', async () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'Документи' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Пошук файлів' }), {
      target: { value: 'Ц-00012' },
    });
    await waitFor(() =>
      expect(api.queries.at(-1)).toMatchObject({ search: 'Ц-00012', type: 'document', page: 1 }),
    );
  });

  it('opens a PDF in the viewer through the API and leads to its task', async () => {
    renderPage();
    fireEvent.click(screen.getByText('Розміри.pdf'));
    const panel = await screen.findByRole('dialog');
    await waitFor(() => expect(api.content).toHaveBeenCalledWith(7));
    expect(await within(panel).findByTitle('PDF: Розміри.pdf')).toBeInTheDocument();
    fireEvent.click(within(panel).getByRole('link', { name: 'Відкрити завдання Ц-00012' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/production/orders/3');
  });

  it('offers a spreadsheet by its link without reading it', async () => {
    renderPage();
    fireEvent.click(screen.getByText('Розміри.xlsx'));
    const panel = await screen.findByRole('dialog');
    expect(within(panel).getByRole('link', { name: 'Відкрити або завантажити' })).toHaveAttribute(
      'href',
      table.url,
    );
    expect(api.content).not.toHaveBeenCalled();
  });

  it('opens the task from the number in the list', () => {
    renderPage();
    fireEvent.click(screen.getAllByRole('button', { name: 'Ц-00012' })[0]);
    expect(screen.getByTestId('location')).toHaveTextContent('/production/orders/3');
  });
});
