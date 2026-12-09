import { ReferenceListAlerts, ReferencePageHeader } from '@admin/references/ui';
import { Box } from '@mui/material';

import { ProductionTaskFileDrawer } from './production-task-file-drawer';
import { ProductionTaskFilesResults } from './production-task-files-results';
import { useProductionTaskFilesPage } from '../../hooks/files/use-production-task-files-page';

/**
 * «Медіатека › Файли виробничих завдань» (CAT-020, 2026-12-09): every file and picture staff add to production tasks,
 * read only; files are added and deleted in the task.
 */
export function ProductionTaskFilesPage() {
  const list = useProductionTaskFilesPage();
  return (
    <Box sx={{ p: { xs: 2, sm: 3, lg: 3.5 }, minWidth: 0 }}>
      <ReferencePageHeader
        overline="Медіатека"
        title="Файли виробничих завдань"
        subtitle="Таблиці розмірів, макети, документи й фото з усіх завдань. Додають і видаляють їх у завданні."
        actions={null}
      />
      <ReferenceListAlerts
        error={list.error}
        loading={list.loading}
        onRetry={() => void list.reload()}
        actionMessage={null}
        onCloseActionMessage={() => undefined}
      />
      <ProductionTaskFilesResults list={list} />
      {list.opened && <ProductionTaskFileDrawer file={list.opened} onClose={list.close} />}
    </Box>
  );
}

export default ProductionTaskFilesPage;
