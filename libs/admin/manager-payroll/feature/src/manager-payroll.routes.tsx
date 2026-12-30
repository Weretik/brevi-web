import { lazy } from 'react';

import type { RouteObject } from 'react-router-dom';

const ManagerPayrollPage = lazy(() => import('./pages/manager-payroll-page'));

export const managerPayrollPath = '/crm/manager-payroll';

/** Page `manager-payroll` of «Права доступу»: the app puts these routes inside `RequirePageAccess`. */
export const managerPayrollRoutes: (RouteObject & { path: string })[] = [
  { path: managerPayrollPath, element: <ManagerPayrollPage /> },
];
