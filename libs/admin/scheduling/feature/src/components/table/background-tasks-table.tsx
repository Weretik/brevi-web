import { describeSchedule, formatKyivDateTime } from '@admin/scheduling/model';
import { useGridLocaleText } from '@admin/shared/ui';
import { Box, Paper, Typography } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useMemo } from 'react';

import { TaskStatusCell } from './task-status-cell';

import type { ScheduledTask } from '@admin/scheduling/model';
import type { GridColDef } from '@mui/x-data-grid';
import type {} from '@mui/x-data-grid/themeAugmentation';

interface Props {
  tasks: ScheduledTask[];
  loading: boolean;
  onOpen: (task: ScheduledTask) => void;
}

function buildColumns(onOpen: Props['onOpen']): GridColDef<ScheduledTask>[] {
  return [
    {
      field: 'name',
      headerName: 'Задача',
      flex: 1.4,
      minWidth: 260,
      renderCell: ({ row }) => (
        <Box sx={{ py: 1, whiteSpace: 'normal', lineHeight: 1.3 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {row.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {row.description}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'schedule',
      headerName: 'Розклад',
      flex: 0.8,
      minWidth: 170,
      valueGetter: (_value, row) => describeSchedule(row.schedule),
    },
    {
      field: 'nextRunAt',
      headerName: 'Наступний запуск',
      minWidth: 160,
      renderCell: ({ row }) => (
        <Typography variant="body2" className="reference-mono">
          {formatKyivDateTime(row.nextRunAt)}
        </Typography>
      ),
    },
    {
      field: 'status',
      headerName: 'Остання спроба',
      flex: 1,
      minWidth: 190,
      sortable: false,
      renderCell: ({ row }) => <TaskStatusCell task={row} onDetails={onOpen} />,
    },
  ];
}

/** R-01: every task in the backend's order; a row opens the side panel. */
export function BackgroundTasksTable({ tasks, loading, onOpen }: Props) {
  const columns = useMemo(() => buildColumns(onOpen), [onOpen]);
  return (
    <Paper variant="outlined" sx={{ height: 'var(--admin-table-height)', minWidth: 0 }}>
      <DataGrid
        aria-label="Фонові задачі"
        rows={tasks}
        columns={columns}
        getRowId={(row) => row.key}
        getRowHeight={() => 'auto'}
        loading={loading}
        disableRowSelectionOnClick
        disableColumnMenu
        disableVirtualization
        hideFooter
        onRowClick={({ row }) => onOpen(row)}
        localeText={useGridLocaleText({ noRowsLabel: 'Задач немає' })}
        sx={{ border: 0, '& .MuiDataGrid-row': { cursor: 'pointer' } }}
      />
    </Paper>
  );
}
