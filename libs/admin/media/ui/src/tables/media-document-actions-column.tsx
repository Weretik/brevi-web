import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { IconButton, Stack, Tooltip } from '@mui/material';

import type { MediaFile } from '@admin/media/model';
import type { GridColDef } from '@mui/x-data-grid';

/** «Дії» of a PDF row: the eye opens it, the pencil links it to a model (only with the right). */
export function mediaDocumentActionsColumn(
  onOpen: (file: MediaFile) => void,
  onLink?: (file: MediaFile) => void,
): GridColDef<MediaFile> {
  return {
    field: 'actions',
    headerName: 'Дії',
    width: 100,
    sortable: false,
    align: 'right',
    headerAlign: 'right',
    renderCell: ({ row, tabIndex }) => (
      <Stack direction="row" sx={{ gap: 0.5, justifyContent: 'flex-end' }}>
        <Tooltip title="Переглянути">
          <IconButton
            size="small"
            tabIndex={tabIndex}
            aria-label={`Переглянути «${row.fileName}»`}
            onClick={(event) => {
              event.stopPropagation();
              onOpen(row);
            }}
          >
            <VisibilityOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        {onLink && (
          <Tooltip title="Прив’язати до моделі">
            <IconButton
              size="small"
              tabIndex={tabIndex}
              aria-label={`Прив’язати «${row.fileName}» до моделі`}
              onClick={(event) => {
                event.stopPropagation();
                onLink(row);
              }}
            >
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Stack>
    ),
  };
}
