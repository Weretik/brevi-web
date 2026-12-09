import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import { Alert, Box, Button, CircularProgress, Paper, Stack } from '@mui/material';

interface Props {
  fileName: string;
  /** Object URL of the PDF; null while it loads or when it failed. */
  url: string | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onDownload: () => void;
}

/** A PDF in the browser's own viewer (zoom, pages, print), with «Завантажити» (CAT-020 D-01). */
export function MediaDocumentFrame({ fileName, url, loading, error, onRetry, onDownload }: Props) {
  return (
    <Stack sx={{ gap: 1.5 }}>
      <Box>
        <Button
          size="small"
          variant="outlined"
          startIcon={<DownloadOutlinedIcon />}
          disabled={!url}
          onClick={onDownload}
        >
          Завантажити PDF
        </Button>
      </Box>
      {error && (
        <Alert severity="error" action={<Button onClick={onRetry}>Повторити</Button>}>
          {error}
        </Alert>
      )}
      <Paper
        variant="outlined"
        sx={{
          height: { xs: '60vh', md: '70vh' },
          overflow: 'hidden',
          display: error ? 'none' : 'block',
        }}
      >
        {loading && (
          <Stack sx={{ height: '100%', alignItems: 'center', justifyContent: 'center' }}>
            <CircularProgress aria-label="Відкриваємо PDF" />
          </Stack>
        )}
        {url && (
          <Box
            component="iframe"
            src={url}
            title={`PDF: ${fileName}`}
            sx={{ width: '100%', height: '100%', border: 0 }}
          />
        )}
      </Paper>
    </Stack>
  );
}
