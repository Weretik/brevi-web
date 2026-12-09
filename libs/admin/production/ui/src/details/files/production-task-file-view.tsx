import { MediaDocumentFrame } from '@admin/media/ui';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import { Alert, Box, Button, CircularProgress, Paper, Stack } from '@mui/material';

import type { ProductionTaskFile } from '@admin/production/model';

interface Props {
  file: ProductionTaskFile;
  /** Object URL of the bytes read through the API; null while loading, on error or for a file the viewer can't show. */
  url: string | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onDownload: () => void;
}

const OpenLink = ({ file }: { file: ProductionTaskFile }) => (
  <Button
    size="small"
    variant="outlined"
    href={file.url}
    target="_blank"
    rel="noopener noreferrer"
    startIcon={<OpenInNewOutlinedIcon />}
  >
    {file.isOldLink ? 'Відкрити посилання' : 'Відкрити або завантажити'}
  </Button>
);

/** A task's PDF in the browser viewer, a picture as it is, any other file by its link. */
export function ProductionTaskFileView({ file, url, loading, error, onRetry, onDownload }: Props) {
  if (!file.isViewable)
    return (
      <Stack sx={{ gap: 1.5, alignItems: 'flex-start' }}>
        <Alert severity="info" sx={{ alignSelf: 'stretch' }}>
          {file.isOldLink
            ? 'Файл зі старого «Цеху»: він лежить на Google Диску.'
            : 'Цей файл не переглядається тут. Відкрийте або завантажте його.'}
        </Alert>
        <OpenLink file={file} />
      </Stack>
    );
  if (!file.isImage)
    return (
      <MediaDocumentFrame
        fileName={file.name}
        url={url}
        loading={loading}
        error={error}
        onRetry={onRetry}
        onDownload={onDownload}
      />
    );
  return (
    <Stack sx={{ gap: 1.5 }}>
      <Box>
        <Button size="small" variant="outlined" disabled={!url} onClick={onDownload}>
          Завантажити
        </Button>
      </Box>
      {error && (
        <Alert severity="error" action={<Button onClick={onRetry}>Повторити</Button>}>
          {error}
        </Alert>
      )}
      <Paper
        variant="outlined"
        sx={{ p: 1, display: 'flex', justifyContent: 'center', minHeight: 200 }}
      >
        {loading && <CircularProgress aria-label="Відкриваємо фото" sx={{ alignSelf: 'center' }} />}
        {url && (
          <Box
            component="img"
            src={url}
            alt={file.name}
            sx={{ maxWidth: '100%', maxHeight: '70vh', objectFit: 'contain' }}
          />
        )}
      </Paper>
    </Stack>
  );
}
