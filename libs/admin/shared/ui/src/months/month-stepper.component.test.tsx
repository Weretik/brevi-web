import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { monthShort, monthTitle, shiftMonth } from './month-names';
import { MonthStepper } from './month-stepper';

describe('MonthStepper', () => {
  it('names the month and steps over the year', async () => {
    const onMonth = vi.fn();
    render(<MonthStepper month="2026-12" onMonth={onMonth} />);

    expect(screen.getByText('Грудень 2026')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Наступний місяць' }));
    await userEvent.click(screen.getByRole('button', { name: 'Попередній місяць' }));
    expect(onMonth.mock.calls).toEqual([['2027-01'], ['2026-11']]);
  });

  it('gives month names for titles and chart axes', () => {
    expect(monthTitle('2026-01')).toBe('Січень 2026');
    expect(monthShort('2026-01')).toBe('січ');
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
  });
});
