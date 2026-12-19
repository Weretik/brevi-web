import { describe, expect, it } from 'vitest';

import {
  formatSheetAmount,
  formatSheetFabric,
  formatSheetQuote,
  formatSheetRate,
  formatSheetTimestamp,
  formatTaskNumber,
} from './sheet-format';
import {
  missingPassportText,
  noPassportPages,
  passportCaption,
  passportName,
} from './sheet-passport';
import { applicationRows, compositionRows, sheetRemarks } from './sheet-rows';

import type { ItemDescription, ProductionItem } from '../entities/orders/production-order';

const item = (extra: Partial<ProductionItem> = {}): ProductionItem =>
  ({
    id: 1,
    fabricCode: 'FAB-059',
    fabricName: 'Грета',
    dueDate: '2027-01-06',
    applications: [],
    description: {
      category: 'Штани',
      season: 'Зима',
      fabricComposition: '100% бавовна',
      fabricDensity: '245',
      compositionConfirmed: true,
      composition: [
        {
          purpose: 'Верх',
          materialCode: 'FAB-059',
          materialName: null,
          color: 'Темно-сірий',
          normPerItem: 1.45,
          plan: 43.5,
          unit: 'Metre',
        },
        {
          purpose: 'Фліс',
          materialCode: null,
          materialName: null,
          color: null,
          normPerItem: null,
          plan: null,
          unit: 'Metre',
        },
      ],
    },
    ...extra,
  }) as ProductionItem;

describe('print sheet formatting', () => {
  it('pads the task number to five digits', () => {
    expect(formatTaskNumber(71)).toBe('Ц-00071');
    expect(formatTaskNumber(123456)).toBe('Ц-123456');
  });

  it('formats the time stamp as дд.мм.рррр гг:хх', () => {
    expect(formatSheetTimestamp(new Date(2026, 11, 9, 4, 5))).toBe('09.12.2026 04:05');
  });

  it('prints the quote number once with the КП prefix', () => {
    expect(formatSheetQuote('113-10-2026')).toBe('КП 113-10-2026');
    expect(formatSheetQuote('КП-7')).toBe('КП 7');
    expect(formatSheetQuote(null)).toBe('');
  });

  it('formats amounts and the rate, with a dash when unknown', () => {
    expect(formatSheetAmount(1.45, 'Metre')).toBe('1,45 м');
    expect(formatSheetAmount(null, 'Metre')).toBe('—');
    expect(formatSheetRate(null)).toBe('Не вказано');
    expect(formatSheetRate(94.5, false)).toBe('—');
    expect(formatSheetRate(94.5)).toBe('94,50 грн/шт.');
  });

  it('joins fabric name, composition and density on one line, leaving out what is missing', () => {
    expect(formatSheetFabric(item())).toBe('Грета · 100% бавовна · 245 г/м²');
    const bare = item();
    bare.description = {
      ...(bare.description as ItemDescription),
      fabricComposition: null,
      fabricDensity: null,
    };
    expect(formatSheetFabric(bare)).toBe('Грета');
  });
});

describe('print sheet rows', () => {
  it('builds one row per colour and layer with the unit', () => {
    const rows = compositionRows(item());
    expect(rows[0]).toEqual({
      purpose: 'Верх',
      material: 'FAB-059\nТемно-сірий',
      norm: '1,45 м на виріб',
      plan: '43,5 м',
    });
    expect(rows[1]).toEqual({ purpose: 'Фліс', material: '—', norm: '—', plan: '—' });
  });

  it('remarks only an unconfirmed composition; a past due date is not printed', () => {
    expect(sheetRemarks(item({ dueDate: '2020-01-01' }))).toEqual([]);
    const unconfirmed = item();
    unconfirmed.description = {
      ...(unconfirmed.description as ItemDescription),
      compositionConfirmed: false,
    };
    expect(sheetRemarks(unconfirmed)).toEqual(['Склад збереженого КП не підтверджено.']);
  });

  it('gives one «Не зазначено» row when there is no application', () => {
    expect(applicationRows(item())).toEqual([{ logo: '', kind: 'Не зазначено' }]);
  });

  it('lists each application exactly as saved: the logo and «kind · place · colour»', () => {
    const rows = applicationRows(
      item({
        applications: [
          {
            kind: 'Embroidery',
            place: 'Кишеня',
            description: 'Фортуна',
            color: null,
            embroideryCalculationId: 1,
            embroideryNumber: 'ВШ-0042',
            embroidery: null,
          },
          {
            kind: 'Print',
            place: 'Спина',
            description: 'Шовкографія / ДТФ (Астрая)',
            color: 'Білий',
            embroideryCalculationId: null,
            embroideryNumber: null,
            embroidery: null,
          },
        ],
      }),
    );
    expect(rows).toEqual([
      { logo: 'ВШ-0042 — Фортуна', kind: 'Вишивка · Кишеня' },
      { logo: 'Шовкографія / ДТФ (Астрая)', kind: 'Друк · Спина · Білий' },
    ]);
  });
});

describe('passport source', () => {
  it('gives the plain print no passport', () => {
    expect(noPassportPages(item())).toBeNull();
  });

  it('names the passport as on the workshop sample', () => {
    const name = passportName('ВЕРДЕ 911-912 — паспорт моделі.pdf');
    expect(name).toBe('ВЕРДЕ 911-912');
    expect(passportCaption({ name, pages: [{ url: 'data:a' }] })).toBe(
      'Паспорт моделі: ВЕРДЕ 911-912 · 1 стор.',
    );
    expect(passportName('911-912.PDF')).toBe('911-912');
  });

  it('names the model that has no passport', () => {
    expect(missingPassportText({ modelName: 'Куртка', modelCode: 'MOD-1' })).toBe(
      'Для моделі «Куртка» (MOD-1) немає паспорта.',
    );
  });
});
