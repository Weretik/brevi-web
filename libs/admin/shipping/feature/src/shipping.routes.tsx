import { lazy } from 'react';

import type { RouteObject } from 'react-router-dom';

const NovaPoshtaSettingsPage = lazy(() => import('./pages/nova-poshta-settings-page'));

export const novaPoshtaSettingsPath = '/admin/nova-poshta';

/** Page `nova-poshta-settings` of «Права доступу»: the app puts these routes inside `RequirePageAccess`. */
export const shippingRoutes: (RouteObject & { path: string })[] = [
  { path: novaPoshtaSettingsPath, element: <NovaPoshtaSettingsPage /> },
];
