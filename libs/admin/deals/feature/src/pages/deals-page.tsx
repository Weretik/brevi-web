import { ReferenceFilterRow, ReferencePageHeader, ReferenceSearchBar } from '@admin/references/ui';
import { usePageRights } from '@admin/shared/ui';
import { Alert, Box, Button } from '@mui/material';

import { useDealsPage } from './use-deals-page';
import { DealPanel } from '../components/card/deal-panel';
import { DealsEmpty } from '../components/import/deals-empty';
import { DealsImportButton } from '../components/import/deals-import-button';
import { useDealsImport } from '../components/import/use-deals-import';
import { DealStageFilter } from '../components/list/deal-stage-filter';
import { DealsTable } from '../components/list/deals-table';

/**
 * «Менеджер сервісу › Угоди» (DEAL-001): deals imported from KeepinCRM, read only. «Оновити з
 * KeepinCRM» needs «Редагувати» on `deals`; a row opens the deal in the side panel.
 */
export function DealsPage() {
  const page = useDealsPage();
  const imports = useDealsImport();
  const { canEdit } = usePageRights();
  return (
    <Box sx={{ minWidth: 0 }}>
      <ReferencePageHeader
        overline="Менеджер сервісу"
        title="Угоди"
        subtitle="Угоди з KeepinCRM: стадія, сума і товари. В Brevi лише перегляд."
        actions={
          canEdit && !page.nothingImported ? (
            <DealsImportButton pending={imports.pending} onImport={() => void imports.run()} />
          ) : null
        }
      />
      {imports.notice && (
        <Alert
          severity={imports.notice.ok ? 'success' : 'error'}
          onClose={imports.closeNotice}
          sx={{ mb: 2 }}
        >
          {imports.notice.text}
        </Alert>
      )}
      {page.error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={<Button onClick={() => void page.reload()}>Повторити</Button>}
        >
          {page.error}
        </Alert>
      )}
      {page.nothingImported ? (
        <DealsEmpty
          canImport={canEdit}
          pending={imports.pending}
          onImport={() => void imports.run()}
        />
      ) : (
        !page.error && (
          <>
            <ReferenceSearchBar
              label="Пошук угод"
              placeholder="Знайти угоду за назвою чи клієнтом…"
              value={page.search}
              onChange={page.setSearch}
            />
            <ReferenceFilterRow
              countLabel="Кількість угод"
              count={0}
              total={0}
              selectedCount={0}
              onClearSelection={() => undefined}
              filters={
                <DealStageFilter
                  stages={page.stages}
                  value={page.query.stage}
                  onChange={page.setStage}
                />
              }
            />
            <DealsTable
              deals={page.deals}
              total={page.total}
              page={page.query.page}
              pageSize={page.query.pageSize}
              loading={page.loading}
              emptyText={page.emptyText}
              onPage={page.setPage}
              onOpen={page.open}
            />
          </>
        )
      )}
      {page.openId && (
        <DealPanel dealId={page.openId} title={page.openTitle} onClose={page.close} />
      )}
    </Box>
  );
}

export default DealsPage;
