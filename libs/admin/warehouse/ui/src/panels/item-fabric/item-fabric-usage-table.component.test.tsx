import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ItemFabricUsageTable } from './item-fabric-usage-table';

import type { ItemUsageRow } from '@admin/warehouse/model';

afterEach(cleanup);

const row = (id: number, patch: Partial<ItemUsageRow['movement']> = {}): ItemUsageRow => ({
  purpose: id === 2 ? 'Replacement' : 'Planned',
  layer: 'Upper',
  products: id === 2 ? 10 : null,
  movement: {
    id,
    stockId: 1,
    revision: 0,
    operationDate: '2026-12-05',
    fabricCode: 'FAB-023',
    fabricName: 'Грета',
    color: 'Сірий',
    meters: 9,
    note: null,
    createdByName: 'Юлія',
    createdAt: '2026-12-05T10:00:00Z',
    isVoided: false,
    canEdit: true,
    ...patch,
  },
});

describe('ItemFabricUsageTable', () => {
  it('shows each row with its day, pair, metres and purpose, and offers fix and cancel', () => {
    const onEdit = vi.fn();
    const onCancel = vi.fn();
    render(
      <ItemFabricUsageTable
        rows={[row(2), row(1, { isVoided: true, meters: 0 })]}
        busy={false}
        onEdit={onEdit}
        onCancel={onCancel}
      />,
    );
    const [, first, second] = screen.getAllByRole('row');
    expect(within(first!).getByText('05.12.2026')).toBeTruthy();
    expect(within(first!).getByText('Заміна · на 10 шт. · Юлія')).toBeTruthy();
    expect(within(first!).getByText(/FAB-023 · Грета · Сірий/)).toBeTruthy();
    fireEvent.click(within(first!).getByRole('button', { name: 'Виправити' }));
    fireEvent.click(within(first!).getByRole('button', { name: 'Скасувати' }));
    expect(onEdit).toHaveBeenCalledWith(
      expect.objectContaining({ movement: expect.objectContaining({ id: 2 }) }),
    );
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(within(second!).getByText('скасовано')).toBeTruthy();
    expect(within(second!).queryByRole('button', { name: 'Скасувати' })).toBeNull();
  });

  it('says when nothing is recorded yet and hides actions without the right', () => {
    render(<ItemFabricUsageTable rows={[]} busy={false} />);
    expect(screen.getByText('Фактичну витрату ще не записано.')).toBeTruthy();
  });
});
