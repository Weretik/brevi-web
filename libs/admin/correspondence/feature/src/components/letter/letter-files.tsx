import { fetchLetterFile, saveLetterFile } from '@admin/correspondence/data-access';
import { formatFileSize } from '@admin/counterparties/model';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { useState } from 'react';

import type { LetterCard, LetterFile } from '@admin/correspondence/model';

interface Props {
  letterId: string;
  /** The card the letter is opened from; null for a letter of the person's own mailbox. */
  card: LetterCard | null;
  files: readonly LetterFile[];
}

/** The files of a letter; each is read from Gmail when pressed, one at a time, and saved. */
export function LetterFiles({ letterId, card, files }: Props) {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (files.length === 0) return null;

  const download = async (file: LetterFile) => {
    setLoading(file.partId);
    setError(null);
    try {
      saveLetterFile(await fetchLetterFile(letterId, file.partId, card), file.fileName);
    } catch (cause) {
      setError(adminApiErrorMessage(cause, 'Не вдалося завантажити файл.'));
    } finally {
      setLoading(null);
    }
  };

  return (
    <Box component="section" aria-label="Файли листа">
      <Typography variant="subtitle2" component="h3" color="text.secondary" gutterBottom>
        Файли
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 1 }}>
          {error}
        </Alert>
      )}
      <Stack sx={{ gap: 0.5, alignItems: 'flex-start' }}>
        {files.map((file) => (
          <Button
            key={file.partId}
            size="small"
            startIcon={<DownloadOutlinedIcon />}
            loading={loading === file.partId}
            loadingPosition="start"
            disabled={loading !== null}
            sx={{ textAlign: 'left', overflowWrap: 'anywhere' }}
            onClick={() => void download(file)}
          >
            {file.fileName} · {formatFileSize(file.size)}
          </Button>
        ))}
      </Stack>
    </Box>
  );
}
