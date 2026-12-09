import { MediaDocumentViewer } from '@admin/media/feature';
import { MediaConfirmDeleteDialog } from '@admin/media/ui';
import { Alert, Button, CircularProgress, Paper, Stack, Typography } from '@mui/material';

import { PassportFileButton } from './passport-file-button';
import { SewingPassportCard } from './sewing-passport-card';
import { useSewingPassport } from '../../hooks/sewing-passport/use-sewing-passport';

/**
 * Tab «Паспорт» of a sewing card (CAT-020 R-07): the PDF with drawings, measurements and sewing instructions. The PDF
 * lives in «Медіатека → Паспорти моделей»; removing it here keeps the file there.
 */
export function SewingPassportTab({ productId }: { productId: number }) {
  const state = useSewingPassport(productId);
  const { passport } = state;
  const hasOne = passport !== null && passport.mediaFileId !== null;
  return (
    <Stack sx={{ gap: 2 }}>
      {state.message && (
        <Alert severity="error" onClose={state.clearMessage}>
          {state.message}
        </Alert>
      )}
      {state.loading && <CircularProgress aria-label="Завантаження паспорта" />}
      {state.error && (
        <Alert severity="error" action={<Button onClick={state.reload}>Повторити</Button>}>
          {state.error}
        </Alert>
      )}
      {passport && !hasOne && (
        <Paper variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
          <Typography color="text.secondary" sx={{ mb: state.canUpload ? 2 : 0 }}>
            Паспорта ще немає.
          </Typography>
          {state.canUpload && (
            <PassportFileButton
              label="Завантажити паспорт"
              variant="contained"
              disabled={state.busy}
              onFile={state.upload}
            />
          )}
        </Paper>
      )}
      {passport && hasOne && <SewingPassportCard passport={passport} state={state} />}
      {hasOne && state.viewing && passport.mediaFileId !== null && (
        <MediaDocumentViewer
          fileId={passport.mediaFileId}
          fileName={passport.fileName ?? 'passport.pdf'}
        />
      )}
      {state.busy && <CircularProgress size={24} aria-label="Зберігаємо паспорт" />}
      <MediaConfirmDeleteDialog
        title={state.confirming ? 'Прибрати паспорт з моделі?' : null}
        text="Паспорт більше не буде прив’язаний до цієї моделі. PDF залишиться в «Медіатека → Паспорти моделей»."
        deleting={state.busy}
        error={state.confirming ? state.message : null}
        onClose={state.cancelRemove}
        onConfirm={state.confirmRemove}
      />
    </Stack>
  );
}
