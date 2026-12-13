import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { EmbroiderySaveForm } from './embroidery-save-form';

afterEach(cleanup);

const price = (name: string, unit: number) => ({
  name,
  markupPercent: null,
  unit,
  total: unit * 50,
  repeatUnit: unit - 10,
});

const renderForm = (prices: ReturnType<typeof price>[]) =>
  render(
    <EmbroiderySaveForm
      values={{ name: '', customer: null, category: prices[0].name }}
      prices={prices}
      disabled={false}
      customers={[]}
      onCustomerSearch={vi.fn()}
      onChange={vi.fn()}
    />,
  );

describe('EmbroiderySaveForm', () => {
  it('shows the one price without a choice (client correction 44)', () => {
    renderForm([price('Ціна', 101.93)]);
    expect(screen.getByText(/Ціна для клієнта:/)).toBeVisible();
    expect(screen.queryByRole('radio')).toBeNull();
  });

  it('still offers a choice when the settings have several prices', () => {
    renderForm([price('Категорія 1', 96.83), price('Категорія 2', 112.12)]);
    expect(screen.getAllByRole('radio')).toHaveLength(2);
    expect(screen.queryByText(/Ціна для клієнта:/)).toBeNull();
  });
});
