import { TimesheetMarkPopover, TimesheetMonthGrid, WorkshopTabHeader } from '@admin/production/ui';
import { ReferenceListAlerts } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { usePageRights } from '@admin/shared/ui';
import { Alert, Box, TextField } from '@mui/material';

import { useTimesheetMonth } from '../../hooks/timesheet/use-timesheet-month';

/** «Швейний цех › Персонал цеху › Табель»: attendance of each worker by the dates of a month. */
export function TimesheetMonthPage() {
  const sheet = useTimesheetMonth();
  const rights = usePageRights();
  // A conflict refetches the month, so the opened cell reads the fresh mark.
  const row = sheet.grid?.rows.find((item) => item.employeeId === sheet.cell?.row.employeeId);
  const cell = sheet.cell && {
    ...sheet.cell,
    mark: row?.marks.find((mark) => mark.date === sheet.cell?.date) ?? null,
  };

  return (
    <Box sx={{ minWidth: 0 }}>
      <WorkshopTabHeader subtitle="Години за кожен день. 0 — відсутність, порожньо — ще не відмічено. Натисніть клітинку, щоб відмітити або виправити." />
      <ReferenceListAlerts
        error={
          sheet.query.error
            ? adminApiErrorMessage(sheet.query.error, 'Не вдалося завантажити табель.')
            : null
        }
        loading={sheet.query.isFetching}
        onRetry={() => void sheet.query.refetch()}
        actionMessage={null}
        onCloseActionMessage={() => undefined}
      />
      <TextField
        size="small"
        type="month"
        label="Місяць"
        value={sheet.month}
        onChange={(event) => sheet.choose(event.target.value)}
        slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: sheet.current } }}
        sx={{ mb: 2 }}
      />
      {sheet.grid?.isMonthClosed && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Місяць зарплати закрито: відмітки за нього змінювати не можна.
        </Alert>
      )}
      {sheet.grid && (
        <TimesheetMonthGrid grid={sheet.grid} canEdit={rights.canEdit} onPick={sheet.open} />
      )}
      {cell && (
        <TimesheetMarkPopover
          key={`${cell.row.employeeId}:${cell.date}`}
          cell={cell}
          busy={sheet.saving}
          error={sheet.error}
          onSave={(minutes) => void sheet.save(minutes)}
          onClose={() => sheet.open(null)}
        />
      )}
    </Box>
  );
}

export default TimesheetMonthPage;
