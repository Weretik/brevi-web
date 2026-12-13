import { describe, expect, it } from 'vitest';

import { pendingFileError, planUploads } from './order-create-files';

const file = (name: string, size = 10) => new File([new Uint8Array(size)], name);

describe('order create files', () => {
  it('rejects empty and too large files', () => {
    expect(pendingFileError(file('a.pdf', 0))).toBe('Файл «a.pdf» порожній.');
    expect(pendingFileError({ name: 'b.zip', size: 101 * 1024 * 1024 } as File)).toBe(
      'Файл «b.zip» більший за 100 МБ.',
    );
    expect(pendingFileError(file('c.png'))).toBeNull();
  });

  it('plans the files of each added item by its position and the extra files of the order', () => {
    const plan = planUploads(
      [
        {
          include: false,
          optionId: 1,
          sizeFiles: [file('skipped.png')],
          extraFiles: [file('skip.zip')],
        },
        {
          include: true,
          optionId: 2,
          sizeFiles: [file('s1.png'), file('s2.png')],
          extraFiles: [file('ref.psd')],
        },
        { include: true, optionId: 3, sizeFiles: [], extraFiles: [] },
        { include: true, optionId: 4, sizeFiles: [file('s3.png')], extraFiles: [] },
      ],
      [file('doc.pdf')],
    );
    expect(plan.map((x) => [x.kind, x.itemIndex, x.file.name])).toEqual([
      ['Sizes', 0, 's1.png'],
      ['Sizes', 0, 's2.png'],
      ['Sizes', 2, 's3.png'],
      ['Extra', 0, 'ref.psd'],
      ['Extra', null, 'doc.pdf'],
    ]);
    expect(new Set(plan.map((x) => x.key)).size).toBe(5);
  });
});
