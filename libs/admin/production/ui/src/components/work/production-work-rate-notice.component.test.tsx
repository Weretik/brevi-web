import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ProductionWorkRateNotice } from './production-work-rate-notice';

import type { ProductionItemWorkCard } from '@admin/production/model';

afterEach(cleanup);

const work = (staleRateRows: number, closedRateRows: number): ProductionItemWorkCard => ({
  orderId: 1,
  itemId: 2,
  orderNumber: 12,
  modelName: 'Куртка',
  quantity: 10,
  sewingRate: 150,
  sewn: 4,
  cut: 10,
  overPlanSewn: 0,
  overPlanCut: 0,
  overPlanReasons: [],
  rows: [],
  canRecord: true,
  cannotRecord: null,
  staleRateRows,
  closedRateRows,
  canRecalculate: true,
});

describe('ProductionWorkRateNotice', () => {
  it('shows nothing while every record has the current rate', () => {
    const { container } = render(
      <ProductionWorkRateNotice work={work(0, 0)} busy={false} onRecalculate={vi.fn()} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('recalculates the open months and names the closed ones', async () => {
    const onRecalculate = vi.fn();
    render(
      <ProductionWorkRateNotice work={work(2, 1)} busy={false} onRecalculate={onRecalculate} />,
    );
    expect(screen.getByText(/2 зап\. відкритих місяців/)).toBeInTheDocument();
    expect(screen.getByText(/У закритих місяцях 1 зап\./)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Перерахувати' }));
    expect(onRecalculate).toHaveBeenCalledOnce();
  });

  it('offers no button when only closed months differ', () => {
    render(<ProductionWorkRateNotice work={work(0, 3)} busy={false} onRecalculate={vi.fn()} />);
    expect(screen.queryByRole('button', { name: 'Перерахувати' })).not.toBeInTheDocument();
  });
});
