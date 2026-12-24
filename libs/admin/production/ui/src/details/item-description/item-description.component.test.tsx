import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { ItemCompositionTable } from './item-composition-table';
import { ProductionItemDescription } from './production-item-description';
import { ItemFabricCell } from '../../components/order-items/item-fabric-cell';

import type { ProductionItem, ProductionOrder } from '@admin/production/model';

afterEach(cleanup);

const row = {
  purpose: 'Верх',
  materialCode: 'T-1',
  materialName: 'Софтшелл',
  color: 'сірий',
  normPerItem: 2.4,
  plan: 12,
  unit: 'Metre' as const,
};

const item = {
  id: 3,
  position: 1,
  modelCode: 'MOD-1',
  modelName: 'Куртка',
  fabricCode: 'T-1',
  fabricName: 'Софтшелл',
  quantity: 5,
  dueDate: '2026-11-20',
  mainColor: 'сірий',
  additionalColors: ['зелений'],
  sizesText: 'M — 3, L — 2',
  technicalChanges: 'Подовжити рукав',
  comment: 'Пакувати окремо',
  applications: [{ kind: 'Print', place: 'Спина', description: 'Логотип', color: null }],
  plannedFabricMeters: 18,
  sewingRate: 120,
  reportUnitPrice: 800,
  stages: [],
  currentStage: 'New',
  shippedQuantity: 0,
  shipments: [],
  description: {
    category: 'Куртки',
    season: 'Зима',
    fabricComposition: '100% поліестер',
    fabricDensity: '240 г/м²',
    compositionConfirmed: true,
    composition: [
      row,
      { ...row, purpose: 'Фурнітура', color: null, unit: 'шт.', plan: 5, normPerItem: 1 },
    ],
  },
} as unknown as ProductionItem;

const order = (seesSewingRate: boolean) =>
  ({
    clientName: 'Школа 5',
    permissions: { seesSewingRate, canCopy: false },
  }) as unknown as ProductionOrder;

describe('ItemCompositionTable', () => {
  it('lists purpose, material, norm and plan, and warns when not confirmed', () => {
    render(<ItemCompositionTable rows={[row]} confirmed={false} />);
    const table = screen.getByRole('table', { name: 'Збережена комплектація' });
    expect(within(table).getByText('Верх')).toBeTruthy();
    expect(within(table).getByText('T-1 · Софтшелл — сірий')).toBeTruthy();
    expect(screen.getByText('Склад збереженого КП не підтверджено')).toBeTruthy();
  });

  it('shows no warning for a confirmed composition and a note for an empty one', () => {
    const { rerender } = render(<ItemCompositionTable rows={[row]} confirmed />);
    expect(screen.queryByText('Склад збереженого КП не підтверджено')).toBeNull();
    rerender(<ItemCompositionTable rows={[]} confirmed />);
    expect(screen.getByText('Комплектацію не збережено.')).toBeTruthy();
  });
});

describe('ProductionItemDescription', () => {
  it('lays out the task like the print form with sizes files and notes', () => {
    render(
      <ProductionItemDescription
        order={order(true)}
        item={item}
        files={[
          {
            id: 1,
            itemId: 3,
            kind: 'Sizes',
            name: 'Розміри.pdf',
            contentType: 'application/pdf',
            bytes: 10,
            url: 'https://cdn.test/s',
            isOldLink: false,
            createdByName: 'Олена',
            createdAt: '2026-11-04T10:00:00Z',
          },
        ]}
      />,
    );
    const head = screen.getByLabelText('Завдання на виробництво');
    expect(within(head).getByText('Школа 5')).toBeTruthy();
    expect(within(head).getByText('Куртки')).toBeTruthy();
    expect(within(head).getByText('Зима')).toBeTruthy();
    expect(within(head).getByText('сірий + зелений')).toBeTruthy();
    expect(within(head).getByText('Розцінка пошиття')).toBeTruthy();
    expect(screen.getByText(/Разом 18 м/)).toBeTruthy();
    expect(screen.getByText('M — 3, L — 2')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Розміри.pdf' })).toBeTruthy();
    expect(screen.getByText('Подовжити рукав')).toBeTruthy();
    expect(screen.getByText('Пакувати окремо')).toBeTruthy();
    expect(screen.getByText('Друк, Спина, Логотип')).toBeTruthy();
  });

  it('hides the rate from someone who may not see it', () => {
    render(<ProductionItemDescription order={order(false)} item={item} files={[]} />);
    expect(screen.queryByText('Розцінка пошиття')).toBeNull();
  });

  it('works for an old item without a description', () => {
    render(
      <ProductionItemDescription
        order={order(false)}
        item={{ ...item, description: null }}
        files={[]}
      />,
    );
    expect(screen.queryByRole('table', { name: 'Збережена комплектація' })).toBeNull();
    expect(screen.getByText('MOD-1 · Куртка')).toBeTruthy();
  });
});

describe('ItemFabricCell', () => {
  const layerLabels = { Upper: 'Верх', Lining: 'Підкладка' };
  const upper = { layer: 'Upper', plan: 25, fact: 24.69, overuse: 0 };

  it('is red with the overrun of the planned fabric only and names other fabrics apart', () => {
    const { rerender } = render(
      <ItemFabricCell summary={{ layers: [upper], unplanned: 51.2 }} layerLabels={layerLabels} />,
    );
    expect(screen.getByText('25 м / 24,69 м')).toBeTruthy();
    expect(screen.getByText('ще 51,2 м не за планом')).toBeTruthy();
    expect(screen.queryByText(/перевитрата/)).toBeNull();
    rerender(
      <ItemFabricCell
        summary={{ layers: [{ ...upper, fact: null }], unplanned: 0 }}
        layerLabels={layerLabels}
      />,
    );
    expect(screen.getByText('25 м / —')).toBeTruthy();
  });

  it('gives each layer its own line', () => {
    const lining = { layer: 'Lining', plan: 8, fact: 10, overuse: 2 };
    render(
      <ItemFabricCell
        summary={{ layers: [upper, lining], unplanned: 0 }}
        layerLabels={layerLabels}
      />,
    );
    expect(screen.getByText('Верх: 25 м / 24,69 м')).toBeTruthy();
    expect(screen.getByText('Підкладка: 8 м / 10 м')).toBeTruthy();
    expect(screen.getByText('перевитрата 2 м')).toBeTruthy();
  });
});
