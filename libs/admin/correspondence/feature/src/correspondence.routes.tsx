import { lazy } from 'react';

import type { RouteObject } from 'react-router-dom';

const UnsortedLettersPage = lazy(() => import('./pages/unsorted-letters-page'));

export const unsortedLettersPath = '/crm/unsorted-letters';

/** Page `unsorted-letters` of «Права доступу»: the app puts these routes inside `RequirePageAccess`. */
export const correspondenceRoutes: (RouteObject & { path: string })[] = [
  { path: unsortedLettersPath, element: <UnsortedLettersPage /> },
];
