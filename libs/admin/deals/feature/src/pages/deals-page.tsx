import { ReferencePageHeader, ReferenceSearchBar } from '@admin/references/ui';
import { KeepinCrmImportButton, usePageRights } from '@admin/shared/ui';
import AddIcon from '@mui/icons-material/Add';
import { Alert, Box, Button, Stack } from '@mui/material';
import { useState } from 'react';

import { newDeal, useDealsPage } from './use-deals-page';
import { DealDrawer } from '../components/editor/deal-drawer';
import { DealPeriodFilter } from '../components/filters/deal-period-filter';
import { DealResponsibleFilter } from '../components/filters/deal-responsible-filter';
import { DealStageFilter } from '../components/filters/deal-stage-filter';
import { DealsEmpty } from '../components/import/deals-empty';
import { DealsTable } from '../components/list/deals-table';
import { DealStagesDrawer } from '../components/stages/deal-stages-drawer';

/**
 * «Менеджер сервісу › Угоди» (DEAL-001–DEAL-003): deals made in Brevi or imported from KeepinCRM.
 * «Нова угода» needs «Створювати»; editing, «Етапи угод» and «Оновити з KeepinCRM» need
 * «Редагувати»; «Видалити» in the card needs «Видаляти» on `deals`. A row opens the deal.
 */
export function DealsPage() {
  const page = useDealsPage();
  const { imports } = page;
  const { canCreate, canEdit } = usePageRights();
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [stagesOpen, setStagesOpen] = useState(false);
  return (
    <Box sx={{ minWidth: 0 }}>
      <ReferencePageHeader
        overline="Менеджер сервісу"
        title="Угоди"
        subtitle="Угоди з клієнтами: етап, сума і товари. Створюються тут або в картці клієнта."
        actions={
          <Stack direction="row" sx={{ gap: 1 }}>
            {canEdit && <Button onClick={() => setStagesOpen(true)}>Етапи угод</Button>}
            {canEdit && !page.nothingImported && (
              <KeepinCrmImportButton
                pending={imports.pending}
                onImport={() => void imports.run()}
              />
            )}
            {canCreate && (
              <Button variant="contained" startIcon={<AddIcon />} onClick={page.create}>
                Нова угода
              </Button>
            )}
          </Stack>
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
            {/* Server pages give no unfiltered total for «Знайдено: N із M»; the pager shows the count. */}
            <Stack direction="row" sx={{ gap: 1, mb: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
              <DealStageFilter
                stages={page.stages}
                value={page.query.stage}
                onChange={page.setStage}
              />
              <DealResponsibleFilter
                responsibles={page.responsibles}
                value={page.query.responsibleUserId}
                onChange={page.setResponsible}
              />
              <DealPeriodFilter
                from={page.query.openedFrom}
                to={page.query.openedTo}
                onChange={page.setPeriod}
              />
            </Stack>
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
        <DealDrawer
          key={page.openId}
          target={
            page.openId === newDeal
              ? { kind: 'new' }
              : {
                  kind: 'deal',
                  id: page.openId,
                  title: page.openTitle,
                  justCreated: page.openId === createdId,
                }
          }
          onClose={() => {
            setCreatedId(null);
            page.close();
          }}
          onCreated={(deal) => {
            setCreatedId(deal.id);
            page.open(deal);
          }}
        />
      )}
      {stagesOpen && <DealStagesDrawer onClose={() => setStagesOpen(false)} />}
    </Box>
  );
}

export default DealsPage;
