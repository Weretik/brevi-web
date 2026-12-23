import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ItemIssueDrawer } from './item-issue-drawer';

import type { FabricStockFabric, ItemFabric } from '@admin/warehouse/model';

const api = vi.hoisted(() => ({ issue: vi.fn() }));

vi.mock('@admin/warehouse/data-access', () => ({
  useIssueFabricToItemMutation: () => [
    (arg: unknown) => ({ unwrap: () => Promise.resolve(api.issue(arg)) }),
    { isLoading: false },
  ],
}));

const fabrics: FabricStockFabric[] = [
  {
    fabricCode: 'FAB-023',
    codes: ['FAB-023', 'FAB-067'],
    fabricName: 'Грета',
    composition: null,
    density: null,
    supplier: null,
    meters: 10,
    booked: 0,
    free: 10,
    colors: [
      {
        color: 'Темно-сірий',
        colorKey: 'темно-сірий',
        meters: 10,
        version: 'v1',
        sources: [],
        booked: 0,
        free: 10,
        toOrder: 0,
        lastMovement: null,
        bookings: [],
      },
    ],
  },
];

const card: ItemFabric = {
  orderId: 5,
  itemId: 3,
  orderNumber: 12,
  clientName: 'Геофізика',
  modelName: 'Куртка',
  orderVersion: 2,
  isOpen: true,
  fabricCode: 'FAB-023',
  fabricName: 'Грета',
  quantity: 10,
  hasNorm: true,
  planVersion: 0,
  planMissing: null,
  plan: [
    {
      fabricCode: 'FAB-023',
      color: 'Темно-сірий',
      colorKey: 'темно-сірий',
      layer: 'Upper',
      planned: 30,
      covered: 0,
      issued: 0,
      reserved: 30,
      stockId: 1,
      stockMeters: 10,
      stockAvailable: -20,
      missing: 30,
      returned: 0,
      consumed: 0,
      cutPlan: 0,
      overuse: 0,
    },
  ],
  issued: 0,
  issues: [],
  canIssue: true,
  cut: 0,
  returned: 0,
  pairs: [],
  canReturn: false,
};

describe('ItemIssueDrawer', () => {
  it('records the actual usage at once, on the day given, with no cut count', async () => {
    const onSaved = vi.fn();
    api.issue.mockReturnValue(card);
    render(<ItemIssueDrawer card={card} fabrics={fabrics} onClose={vi.fn()} onSaved={onSaved} />);

    expect(screen.queryByLabelText(/Розкроєно виробів/)).toBeNull();
    fireEvent.change(screen.getByLabelText(/^Метри/), { target: { value: '9,5' } });
    fireEvent.change(screen.getByLabelText(/^Дата витрати/), { target: { value: '2026-12-02' } });
    fireEvent.click(screen.getByRole('button', { name: 'Списати' }));

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(api.issue).toHaveBeenCalledWith(
      expect.objectContaining({
        orderId: 5,
        itemId: 3,
        body: expect.objectContaining({
          issuedQuantity: null,
          issuedOn: '2026-12-02',
          planVersion: 0,
          lines: [
            expect.objectContaining({
              meters: 9.5,
              planColorKey: 'темно-сірий',
              expectedVersion: 'v1',
              usedOn: '2026-12-02',
            }),
          ],
        }),
      }),
    );
  });

  it('adds another row on the same day', () => {
    render(<ItemIssueDrawer card={card} fabrics={fabrics} onClose={vi.fn()} onSaved={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Додати рядок' }));
    expect(screen.getAllByLabelText(/^Дата витрати/)).toHaveLength(2);
  });

  it('warns about the shortage and does not let the master record more than the stock holds', () => {
    render(<ItemIssueDrawer card={card} fabrics={fabrics} onClose={vi.fn()} onSaved={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/^Метри/), { target: { value: '12' } });

    expect(screen.getByText('Не вистачає 2 м, на складі 10 м. Списати неможливо.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Списати' }).hasAttribute('disabled')).toBe(true);
  });
});
