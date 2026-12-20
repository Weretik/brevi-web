import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CustomerDealBalance } from './customer-deal-balance';

import type { CustomerSettlement } from '@admin/accounting/model';

const fixture = vi.hoisted(() => ({
  settlement: undefined as unknown,
  saveDate: vi.fn(),
  saveBalance: vi.fn(),
}));

vi.mock('@admin/accounting/data-access', () => ({
  useGetCustomerSettlementQuery: () => ({ data: fixture.settlement }),
  useGetReceivablesPolicyQuery: () => ({
    data: { startDate: '2027-01-01', version: 2, changedBy: 'Юлія', changedAt: null },
  }),
  useSetReceivablesStartDateMutation: () => [fixture.saveDate, { isLoading: false }],
  useSetCustomerOpeningBalanceMutation: () => [fixture.saveBalance, { isLoading: false }],
}));

const balance = {
  customerId: 'c1',
  amountMinor: 0,
  comment: null,
  enteredBy: null,
  enteredAt: null,
  version: 0,
};

const counted: CustomerSettlement = {
  startDate: '2027-01-01',
  openingBalance: { ...balance, amountMinor: 50_000, comment: 'KeepinCRM', version: 1 },
  dealCount: 1,
  dealsMinor: 300_000,
  paidMinor: 100_000,
  remainderMinor: 250_000,
  leftOutDealCount: 2,
  leftOutDealsMinor: 1_262_850,
};

describe('CustomerDealBalance (REC-001)', () => {
  afterEach(cleanup);

  beforeEach(() => {
    fixture.saveDate.mockReset();
    fixture.saveBalance.mockReset();
  });

  it('counts from the start date with the opening debt and names the deals left out', () => {
    fixture.settlement = counted;
    render(<CustomerDealBalance customerPublicId="c1" canEditReceivables={false} />);
    expect(screen.getByText('Початковий борг')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/Клієнт нам винен 2\s500,00/);
    expect(
      screen.getByText(/Угоди до 01\.01\.2027 у розрахунок не входять: 2 на 12\s628,50/),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Дата початку обліку' })).not.toBeInTheDocument();
  });

  it('warns while no start date is set and offers the director only the date', () => {
    fixture.settlement = { ...counted, startDate: null, openingBalance: balance };
    render(<CustomerDealBalance customerPublicId="c1" canEditReceivables />);
    expect(screen.getByText(/Дату початку обліку боргів не задано/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Дата початку обліку' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Початковий борг' })).not.toBeInTheDocument();
  });

  it('lets the director type the opening debt with the version the card showed', async () => {
    fixture.settlement = counted;
    fixture.saveBalance.mockReturnValue({ unwrap: () => Promise.resolve(balance) });
    render(<CustomerDealBalance customerPublicId="c1" canEditReceivables />);
    fireEvent.click(screen.getByRole('button', { name: 'Початковий борг' }));
    fireEvent.change(screen.getByLabelText('Сума, ₴'), { target: { value: '1 000,50' } });
    fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    expect(fixture.saveBalance).toHaveBeenCalledWith({
      customerId: 'c1',
      body: { amountMinor: 100_050, comment: 'KeepinCRM', version: 1 },
    });
  });

  it('lets the director move the start date', () => {
    fixture.settlement = counted;
    fixture.saveDate.mockReturnValue({ unwrap: () => Promise.resolve({}) });
    render(<CustomerDealBalance customerPublicId="c1" canEditReceivables />);
    fireEvent.click(screen.getByRole('button', { name: 'Дата початку обліку' }));
    fireEvent.change(screen.getByLabelText('Рахувати борги з'), {
      target: { value: '2027-02-01' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    expect(fixture.saveDate).toHaveBeenCalledWith({ startDate: '2027-02-01', version: 2 });
  });
});
