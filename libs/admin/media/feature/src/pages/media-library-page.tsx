import { Tab, Tabs } from '@mui/material';

import { MediaPhotosContent } from './media-photos-content';
import { MediaPassportsContent } from '../components/passports/media-passports-content';
import { mediaLibraryTabLabels, useMediaLibraryTab } from '../state/media-library-tab';

import type { MediaLibraryTab } from '../state/media-library-tab';

/** «Медіатека»: photos with folders, and the PDF passports of sewing models (CAT-020), switched by `?tab=`. */
export function MediaLibraryPage() {
  const { tab, setTab } = useMediaLibraryTab();
  const tabs = (
    <Tabs
      value={tab}
      aria-label="Медіатека"
      onChange={(_, next: MediaLibraryTab) => setTab(next)}
      sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
    >
      <Tab value="photos" label={mediaLibraryTabLabels.photos} />
      <Tab value="passports" label={mediaLibraryTabLabels.passports} />
    </Tabs>
  );
  return tab === 'passports' ? (
    <MediaPassportsContent tabs={tabs} />
  ) : (
    <MediaPhotosContent tabs={tabs} />
  );
}

export default MediaLibraryPage;
