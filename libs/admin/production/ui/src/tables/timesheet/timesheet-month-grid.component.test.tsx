import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { TimesheetMonthGrid } from './timesheet-month-grid';

import type { TimesheetGrid } from '@admin/production/model';

const grid: TimesheetGrid = {
  month: '2026-12',
  today: '2026-12-03',
  isMonthClosed: false,
  rows: [
    {
      employeeId: 1,
      name: 'Андреєва',
      position: 'Швачка',
      isActive: true,
      days: 1,
      minutes: 480,
      marks: [
        { date: '2026-12-01', minutes: 480, version: 1 },
        { date: '2026-12-02', minutes: 0, version: 1 },
      ],
    },
  ],
};

afterEach(cleanup);

describe('TimesheetMonthGrid', () => {
  it('opens a mark or an empty date up to today, never a later one', () => {
    const onPick = vi.fn();
    render(<TimesheetMonthGrid grid={grid} canEdit onPick={onPick} />);

    fireEvent.click(screen.getByRole('button', { name: /Андреєва, 01\.12\.2026: 8 год/ }));
    expect(onPick).toHaveBeenLastCalledWith(
      expect.objectContaining({ date: '2026-12-01', mark: grid.rows[0]?.marks[0] }),
    );
    fireEvent.click(screen.getByRole('button', { name: /03\.12\.2026: не відмічено/ }));
    expect(onPick).toHaveBeenLastCalledWith(expect.objectContaining({ mark: null }));
    expect(screen.queryByRole('button', { name: /04\.12\.2026/ })).not.toBeInTheDocument();
  });

  it('is read only when the month is closed', () => {
    render(<TimesheetMonthGrid grid={{ ...grid, isMonthClosed: true }} canEdit onPick={vi.fn()} />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
