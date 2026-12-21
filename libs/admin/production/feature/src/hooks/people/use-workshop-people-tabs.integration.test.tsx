import { act, renderHook } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { useWorkshopPeopleTabs } from './use-workshop-people-tabs';

import type { WorkshopPeopleAccess } from '@admin/production/model';
import type { ReactNode } from 'react';

const all: WorkshopPeopleAccess = { staff: true, timesheet: true, payroll: true };

const render = (
  access: WorkshopPeopleAccess,
  url = '/production/people',
  scope: 'people' | 'payroll' = 'people',
) =>
  renderHook(() => useWorkshopPeopleTabs(access, scope), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
    ),
  });

describe('useWorkshopPeopleTabs', () => {
  it('gives «Заробітна плата» the pay tabs and opens the month', () => {
    const { result } = render(all, '/production/payroll', 'payroll');

    expect(result.current.tabs.map((x) => x.value)).toEqual(['month', 'payments', 'year']);
    expect(result.current.current?.value).toBe('month');
  });

  it('gives «Персонал цеху» hours and workers, never pay', () => {
    const { result } = render(all);

    expect(result.current.tabs.map((x) => x.value)).toEqual(['grid', 'timesheet', 'staff']);
    expect(result.current.current?.value).toBe('grid');
  });

  it('has no pay tabs without the right to «Зарплата»', () => {
    const { result } = render({ staff: true, timesheet: true, payroll: false }, '/', 'payroll');

    expect(result.current.tabs).toEqual([]);
  });

  it('switches the tab in the address', () => {
    const { result } = render(all, '/production/payroll', 'payroll');

    act(() => result.current.select('year'));

    expect(result.current.current?.value).toBe('year');
  });
});
