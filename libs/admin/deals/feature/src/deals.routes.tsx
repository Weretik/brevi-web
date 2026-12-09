import { lazy } from 'react';

import type { RouteObject } from 'react-router-dom';

const DealsPage = lazy(() => import('./pages/deals-page'));

export const dealsPath = '/crm/deals';

/** The deal side panel on «Угоди» (`?deal=<id>`), for links from other pages. */
export function dealPath(id: string): string {
  return `${dealsPath}?deal=${encodeURIComponent(id)}`;
}

/** Page `deals` of «Права доступу»: the app puts these routes inside `RequirePageAccess`. */
export const dealsRoutes: (RouteObject & { path: string })[] = [
  { path: dealsPath, element: <DealsPage /> },
];
