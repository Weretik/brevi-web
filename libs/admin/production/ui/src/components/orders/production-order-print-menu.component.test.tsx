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
    expect(onPrint).toHaveBeenCalledWith('plain');
  });

  it('prints the task with the model passports, always on', () => {
    const onPrint = vi.fn();
    render(<ProductionOrderPrintMenu onPrint={onPrint} />);
    open();
    const entry = screen.getByRole('menuitem', { name: 'Друк завдання + паспорт моделі' });
    expect(entry.getAttribute('aria-disabled')).not.toBe('true');
    fireEvent.click(entry);
    expect(onPrint).toHaveBeenCalledWith('passport');
  });
});
