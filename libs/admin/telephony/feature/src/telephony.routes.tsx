import { lazy } from 'react';

import type { RouteObject } from 'react-router-dom';

const TelephonySettingsPage = lazy(() => import('./pages/telephony-settings-page'));

export const telephonySettingsPath = '/admin/telephony';

/** Page `telephony-settings` of «Права доступу»: the app puts these routes inside `RequirePageAccess`. */
export const telephonyRoutes: (RouteObject & { path: string })[] = [
  { path: telephonySettingsPath, element: <TelephonySettingsPage /> },
];
