import { formatMediaDate, formatMediaFileSize } from '@admin/media/model';
import { formatTaskNumber, productionFileKindLabels } from '@admin/production/model';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import LinkOutlinedIcon from '@mui/icons-material/LinkOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import { Box, Link } from '@mui/material';

import type { ProductionTaskFile } from '@admin/production/model';
import type { GridColDef } from '@mui/x-data-grid';

function FilePreview({ file }: { file: ProductionTaskFile }) {
  if (file.isImage && !file.isOldLink)
    return (
      <Box
        component="img"
        src={file.url}
        alt=""
        loading="lazy"
        sx={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 1, display: 'block' }}
      />
    );
  const Icon = file.isOldLink
    ? LinkOutlinedIcon
    : file.contentType === 'application/pdf'
      ? PictureAsPdfOutlinedIcon
      : DescriptionOutlinedIcon;
  return <Icon color="action" aria-hidden />;
}

const itemOf = (file: ProductionTaskFile) =>
  file.itemPosition === null ? 'Усе завдання' : `${file.itemPosition}. ${file.itemName ?? ''}`;

/** Columns of «Файли виробничих завдань»; the task number opens the task. */
export function productionTaskFileColumns(
  onOpenTask: (file: ProductionTaskFile) => void,
): GridColDef<ProductionTaskFile>[] {
  return [
    {
      field: 'preview',
      headerName: '',
      width: 64,
      sortable: false,
      renderCell: ({ row }) => <FilePreview file={row} />,
    },
    { field: 'name', headerName: 'Файл', flex: 1.4, minWidth: 220, cellClassName: 'files-strong' },
    {
      field: 'kind',
      headerName: 'Вид',
      width: 130,
      valueGetter: (_value, row) => productionFileKindLabels[row.kind],
    },
    {
      field: 'bytes',
      headerName: 'Розмір',
      width: 100,
      cellClassName: 'files-mono',
      valueGetter: (_value, row) => (row.isOldLink ? '—' : formatMediaFileSize(row.bytes)),
    },
    {
      field: 'orderNumber',
      headerName: 'Завдання',
      width: 120,
      renderCell: ({ row }) => (
        <Link
          component="button"
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onOpenTask(row);
          }}
          sx={{ fontFamily: 'var(--admin-font-mono)' }}
        >
          {formatTaskNumber(row.orderNumber)}
        </Link>
      ),
    },
    {
      field: 'item',
      headerName: 'Позиція',
      flex: 1,
      minWidth: 180,
      valueGetter: (_value, row) => itemOf(row),
    },
    {
      field: 'createdAt',
      headerName: 'Додано',
      width: 190,
      valueGetter: (_value, row) => `${formatMediaDate(row.createdAt)} · ${row.createdByName}`,
    },
  ];
}
