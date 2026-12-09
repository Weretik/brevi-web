import { Box, Link, Stack, Typography } from '@mui/material';

import type { ProductionOrderFile } from '@admin/production/model';
import type { ReactNode } from 'react';

interface Props {
  sizesText: string | null;
  sizeFiles: readonly ProductionOrderFile[];
  technicalChanges: string | null;
  comment: string | null;
}

function Note({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" component="div">
        {label}
      </Typography>
      <Typography variant="body2" component="div" sx={{ whiteSpace: 'pre-line' }}>
        {children}
      </Typography>
    </Box>
  );
}

/** Sizes (text and the files of kind «Розміри»), technical changes and the additional information. */
export function ItemDescriptionNotes({ sizesText, sizeFiles, technicalChanges, comment }: Props) {
  const hasSizes = !!sizesText?.trim() || sizeFiles.length > 0;
  if (!hasSizes && !technicalChanges?.trim() && !comment?.trim()) return null;
  return (
    <Stack sx={{ gap: 1.5 }}>
      {hasSizes && (
        <Note label="Розміри">
          {sizesText?.trim()}
          {sizeFiles.length > 0 && (
            <Stack component="span" sx={{ gap: 0.25, mt: sizesText?.trim() ? 0.5 : 0 }}>
              {sizeFiles.map((file) => (
                <Link key={file.id} href={file.url} target="_blank" rel="noopener noreferrer">
                  {file.name}
                </Link>
              ))}
            </Stack>
          )}
        </Note>
      )}
      {technicalChanges?.trim() && <Note label="Технічні зміни">{technicalChanges}</Note>}
      {comment?.trim() && <Note label="Додаткова інформація">{comment}</Note>}
    </Stack>
  );
}
