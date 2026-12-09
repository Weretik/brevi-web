import { Navigate, useLocation } from 'react-router-dom';

import { MediaPhotosContent } from './media-photos-content';
import { oldMediaTabTarget } from '../state/media-library-tab';

/** «Медіатека › Бібліотека фото»; an old `?tab=passports` link opens «Паспорти моделей» instead. */
export function MediaLibraryPage() {
  const { search } = useLocation();
  const target = oldMediaTabTarget(search);
  return target ? <Navigate to={target} replace /> : <MediaPhotosContent />;
}

export default MediaLibraryPage;
