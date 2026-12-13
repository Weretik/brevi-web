import { useGridLocaleText } from '@admin/shared/ui';
import { Paper, Typography } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';

import type { InternalLine } from '@admin/telephony/model';
import type { GridColDef } from '@mui/x-data-grid';
import type {} from '@mui/x-data-grid/themeAugmentation';

const mono = { fontFamily: 'var(--admin-font-mono)', fontVariantNumeric: 'tabular-nums' };

const columns: GridColDef<InternalLine>[] = [
  {
    field: 'number',
    headerName: 'Внутрішній номер',
    width: 170,
    renderCell: ({ row }) => (
      <Typography variant="body2" sx={{ ...mono, py: 1 }}>
        {row.number}
      </Typography>
    ),
  },
  { field: 'staffName', headerName: 'Менеджер', flex: 1, minWidth: 180 },
  {
    field: 'binotelName',
    headerName: 'Ім’я в Binotel',
    flex: 1,
    minWidth: 160,
    valueGetter: (_value, row) => row.binotelName ?? '—',
  },
  { field: 'callCount', headerName: 'Дзвінків', width: 110, align: 'right', headerAlign: 'right' },
];

/** The internal numbers tied to managers; a row opens it in the side panel. */
export function InternalLinesTable({
  lines,
  loading,
  onOpen,
}: {
  lines: InternalLine[];
  loading: boolean;
  onOpen: (line: InternalLine) => void;
}) {
  return (
    <Paper variant="outlined" sx={{ minWidth: 0 }}>
      <DataGrid
        aria-label="Внутрішні номери"
        rows={lines}
        columns={columns}
        loading={loading}
        autoHeight
        hideFooter
        disableRowSelectionOnClick
        disableColumnMenu
        onRowClick={({ row }) => onOpen(row)}
        localeText={useGridLocaleText({ noRowsLabel: 'Жоден внутрішній номер ще не прив’язано' })}
        sx={{ border: 0, '& .MuiDataGrid-row': { cursor: 'pointer' } }}
      />
    </Paper>
  );
}
