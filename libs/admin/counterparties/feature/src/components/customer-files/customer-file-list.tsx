import { customerFileContentUrl } from '@admin/counterparties/data-access';
import { formatCardMoment, formatFileSize } from '@admin/counterparties/model';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import { Box, IconButton, Link, Stack, Tooltip, Typography } from '@mui/material';

import type { CustomerFile } from '@admin/counterparties/model';

interface Props {
  customerId: string;
  files: readonly CustomerFile[];
  canEdit: boolean;
  onDelete: (file: CustomerFile) => void;
}

/** The files of the card, newest first: name (opens it), size, when and who; download and delete. */
export function CustomerFileList({ customerId, files, canEdit, onDelete }: Props) {
  return (
    <Stack component="ul" spacing={1.5} sx={{ m: 0, p: 0, listStyle: 'none' }}>
      {files.map((file) => (
        <Box
          component="li"
          key={file.publicId}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            borderBottom: 1,
            borderColor: 'divider',
            pb: 1.5,
          }}
        >
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Link
              href={customerFileContentUrl(customerId, file.publicId)}
              target="_blank"
              rel="noopener"
              variant="body2"
              sx={{ overflowWrap: 'anywhere' }}
            >
              {file.name}
            </Link>
            <Typography variant="body2" color="text.secondary">
              {[
                formatFileSize(file.bytes),
                formatCardMoment(file.uploadedAt),
                file.uploadedByName,
              ].join(' · ')}
            </Typography>
          </Box>
          <Tooltip title="Завантажити">
            <IconButton
              component="a"
              href={customerFileContentUrl(customerId, file.publicId, true)}
              aria-label={`Завантажити ${file.name}`}
            >
              <DownloadOutlinedIcon />
            </IconButton>
          </Tooltip>
          {canEdit && (
            <Tooltip title="Видалити">
              <IconButton aria-label={`Видалити ${file.name}`} onClick={() => onDelete(file)}>
                <DeleteOutlineIcon />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      ))}
    </Stack>
  );
}
