import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CustomerFiles } from './customer-files';

const fixture = vi.hoisted(() => ({
  files: [
    {
      publicId: '44444444-4444-4444-8444-444444444444',
      name: 'договір.pdf',
      contentType: 'application/pdf',
      bytes: 2 * 1024 * 1024,
      uploadedAt: '2026-12-19T08:30:00Z',
      uploadedById: 9,
      uploadedByName: 'Анна Менеджер',
    },
  ],
  upload: vi.fn(),
  remove: vi.fn(),
}));

vi.mock('@admin/counterparties/data-access', () => ({
  useGetCustomerFilesQuery: () => ({
    currentData: fixture.files,
    isFetching: false,
    error: undefined,
  }),
  useUploadCustomerFileMutation: () => [fixture.upload],
  useDeleteCustomerFileMutation: () => [fixture.remove, { isLoading: false }],
  customerFileContentUrl: (customerId: string, fileId: string, download = false) =>
    `/files/${customerId}/${fileId}${download ? '?download=true' : ''}`,
}));

const customer = '11111111-1111-4111-8111-111111111111';
const ok = <T,>(value: T) => ({ unwrap: () => Promise.resolve(value) });

afterEach(cleanup);
beforeEach(() => {
  fixture.upload.mockReset().mockImplementation(() => ok(fixture.files[0]));
  fixture.remove.mockReset().mockImplementation(() => ok(undefined));
});

function file(name: string, size: number): File {
  const value = new File(['x'], name);
  Object.defineProperty(value, 'size', { value: size });
  return value;
}

describe('CustomerFiles (CP-003)', () => {
  it('lists each file with its size, time and who uploaded it, with open and download links', () => {
    render(<CustomerFiles customerPublicId={customer} canEdit />);
    expect(screen.getByRole('link', { name: 'договір.pdf' })).toHaveAttribute(
      'href',
      `/files/${customer}/${fixture.files[0].publicId}`,
    );
    expect(screen.getByText('2 МБ · 19.12.2026, 10:30 · Анна Менеджер')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Завантажити договір.pdf' })).toHaveAttribute(
      'href',
      `/files/${customer}/${fixture.files[0].publicId}?download=true`,
    );
  });

  it('uploads several files one by one and reports the ones refused', async () => {
    render(<CustomerFiles customerPublicId={customer} canEdit />);
    fireEvent.change(screen.getByLabelText('Файли клієнта'), {
      target: { files: [file('а.xlsx', 10), file('порожній.txt', 0), file('б.jpg', 20)] },
    });
    await waitFor(() => expect(fixture.upload).toHaveBeenCalledTimes(2));
    expect(fixture.upload.mock.calls.map(([arg]) => (arg as { file: File }).file.name)).toEqual([
      'а.xlsx',
      'б.jpg',
    ]);
    expect(await screen.findByText('порожній.txt: Файл порожній.')).toBeInTheDocument();
  });

  it('deletes a file after the confirmation', async () => {
    render(<CustomerFiles customerPublicId={customer} canEdit />);
    fireEvent.click(screen.getByRole('button', { name: 'Видалити договір.pdf' }));
    const dialog = screen.getByRole('dialog', { name: 'Видалити файл?' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Видалити' }));
    await waitFor(() =>
      expect(fixture.remove).toHaveBeenCalledWith({
        customerId: customer,
        fileId: fixture.files[0].publicId,
      }),
    );
  });

  it('shows no add or delete without the edit right', () => {
    render(<CustomerFiles customerPublicId={customer} canEdit={false} />);
    expect(screen.queryByText('Додати файли')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Видалити договір.pdf' })).not.toBeInTheDocument();
  });
});
