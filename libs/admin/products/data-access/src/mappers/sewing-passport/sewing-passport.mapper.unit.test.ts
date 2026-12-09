import { describe, expect, it } from 'vitest';

import {
  autoLinkSewingPassportsBody,
  mapPassportLinkReport,
  mapSewingPassport,
} from './sewing-passport.mapper';
import {
  parsePassportLinkReport,
  parseSewingPassport,
} from '../../validators/sewing-passport/validate-sewing-passport';

const passport = {
  productId: 7,
  mediaFileId: 77,
  fileName: 'ВЕРДЕ 246-247 — паспорт моделі.pdf',
  publicUrl: 'https://cdn.example.test/library/77.pdf',
  contentUrl: '/api/media/files/77/content',
  pageCount: 12,
  missing: false,
};

const report = {
  files: [
    {
      mediaFileId: 77,
      fileName: 'ВЕРДЕ 246-247 — паспорт моделі.pdf',
      status: 'linked',
      reason: null,
      productId: 7,
      modelCode: 'MOD-025',
      modelName: 'Костюм «Верде»',
    },
    {
      mediaFileId: 78,
      fileName: 'Фартух 999.pdf',
      status: 'notMatched',
      reason: 'articlesNotFound',
      productId: null,
      modelCode: null,
      modelName: null,
    },
    {
      mediaFileId: 79,
      fileName: 'Новий.pdf',
      status: 'notMatched',
      reason: 'somethingNew',
      productId: null,
      modelCode: null,
      modelName: null,
    },
  ],
  linked: 1,
  alreadyLinked: 0,
  notMatched: 2,
};

describe('sewing passport responses (CAT-020)', () => {
  it('maps a passport and a model without one', () => {
    expect(mapSewingPassport(parseSewingPassport(passport))).toEqual(passport);
    expect(
      mapSewingPassport(
        parseSewingPassport({
          productId: 7,
          mediaFileId: null,
          fileName: null,
          publicUrl: null,
          contentUrl: null,
          pageCount: null,
          missing: false,
        }),
      ),
    ).toMatchObject({ mediaFileId: null, fileName: null });
  });

  it('rejects a broken passport', () => {
    expect(() => parseSewingPassport({ ...passport, missing: 'no' })).toThrow();
    expect(() => parseSewingPassport({ ...passport, mediaFileId: 'x' })).toThrow();
  });

  it('maps the link report and keeps an unknown reason as none', () => {
    const mapped = mapPassportLinkReport(parsePassportLinkReport(report));
    expect(mapped).toMatchObject({ linked: 1, alreadyLinked: 0, notMatched: 2 });
    expect(mapped.files[0]).toMatchObject({ status: 'linked', reason: null, modelCode: 'MOD-025' });
    expect(mapped.files[1]).toMatchObject({ status: 'notMatched', reason: 'articlesNotFound' });
    expect(mapped.files[2]).toMatchObject({ status: 'notMatched', reason: null });
  });

  it('rejects a report with an unknown status', () => {
    expect(() =>
      parsePassportLinkReport({ ...report, files: [{ ...report.files[0], status: 'maybe' }] }),
    ).toThrow();
  });

  it('builds the auto-link request without replacing other passports', () => {
    expect(autoLinkSewingPassportsBody([{ id: 77, fileName: 'a 246.pdf' }])).toEqual({
      files: [{ mediaFileId: 77, fileName: 'a 246.pdf' }],
      replaceExisting: false,
    });
  });
});
