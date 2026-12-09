import { lazy } from 'react';
import { Navigate } from 'react-router-dom';

import { MEDIA_PASSPORTS_PATH } from './state/media-library-tab';

const MediaLibraryPage = lazy(() => import('./pages/media-library-page'));
const MediaPassportsPage = lazy(() => import('./pages/media-passports-page'));

export const mediaRoutes = [
  { path: '/media', element: <MediaLibraryPage /> },
  { path: MEDIA_PASSPORTS_PATH, element: <MediaPassportsPage /> },
  // The library used to live under «Довідники»; old bookmarks still open it.
  { path: '/references/media', element: <Navigate to="/media" replace /> },
] as const;
