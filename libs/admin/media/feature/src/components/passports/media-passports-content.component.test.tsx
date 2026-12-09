import { PageRightsProvider } from '@admin/shared/ui';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import MediaPassportsPage from '../../pages/media-passports-page';

import type { MediaFile, MediaFileQuery } from '@admin/media/model';
import type { CanDo } from '@admin/shared/ui';

const pdf = (id: number, fileName: string): MediaFile => ({
  id,
  fileName,
  alt: null,
  folderId: 5,
  publicUrl: `https://cdn.test/${id}.pdf`,
  thumbnailUrl: null,
  contentType: 'application/pdf',
  sizeInBytes: 2_400_000,
  width: null,
  height: null,
  createdAt: '2026-12-09T10:00:00Z',
  kind: 'document',
  pageCount: 12,
  contentUrl: `/api/media/files/${id}/content`,
});

const verde = pdf(77, 'ВЕРДЕ 246-247 — паспорт моделі.pdf');
const apron = pdf(78, 'Фартух 999.pdf');

const api = vi.hoisted(() => ({
  queries: [] as unknown[],
  upload: vi.fn(),
  deleteFile: vi.fn(),
  autoLink: vi.fn(),
  attach: vi.fn(),
  content: vi.fn(),
  mutation: (fn: (arg: unknown) => unknown) => () => [
    (arg: unknown) => ({ unwrap: () => fn(arg) }),
    { isLoading: false },
  ],
}));

vi.mock('@admin/media/data-access', () => ({
  useGetMediaFoldersQuery: () => ({ data: [], isLoading: false, refetch: vi.fn() }),
  useSearchMediaFilesQuery: (query: MediaFileQuery) => {
    api.queries.push(query);
    return {
      currentData: { items: [verde], total: 1, page: 1, pageSize: 50 },
      isLoading: false,
      isFetching: false,
      refetch: vi.fn(),
    };
  },
  useGetMediaFileQuery: (_id: number, options: { skip: boolean }) => ({
    currentData: options.skip
      ? undefined
      : {
          file: verde,
          usages: [{ area: 'Паспорти моделей', ownerId: 1, title: 'Костюм «Верде»' }],
        },
    refetch: vi.fn(),
  }),
  useUploadMediaFileMutation: api.mutation(api.upload),
  useUpdateMediaFileMutation: api.mutation(vi.fn()),
  useMoveMediaFilesMutation: api.mutation(vi.fn()),
  useDeleteMediaFileMutation: api.mutation(api.deleteFile),
  useCreateMediaFolderMutation: api.mutation(vi.fn()),
  useUpdateMediaFolderMutation: api.mutation(vi.fn()),
  useDeleteMediaFolderMutation: api.mutation(vi.fn()),
  fetchMediaFileContent: api.content,
}));

vi.mock('@admin/products/data-access', () => ({
  useAutoLinkSewingPassportsMutation: api.mutation(api.autoLink),
  useAttachSewingPassportMutation: api.mutation(api.attach),
  useListProductOverviewQuery: () => ({
    data: {
      items: [
        { id: 1, code: 'MOD-025', name: 'Костюм «Верде»' },
        { id: 2, code: 'MOD-026', name: 'Халат' },
      ],
    },
    isFetching: false,
  }),
}));

function renderPage(can?: CanDo) {
  const page = (
    <MemoryRouter initialEntries={['/media/passports']}>
      <MediaPassportsPage />
    </MemoryRouter>
  );
  return render(can ? <PageRightsProvider can={can}>{page}</PageRightsProvider> : page);
}

function chooseFiles(container: HTMLElement, files: File[]) {
  const input = container.querySelector('input[type="file"]') as HTMLInputElement;
  fireEvent.change(input, { target: { files } });
}

const report = {
  files: [
    {
      mediaFileId: 77,
      fileName: verde.fileName,
      status: 'linked',
      reason: null,
      productId: 1,
      modelCode: 'MOD-025',
      modelName: 'Костюм «Верде»',
    },
    {
      mediaFileId: 78,
      fileName: apron.fileName,
      status: 'notMatched',
      reason: 'articlesNotFound',
      productId: null,
      modelCode: null,
      modelName: null,
    },
  ],
  linked: 1,
  alreadyLinked: 0,
  notMatched: 1,
};

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:passport');
  URL.revokeObjectURL = vi.fn();
  // The side panel may open the PDF viewer in any test; it always needs the file bytes.
  api.content.mockResolvedValue(new Blob(['%PDF-'], { type: 'application/pdf' }));
});

