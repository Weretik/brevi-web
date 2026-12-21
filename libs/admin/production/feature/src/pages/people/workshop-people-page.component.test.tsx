import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import WorkshopPeoplePage from './workshop-people-page';

vi.mock('@admin/production/data-access', () => ({
  useGetPayrollMonthQuery: () => ({
    data: undefined,
    error: undefined,
    isFetching: false,
    refetch: vi.fn(),
  }),
  useGetPayrollYearQuery: () => ({
    data: undefined,
    error: undefined,
    isFetching: false,
    refetch: vi.fn(),
  }),
}));
vi.mock('../timesheet/timesheet-month-page', () => ({ default: () => <p>Сітка табеля</p> }));
vi.mock('../timesheet/timesheet-page', () => ({ default: () => <p>Сторінка годин</p> }));
vi.mock('../staff/workshop-staff-page', () => ({ default: () => <p>Список працівників</p> }));
vi.mock('../../components/payroll/month/payroll-month-view', () => ({
  PayrollMonthView: () => <p>Місяць цеху</p>,
}));

const all = { staff: true, timesheet: true, payroll: true };

function renderPage(
  access: { staff: boolean; timesheet: boolean; payroll: boolean },
  url = '/',
  scope: 'people' | 'payroll' = 'people',
) {
  render(
    <MemoryRouter initialEntries={[url]}>
      <WorkshopPeoplePage useAccess={() => access} scope={scope} />
    </MemoryRouter>,
  );
}

afterEach(cleanup);

describe('WorkshopPeoplePage', () => {
  it('«Заробітна плата» opens the month with the shared period switch and switches tabs', () => {
    renderPage(all, '/', 'payroll');

    expect(screen.getByRole('heading', { name: 'Заробітна плата' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Місяць' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('button', { name: 'Попередній період' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Рік' })).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Працівники' })).not.toBeInTheDocument();
  });

  it('«Персонал цеху» holds hours and workers, not pay', async () => {
    renderPage(all);

    expect(screen.queryByRole('tab', { name: 'Місяць' })).not.toBeInTheDocument();
    expect(await screen.findByText('Сітка табеля')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'Робочий час' }));
    expect(await screen.findByText('Сторінка годин')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'Працівники' }));
    expect(await screen.findByText('Список працівників')).toBeInTheDocument();
  });

  it('shows nothing of pay to a person who only keeps the list of workers', async () => {
    renderPage({ staff: true, timesheet: false, payroll: false }, '/?tab=month');

    expect(screen.queryByRole('tab', { name: 'Місяць' })).not.toBeInTheDocument();
    expect(await screen.findByText('Список працівників')).toBeInTheDocument();
  });
});
