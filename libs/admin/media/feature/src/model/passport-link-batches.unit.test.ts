import { describe, expect, it } from 'vitest';

import { mergePassportLinkReports, passportLinkBatches } from './passport-link-batches';

describe('passport link batches (CAT-020 R-05)', () => {
  it('sends at most 200 files per request', () => {
    const files = Array.from({ length: 401 }, (_, index) => ({
      id: index + 1,
      fileName: `${index}.pdf`,
    }));
    expect(passportLinkBatches(files).map((batch) => batch.length)).toEqual([200, 200, 1]);
    expect(passportLinkBatches([])).toEqual([]);
  });

  it('adds the reports of several requests together', () => {
    const file = (id: number) => ({
      mediaFileId: id,
      fileName: `${id}.pdf`,
      status: 'linked' as const,
      reason: null,
      productId: 1,
      modelCode: 'MOD-1',
      modelName: 'Модель',
    });
    expect(
      mergePassportLinkReports([
        { files: [file(1)], linked: 1, alreadyLinked: 0, notMatched: 0 },
        { files: [file(2)], linked: 0, alreadyLinked: 1, notMatched: 2 },
      ]),
    ).toEqual({ files: [file(1), file(2)], linked: 1, alreadyLinked: 1, notMatched: 2 });
  });
});
