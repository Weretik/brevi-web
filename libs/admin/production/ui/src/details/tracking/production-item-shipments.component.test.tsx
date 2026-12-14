import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ProductionItemShipments } from './production-item-shipments';

import type { ProductionItem } from '@admin/production/model';

afterEach(cleanup);

const item = (shipmentUnconfirmed: boolean) =>
  ({
    id: 3,
    position: 1,
    modelName: 'Куртка',
    quantity: 5,
    currentStage: 'Shipped',
    shippedQuantity: 0,
    shipmentUnconfirmed,
    shipments: [],
  }) as unknown as ProductionItem;

describe('ProductionItemShipments', () => {
  it('says an old shipment has no confirmed quantity instead of showing 0', () => {
    render(<ProductionItemShipments item={item(true)} />);
    expect(screen.getByText('Відвантажено, кількість не підтверджена')).toBeInTheDocument();
    expect(screen.queryByText(/Відвантажено 0 з 5/)).not.toBeInTheDocument();
  });

  it('shows the shipped pieces when shipments are on record', () => {
    render(<ProductionItemShipments item={item(false)} />);
    expect(screen.getByText('Відвантажено 0 з 5 шт.')).toBeInTheDocument();
  });

  it('asks for the real pieces of an old shipment instead of a new one', () => {
    const onShip = vi.fn();
    render(<ProductionItemShipments item={item(true)} onShip={onShip} />);
    fireEvent.click(screen.getByRole('button', { name: 'Вказати кількість позицію 1: Куртка' }));
    expect(onShip).toHaveBeenCalledOnce();
    expect(screen.queryByRole('button', { name: /^Відвантажити/ })).not.toBeInTheDocument();
  });
});
