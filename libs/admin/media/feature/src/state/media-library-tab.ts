import { useSearchParams } from 'react-router-dom';

export type MediaLibraryTab = 'photos' | 'passports';

export const mediaLibraryTabLabels: Record<MediaLibraryTab, string> = {
  photos: 'Фото',
  passports: 'Паспорти моделей',
};

/** The tab of «Медіатека» in `?tab=passports` (CAT-020 R-01); «Фото» has no parameter. Switching starts clean. */
export function useMediaLibraryTab() {
  const [params, setParams] = useSearchParams();
  const tab: MediaLibraryTab = params.get('tab') === 'passports' ? 'passports' : 'photos';
  const setTab = (next: MediaLibraryTab) =>
    setParams(next === 'photos' ? {} : { tab: next }, { replace: true });
  return { tab, setTab };
}
