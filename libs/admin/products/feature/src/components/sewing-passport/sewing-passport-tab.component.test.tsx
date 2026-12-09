import { PageRightsProvider } from '@admin/shared/ui';
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SewingPassportTab } from './sewing-passport-tab';
import { render } from '../../test-utils';

import type { SewingPassport } from '@admin/products/model';
import type { CanDo } from '@admin/shared/ui';

const none: SewingPassport = {
  productId: 7,
  mediaFileId: null,
  fileName: null,
  publicUrl: null,
  contentUrl: null,
  pageCount: null,
  missing: false,
};

const attached: SewingPassport = {
  productId: 7,
  mediaFileId: 77,
  fileName: 'ВЕРДЕ 246-247 — паспорт моделі.pdf',
  publicUrl: 'https://cdn.test/77.pdf',
  contentUrl: '/api/media/files/77/content',
  pageCount: 12,
  missing: false,
};

const mocks = vi.hoisted(() => ({
  passport: null as unknown,
  upload: vi.fn(),
  attach: vi.fn(),
  remove: vi.fn(),
  content: vi.fn(),
  mutation: (fn: (arg: unknown) => unknown) => () => [
    (arg: unknown) => ({ unwrap: () => fn(arg) }),
    { isLoading: false },
  ],
}));

vi.mock('@admin/products/data-access', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@admin/products/data-access')>()),
  useGetSewingPassportQuery: () => ({
    data: mocks.passport,
    isLoading: false,
    error: undefined,
    refetch: vi.fn(),
  }),
  useAttachSewingPassportMutation: mocks.mutation(mocks.attach),
  useRemoveSewingPassportMutation: mocks.mutation(mocks.remove),
}));

vi.mock('@admin/media/data-access', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@admin/media/data-access')>()),
  useUploadMediaFileMutation: mocks.mutation(mocks.upload),
  fetchMediaFileContent: mocks.content,
}));

function show(can?: CanDo) {
  const tab = (
    <MemoryRouter>
      <SewingPassportTab productId={7} />
    </MemoryRouter>
  );
  return render(can ? <PageRightsProvider can={can}>{tab}</PageRightsProvider> : tab);
}

const pdfFile = () => new File(['%PDF-'], 'Верде.pdf', { type: 'application/pdf' });

function chooseFile(container: HTMLElement, file: File) {
  const input = container.querySelector('input[type="file"]') as HTMLInputElement;
  fireEvent.change(input, { target: { files: [file] } });
}

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:passport');
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  cleanup();
  for (const fn of [mocks.upload, mocks.attach, mocks.remove, mocks.content]) fn.mockReset();
});

describe('SewingPassportTab (CAT-020 R-07)', () => {
  it('uploads a PDF and attaches it to a model without a passport (SC-05)', async () => {
    mocks.passport = none;
    mocks.upload.mockResolvedValue({ id: 90 });
    mocks.attach.mockResolvedValue(attached);
    const { container } = show();
    expect(screen.getByText('Паспорта ще немає.')).toBeInTheDocument();

    const file = pdfFile();
    chooseFile(container, file);

    await waitFor(() =>
      expect(mocks.attach).toHaveBeenCalledWith({ productId: 7, mediaFileId: 90 }),
    );
    expect(mocks.upload).toHaveBeenCalledWith({ file, folderId: null });
  });

  it('refuses a file that is not a PDF', async () => {
    mocks.passport = none;
    const { container } = show();
    chooseFile(container, new File(['x'], 'a.jpg', { type: 'image/jpeg' }));
    expect(await screen.findByText('Файл не PDF.')).toBeInTheDocument();
    expect(mocks.upload).not.toHaveBeenCalled();
  });

  it('shows the passport, opens it and removes the link after a confirmation', async () => {
    mocks.passport = attached;
    mocks.content.mockResolvedValue(new Blob(['%PDF-']));
    mocks.remove.mockResolvedValue(none);
    show();

    expect(screen.getByText(attached.fileName as string)).toBeInTheDocument();
    expect(screen.getByText('Сторінок: 12')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Переглянути' }));
    expect(await screen.findByTitle(`PDF: ${attached.fileName}`)).toHaveAttribute(
      'src',
      'blob:passport',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Видалити' }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Видалити' }));
    await waitFor(() => expect(mocks.remove).toHaveBeenCalledTimes(1));
    expect(mocks.remove).toHaveBeenCalledWith(7);
  });

  it('warns when the library file is gone', () => {
    mocks.passport = { ...attached, missing: true, fileName: null, pageCount: null };
    show();
    expect(screen.getByText(/Файл паспорта зник з бібліотеки/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Переглянути' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Замінити файл/ })).toBeInTheDocument();
  });

  it('hides changes from a user who may only view «Товари» (SC-07)', () => {
    mocks.passport = attached;
    show(() => false);
    expect(screen.getByRole('button', { name: 'Переглянути' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Замінити файл/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Видалити' })).not.toBeInTheDocument();
  });
});
