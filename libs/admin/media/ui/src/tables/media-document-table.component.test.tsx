import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { MediaDocumentTable } from './media-document-table';

import type { MediaFile } from '@admin/media/model';

const pdf: MediaFile = {
  id: 77,
  fileName: 'ВЕРДЕ 246-247.pdf',
  alt: null,
  folderId: 5,
  publicUrl: 'https://cdn.test/77.pdf',
  thumbnailUrl: null,
  contentType: 'application/pdf',
  sizeInBytes: 2_400_000,
  width: null,
  height: null,
  createdAt: '2026-12-09T10:00:00Z',
  kind: 'document',
  pageCount: 12,
  contentUrl: '/api/media/files/77/content',
};

function show(onLink?: (file: MediaFile) => void) {
  const onOpen = vi.fn();
  render(
    <MediaDocumentTable
      files={[pdf]}
      total={1}
      loading={false}
      unavailable={false}
      emptyText="Паспортів ще немає."
      pagination={{ page: 0, pageSize: 50 }}
      onPaginationChange={vi.fn()}
      onOpen={onOpen}
      onLink={onLink}
    />,
  );
  return onOpen;
}

describe('MediaDocumentTable (CAT-020 R-02)', () => {
  it('shows pages and size and opens a row by the eye', () => {
    const onOpen = show();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('2,3 МБ')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: `Переглянути «${pdf.fileName}»` }));
    expect(onOpen).toHaveBeenCalledWith(pdf);
  });

  it('offers the link pencil only with a handler', () => {
    show();
    expect(screen.queryByRole('button', { name: /до моделі/ })).not.toBeInTheDocument();
  });
});
