import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ProductionOrderPrintMenu } from './production-order-print-menu';

afterEach(cleanup);

const open = () => fireEvent.click(screen.getByRole('button', { name: /Роздрукувати/ }));

describe('ProductionOrderPrintMenu', () => {
  it('prints without a passport', () => {
    const onPrint = vi.fn();
    render(<ProductionOrderPrintMenu passportAvailable={false} onPrint={onPrint} />);
    open();
    fireEvent.click(screen.getByRole('menuitem', { name: 'Без паспорта' }));
    expect(onPrint).toHaveBeenCalledWith('plain');
  });

  it('disables «З паспортом моделі» with a hint while no model has a passport', () => {
    const onPrint = vi.fn();
    render(<ProductionOrderPrintMenu passportAvailable={false} onPrint={onPrint} />);
    open();
    const entry = screen.getByRole('menuitem', { name: /З паспортом моделі/ });
    expect(entry.getAttribute('aria-disabled')).toBe('true');
    expect(screen.getByText('Для моделі немає паспорта')).toBeTruthy();
    fireEvent.click(entry);
    expect(onPrint).not.toHaveBeenCalled();
  });

  it('prints with the passport when a model has one', () => {
    const onPrint = vi.fn();
    render(<ProductionOrderPrintMenu passportAvailable onPrint={onPrint} />);
    open();
    fireEvent.click(screen.getByRole('menuitem', { name: 'З паспортом моделі' }));
    expect(onPrint).toHaveBeenCalledWith('passport');
  });
});
