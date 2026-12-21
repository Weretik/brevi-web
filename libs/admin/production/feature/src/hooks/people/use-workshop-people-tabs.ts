import { useSearchParams } from 'react-router-dom';

import type { WorkshopPeopleAccess } from '@admin/production/model';

export type PeopleTab = 'month' | 'payments' | 'year' | 'grid' | 'timesheet' | 'staff';

/** Which page of «Швейний цех» the tabs belong to: «Персонал цеху» or «Заробітна плата». */
export type PeopleScope = 'people' | 'payroll';

/** The tabs this person gets on that page, each by its own right of «Права доступу». */
function tabsFor(
  access: WorkshopPeopleAccess,
  scope: PeopleScope,
): { value: PeopleTab; label: string }[] {
  if (scope === 'payroll') {
    return access.payroll
      ? [
          { value: 'month', label: 'Місяць' },
          { value: 'payments', label: 'Виплати і коригування' },
          { value: 'year', label: 'Рік' },
        ]
      : [];
  }
  return [
    ...(access.timesheet
      ? [
          { value: 'grid' as const, label: 'Табель' },
          { value: 'timesheet' as const, label: 'Робочий час' },
        ]
      : []),
    ...(access.staff ? [{ value: 'staff' as const, label: 'Працівники' }] : []),
  ];
}

/** Tabs of «Персонал цеху» and «Заробітна плата» in `?tab=`; an unknown one opens the first tab. */
export function useWorkshopPeopleTabs(access: WorkshopPeopleAccess, scope: PeopleScope = 'people') {
  const [params, setParams] = useSearchParams();
  const tabs = tabsFor(access, scope);
  const requested = params.get('tab');
  const current = tabs.find((tab) => tab.value === requested) ?? tabs[0];

  return {
    tabs,
    current,
    select: (tab: PeopleTab) => setParams({ tab }, { replace: true }),
  };
}
