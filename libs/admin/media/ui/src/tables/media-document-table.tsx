import { formatMediaDate, formatMediaFileSize } from '@admin/media/model';
import { useTheme } from '@mui/material/styles';
import { DataGrid } from '@mui/x-data-grid';

import { mediaDocumentActionsColumn } from './media-document-actions-column';

import type { MediaFile } from '@admin/media/model';
import type { GridColDef, GridPaginationModel } from '@mui/x-data-grid';
import type {} from '@mui/x-data-grid/themeAugmentation';

interface Props {
  files: MediaFile[];
  total: number;
  loading: boolean;
  /** The list failed: the empty text says so instead of «nothing found». */
  unavailable: boolean;
  emptyText: string;
  pagination: GridPaginationModel;
  onPaginationChange: (model: GridPaginationModel) => void;
  onOpen: (file: MediaFile) => void;
  /** «Прив’язати до моделі»; the pencil is hidden without it. */
  onLink?: (file: MediaFile) => void;
}

const columns: GridColDef<MediaFile>[] = [
  { field: 'fileName', headerName: 'Назва', flex: 1, minWidth: 260, sortable: false },
  {
    field: 'pageCount',
    headerName: 'Сторінок',
    width: 110,
    align: 'right',
    headerAlign: 'right',
    sortable: false,
    cellClassName: 'reference-mono',
    valueFormatter: (value: number | null) => (value === null ? '—' : String(value)),
  },
  {
    field: 'sizeInBytes',
    headerName: 'Розмір',
    width: 110,
    align: 'right',
    headerAlign: 'right',
    sortable: false,
    cellClassName: 'reference-mono',
    valueFormatter: (value: number) => formatMediaFileSize(value),
  },
  {
    field: 'createdAt',
    headerName: 'Завантажено',
    width: 140,
    align: 'right',
    headerAlign: 'right',
    sortable: false,
    cellClassName: 'reference-mono',
    valueFormatter: (value: string) => formatMediaDate(value),
  },
];

/** PDF passports of the library (CAT-020): one per row, newest first, pages from the server. */
export function MediaDocumentTable({
  files,
  total,
  loading,
  unavailable,
  emptyText,
  pagination,
  onPaginationChange,
  onOpen,
  onLink,
}: Props) {
  const theme = useTheme();
  return (
    <DataGrid
      aria-label="Паспорти моделей"
      rows={files}
      columns={[...columns, mediaDocumentActionsColumn(onOpen, onLink)]}
      loading={loading}
      rowCount={total}
      paginationMode="server"
      paginationModel={pagination}
      onPaginationModelChange={onPaginationChange}
      pageSizeOptions={[pagination.pageSize]}
      disableColumnMenu
      disableRowSelectionOnClick
      rowHeight={44}
      columnHeaderHeight={44}
      localeText={{
        ...theme.components?.MuiDataGrid?.defaultProps?.localeText,
        noRowsLabel: unavailable ? 'Список недоступний.' : emptyText,
      }}
      onRowClick={({ row }) => onOpen(row)}
      onCellKeyDown={({ row }, event) => {
        if (event.key === 'Enter') onOpen(row);
      }}
      sx={{
        height: 'var(--admin-table-height)',
        border: 0,
        '& .MuiDataGrid-row': { cursor: 'pointer' },
        '& .MuiDataGrid-columnHeaders': { bgcolor: 'action.hover' },
        '& .reference-mono': {
          fontFamily: 'var(--admin-font-mono)',
          fontVariantNumeric: 'tabular-nums',
        },
      }}
    />
  );
}
