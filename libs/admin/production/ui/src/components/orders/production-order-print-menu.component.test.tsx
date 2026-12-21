import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ProductionOrderPrintMenu } from './production-order-print-menu';

afterEach(cleanup);

const open = () => fireEvent.click(screen.getByRole('button', { name: /Роздрукувати/ }));

describe('ProductionOrderPrintMenu', () => {
  it('prints the task alone', () => {
    const onPrint = vi.fn();
    render(<ProductionOrderPrintMenu onPrint={onPrint} />);
    open();
    fireEvent.click(screen.getByRole('menuitem', { name: 'Друк завдання' }));
    expect(onPrint).toHaveBeenCalledWith('plain', null);
  });

  it('prints the task with the model passports, always on', () => {
    const onPrint = vi.fn();
    render(<ProductionOrderPrintMenu onPrint={onPrint} />);
    open();
    const entry = screen.getByRole('menuitem', { name: 'Друк завдання + паспорт моделі' });
    expect(entry.getAttribute('aria-disabled')).not.toBe('true');
    fireEvent.click(entry);
    expect(onPrint).toHaveBeenCalledWith('passport', null);
  });

  it('prints one model straight from the menu when the task has several', () => {
    const onPrint = vi.fn();
    const models = [
      { id: 7, label: '1. Куртка' },
      { id: 8, label: '2. Штани' },
    ];
    render(<ProductionOrderPrintMenu onPrint={onPrint} models={models} />);
    open();
    fireEvent.click(screen.getByRole('menuitem', { name: '2. Штани' }));
    expect(onPrint).toHaveBeenCalledWith('plain', 8);
    open();
    fireEvent.click(screen.getByRole('menuitem', { name: '1. Куртка + паспорт' }));
    expect(onPrint).toHaveBeenCalledWith('passport', 7);
  });

  it('offers no per-model entries for a single model', () => {
    render(<ProductionOrderPrintMenu onPrint={vi.fn()} models={[{ id: 7, label: '1. Куртка' }]} />);
    open();
    expect(screen.queryByText('Одна модель')).not.toBeInTheDocument();
  });
});
