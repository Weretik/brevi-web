import { useGridLocaleText } from '@admin/shared/ui';
import { Box, Paper } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';

import { leadColumns as columns } from './leads-table.columns';

import type { LeadOwnerColumn } from './leads-table.columns';
import type { LeadSummary } from '@admin/leads/model';
import type { GridPaginationModel } from '@mui/x-data-grid';
import type {} from '@mui/x-data-grid/themeAugmentation';

interface Props extends LeadOwnerColumn {
  rows: readonly LeadSummary[];
  rowCount: number;
  loading: boolean;
  narrowed: boolean;
  paginationModel: GridPaginationModel;
  onPaginationModelChange: (model: GridPaginationModel) => void;
  onOpen: (id: number) => void;
}

/** «Ліди»: one server page; a row opens the lead card, the «Менеджер» select changes the owner in place. */
export function LeadsTable({
  rows,
  rowCount,
  loading,
  narrowed,
  paginationModel,
  onPaginationModelChange,
  onOpen,
  ...owner
}: Props) {
  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      <Box sx={{ height: 'var(--admin-table-height)' }}>
        <DataGrid
          aria-label="Ліди"
          rows={rows as LeadSummary[]}
          columns={columns(owner)}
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
          onRowClick={({ row }) => onOpen(row.id)}
          localeText={useGridLocaleText({
            noRowsLabel: narrowed
              ? 'Нічого не знайдено'
              : 'Лідів ще немає: таблиця і KeepinCRM синхронізуються щоранку',
            paginationRowsPerPage: 'Рядків на сторінці',
          })}
          sx={{
            border: 0,
            '& .MuiDataGrid-row': { cursor: 'pointer' },
            '& .lead-mono': {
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
