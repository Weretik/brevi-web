import { Box, Paper } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useMemo } from 'react';

import { productionTaskFileColumns } from './production-task-file-columns';

import type { ProductionTaskFile } from '@admin/production/model';
import type { GridPaginationModel } from '@mui/x-data-grid';
import type {} from '@mui/x-data-grid/themeAugmentation';

interface Props {
  rows: readonly ProductionTaskFile[];
  rowCount: number;
  loading: boolean;
  searching: boolean;
  paginationModel: GridPaginationModel;
  onPaginationModelChange: (model: GridPaginationModel) => void;
  onOpen: (file: ProductionTaskFile) => void;
  onOpenTask: (file: ProductionTaskFile) => void;
}

/** «Файли виробничих завдань»: one server page, the last added first; a row opens the file. */
export function ProductionTaskFilesGrid({
  rows,
  rowCount,
  loading,
  searching,
  paginationModel,
  onPaginationModelChange,
  onOpen,
  onOpenTask,
}: Props) {
  const columns = useMemo(() => productionTaskFileColumns(onOpenTask), [onOpenTask]);
  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      <Box sx={{ height: 'var(--admin-table-height)' }}>
        <DataGrid
          aria-label="Файли виробничих завдань"
          rows={rows as ProductionTaskFile[]}
          columns={columns}
          loading={loading}
          rowCount={rowCount}
          rowHeight={56}
          paginationMode="server"
          sortingMode="server"
          disableColumnSorting
          disableColumnMenu
          disableRowSelectionOnClick
          pageSizeOptions={[25, 50, 100]}
          paginationModel={paginationModel}
          onPaginationModelChange={onPaginationModelChange}
          onRowClick={({ row }) => onOpen(row)}
          localeText={{
            noRowsLabel: searching ? 'Нічого не знайдено' : 'У завданнях ще немає файлів',
            paginationRowsPerPage: 'Рядків на сторінці',
          }}
          sx={{
            border: 0,
            '& .MuiDataGrid-row': { cursor: 'pointer' },
            '& .files-mono': {
              fontFamily: 'var(--admin-font-mono)',
              fontVariantNumeric: 'tabular-nums',
            },
            '& .files-strong': { fontWeight: 600 },
            '& .MuiDataGrid-columnHeaders': { bgcolor: 'action.hover' },
          }}
        />
      </Box>
    </Paper>
  );
}
