import { UserAvatar } from '@admin/shared/ui';
import { formatTaskDue } from '@admin/tasks/model';
import { Box, Stack, Typography } from '@mui/material';

import { TaskSourceMark } from '../components/status/task-source-mark';
import { TaskStatePill } from '../components/status/task-state-pill';

import type { TaskSummary } from '@admin/tasks/model';
import type { GridColDef } from '@mui/x-data-grid';
import type { ReactNode } from 'react';

const cardWidths: Record<string, Partial<GridColDef<TaskSummary>>> = {
  title: { minWidth: 180 },
  assignee: { minWidth: 140 },
  dueAt: { width: 140 },
  status: { width: 120 },
};

/** The columns of a task table; `actions` adds the buttons of an open task (a client card). */
export function taskColumns(
  now: Date,
  actions?: (task: TaskSummary) => ReactNode,
): GridColDef<TaskSummary>[] {
  const columns: GridColDef<TaskSummary>[] = [
    { field: 'number', headerName: '№', width: 96, cellClassName: 'task-mono' },
    {
      field: 'title',
      headerName: 'Завдання',
      flex: 1.6,
      minWidth: 240,
      renderCell: ({ row }) => (
        <Box sx={{ py: 0.75, lineHeight: 1.3, minWidth: 0 }}>
          <Stack direction="row" sx={{ alignItems: 'center', gap: 0.75, minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
              {row.title}
            </Typography>
            {row.isFromKeepinCrm && <TaskSourceMark />}
          </Stack>
          {(row.customerName ?? row.leadCompany) && (
            <Typography variant="caption" color="text.secondary" noWrap component="p">
              {row.customerName ? `Клієнт: ${row.customerName}` : `Лід: ${row.leadCompany}`}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      field: 'assignee',
      headerName: 'Менеджер',
      flex: 0.8,
      minWidth: 170,
      valueGetter: (_value, row) => row.assignee.name,
      renderCell: ({ row }) => (
        <Stack direction="row" sx={{ alignItems: 'center', gap: 1, height: '100%' }}>
          <UserAvatar name={row.assignee.name} size={24} />
          <Typography variant="body2" noWrap>
            {row.assignee.name}
          </Typography>
        </Stack>
      ),
    },
    {
      field: 'dueAt',
      headerName: 'Термін',
      width: 150,
      cellClassName: 'task-mono',
      renderCell: ({ row }) => (
        <Typography
          variant="body2"
          sx={{
            fontFamily: 'inherit',
            color: row.isOverdue ? 'error.main' : 'text.primary',
            fontWeight: row.isOverdue ? 600 : 400,
          }}
        >
          {formatTaskDue(row.dueAt, now, row.isOverdue)}
        </Typography>
      ),
    },
    {
      field: 'steps',
      headerName: 'Кроки',
      width: 90,
      align: 'right',
      headerAlign: 'right',
      cellClassName: 'task-mono',
      valueGetter: (_value, row) => (row.stepsTotal ? `${row.stepsDone}/${row.stepsTotal}` : ''),
    },
    {
      field: 'status',
      headerName: 'Статус',
      width: 140,
      renderCell: ({ row }) => <TaskStatePill task={row} />,
    },
  ];
  if (!actions) return columns;
  // On a card the buttons must fit without scrolling: narrower columns, and steps stay in the task.
  return [
    ...columns
      .filter((column) => column.field !== 'steps')
      .map((column) => ({ ...column, ...cardWidths[column.field] })),
    {
      field: 'actions',
      headerName: 'Дії',
      width: 270,
      renderCell: ({ row }) => actions(row),
    },
  ];
}
