import { describe, expect, it } from 'vitest';

import { mapMediaFileDetail, mapMediaFilePage, mapUploadedMediaFile } from './media-file.mapper';
import { mapMediaFolders } from './media-folder.mapper';
import { mediaFileQueryParams } from '../api/media-files.api';

const file = {
  id: 41,
  fileName: 'Сумка червона.jpg',
  alt: null,
  folderId: 1,
  publicUrl: 'https://brevi-media.cdn.express/library/original/a.jpg',
  thumbnailUrl: 'https://brevi-media.cdn.express/library/thumbs/a.webp',
  contentType: 'image/jpeg',
  sizeInBytes: 2048,
  width: null,
  height: null,
  createdAt: '2026-11-03T10:00:00+00:00',
  kind: 'photo',
  pageCount: null,
  contentUrl: null,
};

const passport = {
  ...file,
  id: 77,
  fileName: 'ВЕРДЕ 246-247 — паспорт моделі.pdf',
  thumbnailUrl: null,
  contentType: 'application/pdf',
  kind: 'document',
  pageCount: 12,
  contentUrl: '/api/media/files/77/content',
};

describe('media mappers', () => {
  it('maps a page of photos and a photo with its usages', () => {
    expect(mapMediaFilePage({ items: [file], total: 1, page: 1, pageSize: 48 }).items[0]).toEqual(
      file,
    );
    expect(
      mapMediaFileDetail({
        file,
        usages: [{ area: 'Товари', ownerId: 7, title: 'Сумка' }],
      }).usages,
    ).toEqual([{ area: 'Товари', ownerId: 7, title: 'Сумка' }]);
  });

  it('maps a PDF document with its page count and content address (CAT-020)', () => {
    expect(
      mapMediaFilePage({ items: [passport], total: 1, page: 1, pageSize: 50 }).items[0],
    ).toEqual(passport);
  });

  it('reads an unknown or missing kind as a photo', () => {
    const old: Record<string, unknown> = { ...file };
    delete old['kind'];
    delete old['pageCount'];
    delete old['contentUrl'];
    expect(mapMediaFilePage({ items: [old], total: 1, page: 1, pageSize: 48 }).items[0]).toEqual(
      file,
    );
  });

  it('accepts an old response without a preview', () => {
    const old: Record<string, unknown> = { ...file };
    delete old['thumbnailUrl'];
    expect(mapMediaFilePage({ items: [old], total: 1, page: 1, pageSize: 48 }).items[0]).toEqual({
      ...file,
      thumbnailUrl: null,
    });
  });

  it('reads whether an upload replaced a document of the same name (CAT-020 R-14)', () => {
    expect(mapUploadedMediaFile({ ...passport, replaced: true })).toEqual({
      ...passport,
      replaced: true,
    });
    expect(mapUploadedMediaFile(passport).replaced).toBe(false);
  });

  it('rejects a broken response', () => {
    expect(() => mapMediaFilePage({ items: [{ ...file, publicUrl: '' }], total: 1 })).toThrow(
      'Некоректна відповідь медіатеки',
    );
    expect(() => mapMediaFolders([{ id: 0, name: 'A', parentId: null, fileCount: 0 }])).toThrow();
  });

  it('sends the folder filter only with a folder', () => {
    expect(
      mediaFileQueryParams({
        folderId: null,
        includeSubfolders: true,
        search: '  сумка ',
        page: 2,
        pageSize: 48,
        kind: 'photo',
      }),
    ).toEqual({ kind: 'photo', search: 'сумка', page: 2, pageSize: 48 });
    expect(
      mediaFileQueryParams({
        folderId: 3,
        includeSubfolders: false,
        search: '',
        page: 1,
        pageSize: 48,
        kind: 'document',
      }),
    ).toEqual({ kind: 'document', folderId: 3, includeSubfolders: false, page: 1, pageSize: 48 });
  });
});
