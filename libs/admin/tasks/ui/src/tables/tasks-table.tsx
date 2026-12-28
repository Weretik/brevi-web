import { useGridLocaleText } from '@admin/shared/ui';
import { Box, Paper } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';

import { taskColumns } from './tasks-table.columns';

import type { TaskSummary } from '@admin/tasks/model';
import type { GridPaginationModel } from '@mui/x-data-grid';
import type {} from '@mui/x-data-grid/themeAugmentation';
import type { ReactNode } from 'react';

interface Props {
  rows: readonly TaskSummary[];
  rowCount: number;
  loading: boolean;
  narrowed: boolean;
  paginationModel: GridPaginationModel;
  onPaginationModelChange: (model: GridPaginationModel) => void;
  onOpen: (id: number) => void;
  /** Buttons of a row; the column shows only when given. */
  actions?: (task: TaskSummary) => ReactNode;
}

/** «Завдання менеджерам» table: one server page, overdue first; a row opens the side panel. */
export function TasksTable({
  rows,
  rowCount,
  loading,
  narrowed,
  paginationModel,
  onPaginationModelChange,
  onOpen,
  actions,
}: Props) {
  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      <Box sx={{ height: 'var(--admin-table-height)' }}>
        <DataGrid
          aria-label="Завдання менеджерам"
          rows={rows as TaskSummary[]}
          columns={taskColumns(new Date(), actions)}
          loading={loading}
          rowCount={rowCount}
          rowHeight={52}
          paginationMode="server"
          sortingMode="server"
          disableColumnSorting
          disableColumnMenu
          disableRowSelectionOnClick
          pageSizeOptions={[10, 25, 50, 100]}
          paginationModel={paginationModel}
          onPaginationModelChange={onPaginationModelChange}
          onRowClick={({ row }) => onOpen(row.id)}
          getRowClassName={({ row }) =>
            row.isUrgent && row.status !== 'Done' ? 'task-urgent' : ''
          }
          localeText={useGridLocaleText({
            noRowsLabel: narrowed ? 'Нічого не знайдено' : 'Завдань ще немає',
            paginationRowsPerPage: 'Рядків на сторінці',
          })}
          sx={{
            border: 0,
            '& .MuiDataGrid-row': { cursor: 'pointer' },
            '& .task-urgent': { bgcolor: 'primary.light' },
            '& .task-mono': {
              fontFamily: 'var(--admin-font-mono)',
              fontVariantNumeric: 'tabular-nums',
            },
            '& .MuiDataGrid-columnHeaders': { bgcolor: 'action.hover' },
          }}
        />
      </Box>
    </Paper>
  );
}
