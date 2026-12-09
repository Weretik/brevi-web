import { Box, LinearProgress, Typography } from '@mui/material';

export interface MediaUploadFailure {
  fileName: string;
  message: string;
}

interface Props {
  total: number;
  done: number;
  active: boolean;
  /** The server's upload limit was reached; the same file goes again after the wait. */
  waiting?: boolean;
}

const mono = { fontFamily: 'var(--admin-font-mono)', fontVariantNumeric: 'tabular-nums' };

/**
 * Progress bar while several files upload; the result comes as a pop-up notice or a report. While the server's upload
 * limit makes the queue wait, it says so, so a long pause does not look like a hang.
 */
export function MediaUploadStatus({ total, done, active, waiting = false }: Props) {
  if (!active || total === 0) return null;
  return (
    <Box sx={{ mb: 2 }} role="status">
      <Typography variant="body2" sx={{ mb: 0.5 }}>
        {waiting ? 'Завантажено ' : 'Завантаження: '}
        <Box component="span" sx={mono}>
          {done}
        </Box>{' '}
        з{' '}
        <Box component="span" sx={mono}>
          {total}
        </Box>
        {waiting && ', чекаємо ліміт сервера… Продовжимо самі за хвилину.'}
      </Typography>
      <LinearProgress
        variant={waiting ? 'indeterminate' : 'determinate'}
        value={(done / total) * 100}
      />
    </Box>
  );
}
