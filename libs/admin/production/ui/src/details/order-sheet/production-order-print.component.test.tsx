import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { ProductionOrderPrint } from './production-order-print';

import type { ProductionItem, ProductionOrder } from '@admin/production/model';

afterEach(cleanup);

/** Text split over a bold label and its value, as «Номер завдання: Ц-00071». */
const field = (text: string) => (_: string, node: Element | null) =>
  node?.tagName === 'DIV' && node.textContent === text && node.children.length === 1;

const item = (id: number, extra: Partial<ProductionItem> = {}): ProductionItem =>
  ({
    id,
    position: id,
    modelCode: 'MOD-061',
    modelName: `Штани ${id}`,
    fabricCode: 'FAB-059',
    fabricName: 'Грета',
    quantity: 30,
    dueDate: '2027-01-06',
    mainColor: 'Темно-сірий',
    additionalColors: [],
    sizesText: 'M — 6, L — 10',
    technicalChanges: 'Кишеня без складки',
    comment: null,
    applications: [],
    sewingRate: 94.5,
    description: {
      category: 'Штани',
      season: 'Зима',
      fabricComposition: '100% бавовна',
      fabricDensity: '245',
      compositionConfirmed: false,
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
      ],
    },
    ...extra,
  }) as ProductionItem;

const order = {
  number: 71,
  quoteNumber: '113-10-2026',
  clientName: 'Фортуна',
  managerName: 'Юлія',
  orderDate: '2026-12-09',
  createdAt: '2026-12-08T10:05:00',
  comment: null,
  items: [item(1), item(2)],
  permissions: { seesSewingRate: true },
} as ProductionOrder;

const render_ = (
  mode: 'plain' | 'passport',
  source = () => null as never,
  itemId: number | null = null,
) =>
  render(
    <ProductionOrderPrint
      order={order}
      mode={mode}
      passportPages={source}
      printedAt={new Date(2026, 11, 9, 14, 31)}
      itemId={itemId}
    />,
  );

describe('ProductionOrderPrint', () => {
  it('prints one sheet per item with the form fields', () => {
    render_('plain');
    expect(document.querySelectorAll('.po-sheet')).toHaveLength(2);
    expect(screen.getAllByText('ЗАВДАННЯ НА ВИРОБНИЦТВО')).toHaveLength(2);
    expect(screen.getAllByText(field('Номер завдання: Ц-00071'))).toHaveLength(2);
    expect(screen.getAllByText(field('Відмітка часу: 08.12.2026 10:05'))).toHaveLength(2);
    expect(screen.getAllByText(field('Відповідальний: Юлія'))).toHaveLength(2);
    expect(screen.getAllByText('КП 113-10-2026')).toHaveLength(2);
    expect(screen.getAllByText('Грета · 100% бавовна · 245 г/м²')).toHaveLength(2);
    expect(screen.getAllByText('Логотип:')).toHaveLength(2);
    expect(screen.getAllByText('Не зазначено')).toHaveLength(2);
    expect(screen.getAllByText('Збережена комплектація · MOD-061')).toHaveLength(2);
    expect(screen.getAllByText('Склад збереженого КП не підтверджено.')).toHaveLength(2);
    expect(screen.getAllByText('94,50 грн/шт.')).toHaveLength(2);
  });

  it('writes «Не вказано» for a season and a rate the model card does not have, never a zero', () => {
    const empty = item(1, { sewingRate: null });
    empty.description = { ...empty.description!, season: null };
    render(
      <ProductionOrderPrint
        order={{ ...order, items: [empty] }}
        mode="plain"
        passportPages={() => null as never}
        printedAt={new Date(2026, 11, 9, 14, 31)}
      />,
    );
    expect(screen.getAllByText('Не вказано')).toHaveLength(2);
    expect(screen.queryByText(/0,00 грн/)).toBeNull();
  });

  it('adds the passport pages after the sheet of an item and names a model without one', () => {
    render_('passport', ((x: ProductionItem) =>
      x.id === 1
        ? { name: '911-912', pages: [{ url: 'data:image/png;base64,AA' }] }
        : null) as never);
    expect(screen.getAllByRole('img', { hidden: true })).toHaveLength(1);
    expect(screen.getByText('Паспорт моделі: 911-912 · 1 стор.')).toBeTruthy();
    expect(screen.getByText('Для моделі «Штани 2» (MOD-061) немає паспорта.')).toBeTruthy();
    expect(document.querySelectorAll('.po-sheet')).toHaveLength(2);
  });

  it('leaves the passport out in the plain mode', () => {
    render_('plain', (() => ({ name: 'x', pages: [{ url: 'data:a' }] })) as never);
    expect(screen.queryAllByRole('img', { hidden: true })).toHaveLength(0);
    expect(screen.queryByText(/Паспорт моделі|немає паспорта/)).toBeNull();
  });

  it('prints the main and the additional colours on their own rows', () => {
    render(
      <ProductionOrderPrint
        order={{ ...order, items: [item(1, { additionalColors: ['Чорний', 'Хакі'] })] }}
        mode="plain"
        passportPages={() => null}
        printedAt={new Date(2026, 11, 9, 14, 31)}
      />,
    );
    expect(screen.getByText('Колір додатковий:')).toBeTruthy();
    expect(screen.getByText('Чорний, Хакі')).toBeTruthy();
  });

  it('prints only the chosen model, with its passport after it', () => {
    render_(
      'passport',
      (() => ({ name: '911-912', pages: [{ url: 'data:image/png;base64,AA' }] })) as never,
      2,
    );
    expect(document.querySelectorAll('.po-sheet')).toHaveLength(1);
    expect(screen.getByText('Штани 2')).toBeTruthy();
    expect(screen.getAllByRole('img', { hidden: true })).toHaveLength(1);
  });

  it('prints the exact application and leaves the overdue warning out', () => {
    render(
      <ProductionOrderPrint
        order={{
          ...order,
          items: [
            item(1, {
              dueDate: '2020-01-01',
              applications: [
                {
                  kind: 'Print',
                  place: 'Кишеня',
                  description: 'Шовкографія / ДТФ (Астрая)',
                  color: null,
                  embroideryCalculationId: null,
                  embroideryNumber: null,
                  embroidery: null,
                },
              ],
            }),
          ],
        }}
        mode="plain"
        passportPages={() => null}
        printedAt={new Date(2026, 11, 9, 14, 31)}
      />,
    );
    expect(screen.getByText('Шовкографія / ДТФ (Астрая)')).toBeTruthy();
    expect(screen.getByText('Друк · Кишеня')).toBeTruthy();
    expect(screen.queryByText('Термін виконання минув.')).toBeNull();
  });
});