afterEach(() => {
  vi.useRealTimers();
  cleanup();
  api.queries = [];
  for (const fn of [api.upload, api.deleteFile, api.autoLink, api.attach, api.content])
    fn.mockReset();
});

describe('«Паспорти моделей» page (CAT-020)', () => {
  it('lists PDF documents only (SC-01)', () => {
    renderPage();
    expect(screen.getByRole('heading', { name: 'Паспорти моделей' })).toBeVisible();
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
    expect(api.queries.at(-1)).toMatchObject({ kind: 'document', folderId: null, page: 1 });
    expect(screen.getByText(verde.fileName)).toBeInTheDocument();
  });

  it('lets a viewer of passports only open them, not upload or delete (R-15)', async () => {
    renderPage((_action, page) => page !== 'media' && page !== 'products');
    expect(screen.queryByRole('button', { name: 'Завантажити паспорти' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByText(verde.fileName));
    const panel = await screen.findByRole('dialog');
    await waitFor(() => expect(api.content).toHaveBeenCalledWith(verde.id));
    expect(within(panel).queryByRole('button', { name: /Видалити/ })).not.toBeInTheDocument();
  });

  it('opens a PDF with the model that uses it (SC-02)', async () => {
    api.content.mockResolvedValue(new Blob(['%PDF-'], { type: 'application/pdf' }));
    renderPage();
    fireEvent.click(screen.getByText(verde.fileName));
    const panel = await screen.findByRole('dialog');
    expect(within(panel).getByText('Костюм «Верде»')).toBeInTheDocument();
    expect(await within(panel).findByTitle(`PDF: ${verde.fileName}`)).toHaveAttribute(
      'src',
      'blob:passport',
    );
    expect(api.content).toHaveBeenCalledWith(77);
  });

  it('links a library PDF to a model from its row (R-06)', async () => {
    api.attach.mockResolvedValue({});
    renderPage();
    fireEvent.click(
      screen.getByRole('button', { name: `Прив’язати «${verde.fileName}» до моделі` }),
    );
    const panel = await screen.findByRole('dialog', { name: 'Прив’язати до моделі' });
    fireEvent.mouseDown(within(panel).getByRole('combobox', { name: 'Модель' }));
    fireEvent.click(await screen.findByRole('option', { name: 'MOD-026 · Халат' }));
    fireEvent.click(within(panel).getByRole('button', { name: 'Прив’язати' }));
    await waitFor(() => expect(api.attach).toHaveBeenCalledWith({ productId: 2, mediaFileId: 77 }));
  });

  it('uploads PDFs, links them and reports the reasons (SC-03)', async () => {
    api.upload.mockImplementation(({ file }: { file: File }) =>
      Promise.resolve(file.name === verde.fileName ? verde : apron),
    );
    api.autoLink.mockResolvedValue(report);
    const { container } = renderPage();
    const files = [
      new File(['%PDF-'], verde.fileName, { type: 'application/pdf' }),
      new File(['%PDF-'], apron.fileName, { type: 'application/pdf' }),
      new File(['x'], 'фото.jpg', { type: 'image/jpeg' }),
    ];

    chooseFiles(container, files);

    const panel = await screen.findByRole('dialog', { name: 'Результат завантаження' });
    expect(api.upload).toHaveBeenCalledTimes(2);
    expect(api.upload).toHaveBeenCalledWith({ file: files[0], folderId: null });
    expect(api.autoLink).toHaveBeenCalledTimes(1);
    expect(api.autoLink).toHaveBeenCalledWith([
      { id: 77, fileName: verde.fileName },
      { id: 78, fileName: apron.fileName },
    ]);
    expect(within(panel).getByText('Прив’язано')).toBeInTheDocument();
    expect(within(panel).getByText('Артикули не знайдено в жодній моделі')).toBeInTheDocument();
    expect(within(panel).getByText(/фото\.jpg/)).toBeInTheDocument();
    expect(within(panel).getByText('Файл не PDF.')).toBeInTheDocument();
    expect(within(panel).getByText('MOD-025 · Костюм «Верде»')).toBeInTheDocument();
  });

  it('waits for the upload limit and sends the same file again instead of failing it (429)', async () => {
    // The clock also runs on its own, so Testing Library's own short timers still fire.
    vi.useFakeTimers({ toFake: ['setTimeout'], shouldAdvanceTime: true });
    api.upload
      .mockResolvedValueOnce(verde)
      .mockRejectedValueOnce({
        code: 'TooManyRequests',
        status: 429,
        message: 'Забагато запитів поспіль. Зачекайте хвилину й спробуйте ще раз.',
        fieldErrors: {},
        retryAfterSeconds: 20,
      })
      .mockResolvedValueOnce(apron);
    api.autoLink.mockResolvedValue(report);
    const { container } = renderPage();
    const files = [
      new File(['%PDF-'], verde.fileName, { type: 'application/pdf' }),
      new File(['%PDF-'], apron.fileName, { type: 'application/pdf' }),
    ];

    chooseFiles(container, files);

    expect(
      await screen.findByText(
        (_, node) =>
          node?.tagName === 'P' &&
          /^Завантажено 1 з 2, чекаємо ліміт сервера/.test(node.textContent ?? ''),
      ),
    ).toBeVisible();
    expect(api.upload).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(21_000);
    const panel = await screen.findByRole('dialog', { name: 'Результат завантаження' });
    expect(api.upload).toHaveBeenCalledTimes(3);
    expect(api.upload).toHaveBeenLastCalledWith({ file: files[1], folderId: null });
    expect(within(panel).queryByText('Не завантажено')).not.toBeInTheDocument();
    expect(within(panel).getByText('Завантажено паспортів: 2')).toBeInTheDocument();
  });

  it('still fails a file for another error with its reason', async () => {
    api.upload.mockRejectedValueOnce({
      code: 'Validation',
      status: 400,
      message: 'PDF має бути не більше 20 МБ.',
      fieldErrors: {},
    });
    const { container } = renderPage();
    chooseFiles(container, [new File(['%PDF-'], apron.fileName, { type: 'application/pdf' })]);

    const panel = await screen.findByRole('dialog', { name: 'Результат завантаження' });
    expect(api.upload).toHaveBeenCalledTimes(1);
    expect(within(panel).getByText('PDF має бути не більше 20 МБ.')).toBeInTheDocument();
  });

  it('shows a PDF uploaded again under its name as replaced, not as an error (R-14)', async () => {
    api.upload.mockResolvedValue({ ...verde, replaced: true });
    api.autoLink.mockResolvedValue({
      files: [{ ...report.files[0], status: 'alreadyLinked' }],
      linked: 0,
      alreadyLinked: 1,
      notMatched: 0,
    });
    const { container } = renderPage();
    chooseFiles(container, [new File(['%PDF-'], verde.fileName, { type: 'application/pdf' })]);

    const panel = await screen.findByRole('dialog', { name: 'Результат завантаження' });
    expect(api.autoLink).toHaveBeenCalledWith([{ id: 77, fileName: verde.fileName }]);
    expect(within(panel).getByText('Завантажено паспортів: 1, з них замінено: 1')).toBeVisible();
    expect(within(panel).getByRole('heading', { name: 'Замінено' })).toBeVisible();
    expect(within(panel).queryByText('Не завантажено')).not.toBeInTheDocument();
  });

  it('links a not matched file to a chosen model by hand (SC-04)', async () => {
    api.upload.mockResolvedValue(apron);
    api.autoLink.mockResolvedValue({ ...report, files: [report.files[1]], linked: 0 });
    api.attach.mockResolvedValue({});
    const { container } = renderPage();
    chooseFiles(container, [new File(['%PDF-'], apron.fileName, { type: 'application/pdf' })]);
    const panel = await screen.findByRole('dialog', { name: 'Результат завантаження' });

    fireEvent.mouseDown(
      within(panel).getByRole('combobox', { name: `Модель для «${apron.fileName}»` }),
    );
    fireEvent.click(await screen.findByRole('option', { name: 'MOD-026 · Халат' }));
    fireEvent.click(within(panel).getByRole('button', { name: 'Прив’язати' }));

    await waitFor(() => expect(api.attach).toHaveBeenCalledWith({ productId: 2, mediaFileId: 78 }));
    expect(await within(panel).findByText('Прив’язано до MOD-026 · Халат')).toBeInTheDocument();
  });

  it('uploads without linking for a user who may not edit «Товари» (SC-07)', async () => {
    api.upload.mockResolvedValue(apron);
    const { container } = renderPage((action, page) => page !== 'products');
    chooseFiles(container, [new File(['%PDF-'], apron.fileName, { type: 'application/pdf' })]);

    const panel = await screen.findByRole('dialog', { name: 'Результат завантаження' });
    expect(api.autoLink).not.toHaveBeenCalled();
    expect(
      within(panel).getByText(/не прив’язано: немає права змінювати «Товари»/i),
    ).toBeInTheDocument();
    expect(within(panel).queryByRole('button', { name: 'Прив’язати' })).not.toBeInTheDocument();
  });
});
