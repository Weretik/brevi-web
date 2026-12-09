import { MEDIA_DOCUMENT_TYPES } from '@admin/media/model';
import {
  MediaConfirmDeleteDialog,
  MediaDocumentTable,
  MediaDropOverlay,
  MediaToastStack,
  MediaUploadStatus,
} from '@admin/media/ui';
import { ReferenceListAlerts, ReferencePageHeader, ReferenceSearchBar } from '@admin/references/ui';
import { Box, Paper } from '@mui/material';

import { MediaPassportDrawer } from './media-passport-drawer';
import { useMediaPassportsPage } from '../../hooks/passports/use-media-passports-page';
import { MediaUploadButton } from '../library/media-upload-button';
import { PassportLinkReportDrawer } from '../passport-link/passport-link-report-drawer';

import type { ReactNode } from 'react';

/**
 * Tab «Паспорти моделей» (CAT-020): PDF passports of sewing models with search, the side panel, a bulk drop that
 * links the files by the article numbers in their names, and its report.
 */
export function MediaPassportsContent({ tabs }: { tabs: ReactNode }) {
  const page = useMediaPassportsPage();
  const { list, bulk, drawer, deletion, toasts } = page;
  return (
    <Box sx={{ p: { xs: 2, sm: 3, lg: 3.5 }, minWidth: 0 }}>
      <ReferencePageHeader
        overline="Дані"
        title="Медіатека"
        subtitle="PDF-паспорти швейних моделей. Файл прив’язується до моделі за артикулами сайту в назві"
        actions={
          page.canCreate && (
            <MediaUploadButton
              label="Завантажити паспорти"
              accept={MEDIA_DOCUMENT_TYPES}
              disabled={bulk.active}
              onFiles={(files) => void page.uploadFiles(files)}
            />
          )
        }
      />
      {tabs}
      <MediaUploadStatus
        total={bulk.total}
        done={bulk.done}
        active={bulk.active}
        waiting={bulk.waiting}
      />
      <ReferenceListAlerts
        error={list.error}
        loading={list.loading}
        onRetry={list.reload}
        actionMessage={null}
        onCloseActionMessage={() => undefined}
      />
      <ReferenceSearchBar
        label="Пошук паспортів"
        placeholder="Знайти паспорт за назвою файлу або артикулом…"
        value={page.state.search}
        onChange={page.search}
      />
      <Paper variant="outlined" sx={{ overflow: 'hidden', mt: 2 }}>
        <MediaDocumentTable
          files={list.files}
          total={list.total}
          loading={list.loading}
          unavailable={Boolean(list.error)}
          emptyText={
            list.searching
              ? 'За вашим пошуком паспортів не знайдено.'
              : 'Паспортів ще немає. Перетягніть PDF сюди або натисніть «Завантажити паспорти».'
          }
          pagination={page.pagination}
          onPaginationChange={(model) => page.setPage(model.page)}
          onOpen={drawer.open}
          onLink={page.canLink ? drawer.openLinking : undefined}
        />
      </Paper>
      <MediaPassportDrawer
        drawer={drawer}
        canLink={page.canLink}
        canDelete={page.canDelete}
        onDelete={(id) => deletion.request([id])}
      />
      {bulk.report && (
        <PassportLinkReportDrawer
          report={bulk.report}
          canLink={page.canLink}
          onClose={bulk.closeReport}
        />
      )}
      <MediaConfirmDeleteDialog
        title={deletion.target ? 'Видалити паспорт?' : null}
        text="PDF зникне з бібліотеки і з CDN. Паспорт, прив’язаний до моделі, не видалиться: спершу приберіть його в картці моделі."
        deleting={deletion.deleting}
        error={deletion.error}
        onClose={deletion.close}
        onConfirm={() => void deletion.confirm()}
      />
      <MediaDropOverlay
        open={page.drop.dragging}
        target="Паспорти моделей"
        title="Відпустіть PDF, щоб завантажити"
        rule="PDF до 20 МБ, можна багато одразу."
      />
      <MediaToastStack toasts={toasts.toasts} onClose={toasts.close} />
    </Box>
  );
}
