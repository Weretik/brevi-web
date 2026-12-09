import { describe, expect, it } from 'vitest';

import { passportLinkReasonText } from './passport-link-report';

describe('passport link reasons (CAT-020 R-05)', () => {
  it('says each reason in plain Ukrainian', () => {
    expect(passportLinkReasonText('noArticleNumbers')).toBe('У назві немає артикулів');
    expect(passportLinkReasonText('articlesNotFound')).toBe('Артикули не знайдено в жодній моделі');
    expect(passportLinkReasonText('articlesOfDifferentModels')).toBe('Артикули з різних моделей');
    expect(passportLinkReasonText('modelHasOtherPassport')).toBe('У моделі вже є інший паспорт');
    expect(passportLinkReasonText('notADocument')).toBe('Файл не PDF');
    expect(passportLinkReasonText('fileNotFound')).toBe('Файл не знайдено');
  });

  it('has a general text for an unknown reason', () => {
    expect(passportLinkReasonText(null)).toBe('Не вдалося прив’язати');
  });
});
